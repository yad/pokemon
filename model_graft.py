"""Greffage de géosets d'un modèle donneur sur un modèle de base (M2 WotLK MD20 264).

Les variantes de race type « Gangr'orc » réutilisent le modèle de base et ne
changent que des textures. D'autres races (Tauren de Haut-Roc) ont en plus des
pièces géométriques (cornes, barbes, tresses) dont le modèle natif dépasse la
limite 16 bits du client 3.3.5 (65535 indices). Ce module greffe les géosets
choisis du modèle donneur (cornes, visage, cheveux) sur le modèle de base,
en remappant os, sommets, textures et batches, pour rester sous la limite.

Layouts validés sur les fichiers du dépôt et par skin_limits.py :
- en-tête M2 v264 : os 44/48 (88 o), sommets 60/64 (48 o), vues skin 68,
  textures 80/84 (16 o), transparence 88/92, tables de lookup 128/136/144/152 ;
- enregistrement os 88 o : drapeaux@0, parent@8 (i16, 0xFFFF = racine),
  CRC du nom@12, pistes translation/rotation/échelle @16/36/56 (20 o chacune :
  interp u16, séquence globale i16, temps (n, ofs), valeurs (n, ofs)),
  pivot @76 (3 floats). Les os WotLK n'ont PAS de nom en clair, seulement ce
  CRC : deux modèles utilisant le même nom d'os partagent le même CRC, ce qui
  sert de clé d'appariement des squelettes.
- enregistrement texture 16 o : type@0, drapeaux@4, taille@8, adresse@12 ;
- vertex : position@0, poids@12, os@16, normale@20, UV@32 ;
- skin : lookup@4/8, indices@12/16, os@20/24, sous-maillages@28/32,
  batches@36/40, os max@44.
"""
import struct

M2_VERTEX_STRIDE = 48
M2_BONE_STRIDE = 88
M2_TEXTURE_STRIDE = 16
M2_TRANSPARENCY_STRIDE = 16
SKIN_HEADER = 48
SUBMESH_SIZE = 48
BATCH_SIZE = 24

# Champs d'un batch (24 o) : drapeaux@0, priorité@2, section@4, géoset@6,
# couleur@8, opacité@10, puis indices de tables de lookup (@12, @14, @16, @18) ;
# le couple de textures (@16) est validé par skin_limits._eye_sections.
BATCH_TEXTURE_COMBO = 16
BATCH_LOOKUPS = (12, 14, 16, 18)
BATCH_COLOR = 8
BATCH_OPACITY = 10

# Tables de lookup de l'en-tête M2 candidates pour les champs de batch.
LOOKUP_TABLES = (128, 136, 144, 152, 120)
TEXTURES = 80
TRANSPARENCY = 88
VERTICES = 60
BONES = 44
COLORS = 72
BONE_PARENT = 8
BONE_CRC = 12
BONE_PIVOT = 76

# Limite du client 3.3.5 : indices de triangles et entrées de lookup d'un skin
# sont adressés sur 16 bits.
INDEX_LIMIT = 65535


class ModelGraftError(ValueError):
    """Le greffage est impossible sans perte de cohérence."""


def parse_geoset_spec(text):
    """"1-8,101-108,201" -> {1..8, 101..108, 201}."""
    out = set()
    for part in str(text).split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            low, high = (int(x) for x in part.split("-", 1))
            if high < low:
                raise ModelGraftError(f"intervalle de géosets invalide : {part}")
            out.update(range(low, high + 1))
        else:
            out.add(int(part))
    return out


class Selection:
    """Quels géosets du donneur sont greffés, et quelles sections de la base
    sont remplacées.

    - ``groups`` (géoset // 100) : mode historique, tout le groupe est greffé et
      toutes les sections de base du groupe sont remplacées ;
    - ``geosets`` : identifiants exacts (liste blanche, ex. cornes/barbes/tresses).
      Une section de base n'est remplacée que si le donneur en fournit une de même
      identifiant (ou si ``drop_missing``) : le corps, l'équipement et tout ce qui
      n'est pas listé restent ceux de la base ;
    - ``exclude`` : identifiants jamais greffés ni remplacés (ex. 0 = corps).
    """

    def __init__(self, groups=(), geosets=(), exclude=(), drop_missing=False):
        self.groups = set(groups)
        self.geosets = set(geosets)
        self.exclude = set(exclude)
        self.drop_missing = drop_missing
        self.donor_ids = set()

    def matches(self, geoset):
        if geoset in self.exclude:
            return False
        return geoset in self.geosets or geoset // 100 in self.groups

    def replaces_base(self, geoset):
        if not self.matches(geoset):
            return False
        return (geoset // 100 in self.groups or geoset in self.donor_ids or self.drop_missing)

    def describe(self):
        parts = []
        if self.groups:
            parts.append(f"groupes {sorted(self.groups)}")
        if self.geosets:
            parts.append(f"{len(self.geosets)} géosets exacts")
        if self.exclude:
            parts.append(f"exclus {sorted(self.exclude)}")
        return ", ".join(parts) or "rien"


class M2:
    """Lecture paresseuse d'un M2 WotLK (MD20, version 264)."""

    def __init__(self, data, name=""):
        if len(data) < 256 or data[:4] != b"MD20":
            raise ModelGraftError(f"{name}: en-tête M2 invalide ou tronqué")
        version = struct.unpack_from("<I", data, 4)[0]
        if version != 264:
            raise ModelGraftError(f"{name}: version M2 {version} incompatible avec WotLK (264)")
        self.data = data
        self.name = name or "modèle"
        self.views = struct.unpack_from("<I", data, 68)[0]
        if not 1 <= self.views <= 4:
            raise ModelGraftError(f"{self.name}: nombre de profils skin invalide : {self.views}")
        self.n_vertices, self.o_vertices = struct.unpack_from("<II", data, VERTICES)
        self.n_bones, self.o_bones = struct.unpack_from("<II", data, BONES)
        self.n_textures, self.o_textures = struct.unpack_from("<II", data, TEXTURES)
        self.n_transparency, self.o_transparency = struct.unpack_from("<II", data, TRANSPARENCY)
        self.lookups = {off: struct.unpack_from("<II", data, off) for off in LOOKUP_TABLES}
        self._crcs = {}

    def _array(self, count, start, stride, label):
        if count and (start < 256 or start + count * stride > len(self.data)):
            raise ModelGraftError(f"{self.name}: tableau {label} hors limites")
        return count, start

    def vertex(self, i):
        o = self.o_vertices + i * M2_VERTEX_STRIDE
        if o + M2_VERTEX_STRIDE > len(self.data):
            raise ModelGraftError(f"{self.name}: sommet {i} hors limites")
        return bytes(self.data[o:o + M2_VERTEX_STRIDE])

    def _ref(self, offset):
        size, start = struct.unpack_from("<II", self.data, offset)
        if size and (start < 256 or start + size > len(self.data)):
            raise ModelGraftError(f"{self.name}: chaîne hors limites @{offset:#x}")
        return bytes(self.data[start:start + size])

    def bone_crc(self, i):
        if i not in self._crcs:
            o = self.o_bones + i * M2_BONE_STRIDE
            if o + M2_BONE_STRIDE > len(self.data):
                raise ModelGraftError(f"{self.name}: os {i} hors limites")
            self._crcs[i] = struct.unpack_from("<I", self.data, o + BONE_CRC)[0]
        return self._crcs[i]

    def bone_crcs(self):
        return [self.bone_crc(i) for i in range(self.n_bones)]

    def bone_parent(self, i):
        o = self.o_bones + i * M2_BONE_STRIDE
        if o + M2_BONE_STRIDE > len(self.data):
            raise ModelGraftError(f"{self.name}: os {i} hors limites")
        return struct.unpack_from("<H", self.data, o + BONE_PARENT)[0]

    def bone_pivot(self, i):
        o = self.o_bones + i * M2_BONE_STRIDE
        if o + M2_BONE_STRIDE > len(self.data):
            raise ModelGraftError(f"{self.name}: os {i} hors limites")
        return struct.unpack_from("<3f", self.data, o + BONE_PIVOT)

    def textures(self):
        n, o = self._array(self.n_textures, self.o_textures, M2_TEXTURE_STRIDE, "textures")
        out = []
        for i in range(n):
            kind, flags, size, start = struct.unpack_from("<4I", self.data, o + i * M2_TEXTURE_STRIDE)
            raw = self._ref(o + i * M2_TEXTURE_STRIDE + 8) if size else b""
            out.append((kind, flags, raw))
        return out

    def transparency(self):
        n, o = self._array(self.n_transparency, self.o_transparency,
                           M2_TRANSPARENCY_STRIDE, "transparence")
        return [bytes(self.data[o + i * M2_TRANSPARENCY_STRIDE:o + (i + 1) * M2_TRANSPARENCY_STRIDE])
                for i in range(n)]

    def lookup(self, offset):
        n, o = self._array(*self.lookups[offset], 2, f"lookup @{offset:#x}")
        return list(struct.unpack_from(f"<{n}H", self.data, o)) if n else []

    def colors_count(self):
        return struct.unpack_from("<I", self.data, COLORS)[0]


class Skin:
    """Lecture paresseuse d'un .skin WotLK."""

    def __init__(self, data, name=""):
        if len(data) < SKIN_HEADER or data[:4] != b"SKIN":
            raise ModelGraftError(f"{name}: en-tête SKIN invalide")
        self.data = data
        self.name = name or "skin"
        self.n_lookup, self.o_lookup = struct.unpack_from("<II", data, 4)
        self.n_index, self.o_index = struct.unpack_from("<II", data, 12)
        self.n_props, self.o_props = struct.unpack_from("<II", data, 20)
        self.n_sub, self.o_sub = struct.unpack_from("<II", data, 28)
        self.n_batch, self.o_batch = struct.unpack_from("<II", data, 36)
        self.bone_max = struct.unpack_from("<I", data, 44)[0]

    def _array(self, count, start, stride, label):
        if count and (start < SKIN_HEADER or start + count * stride > len(self.data)):
            raise ModelGraftError(f"{self.name}: tableau {label} hors limites")
        return count, start

    def lookup(self):
        n, o = self._array(self.n_lookup, self.o_lookup, 2, "sommets")
        return list(struct.unpack_from(f"<{n}H", self.data, o))

    def indices(self):
        n, o = self._array(self.n_index, self.o_index, 2, "indices")
        return list(struct.unpack_from(f"<{n}H", self.data, o))

    def props(self):
        n, o = self._array(self.n_props, self.o_props, 4, "os")
        return [bytes(self.data[o + i * 4:o + (i + 1) * 4]) for i in range(n)]

    def submeshes(self):
        n, o = self._array(self.n_sub, self.o_sub, SUBMESH_SIZE, "sous-maillages")
        return [bytes(self.data[o + i * SUBMESH_SIZE:o + (i + 1) * SUBMESH_SIZE]) for i in range(n)]

    def batches(self):
        n, o = self._array(self.n_batch, self.o_batch, BATCH_SIZE, "batches")
        return [bytes(self.data[o + i * BATCH_SIZE:o + (i + 1) * BATCH_SIZE]) for i in range(n)]


def sections_by_geoset(skin):
    """{géoset: [(index de sous-maillage, début, nb d'indices)]}"""
    out = {}
    for i, sub in enumerate(skin.submeshes()):
        geoset = struct.unpack_from("<H", sub)[0]
        start, count = struct.unpack_from("<2H", sub, 8)
        start += struct.unpack_from("<H", sub, 2)[0] << 16
        if count % 3 or start + count > skin.n_index:
            raise ModelGraftError(f"{skin.name}: plage d'indices du sous-maillage {geoset} invalide")
        out.setdefault(geoset, []).append((i, start, count))
    return out


def build_bone_map(donor, target):
    """Index cible de chaque os du donneur, apparié par CRC de nom d'os (les os
    WotLK n'ont pas de nom en clair) ; un os sans équivalent est rattaché au
    plus proche ancêtre apparié (une corne suit ainsi l'animation de la tête).

    Retourne ``(mapping, followed, orphans)`` : ``mapping[i]`` = index de base
    (``None`` pour un os orphelin), ``followed`` = [(os donneur, os base)],
    ``orphans`` = [os donneur] sans ancêtre apparié."""
    target_crcs = {}
    for i in range(target.n_bones):
        target_crcs.setdefault(target.bone_crc(i), i)
    mapping = [None] * donor.n_bones
    followed, orphans = [], []
    for i in range(donor.n_bones):
        idx = target_crcs.get(donor.bone_crc(i))
        if idx is not None:
            mapping[i] = idx
            continue
        ancestor, hops = i, 0
        while hops < 32:
            ancestor = donor.bone_parent(ancestor)
            if ancestor >= donor.n_bones:
                break
            idx = target_crcs.get(donor.bone_crc(ancestor))
            if idx is not None:
                mapping[i] = idx
                followed.append((i, idx))
                break
            hops += 1
        if mapping[i] is None:
            orphans.append(i)
    return mapping, followed, orphans


def _align(offset, boundary=16):
    return offset + (-offset % boundary)


def _pack_u16(values):
    return struct.pack(f"<{len(values)}H", *values)


def graft_models(base_m2, donor_m2, base_skins, donor_skins, groups=(), model_name="",
                 geosets=(), exclude=(), drop_missing=False, share_indices=True,
                 enforce_limit=True):
    """Grefle des géosets du donneur sur la base.

    Sélection : ``groups`` (géoset // 100, mode historique) et/ou ``geosets``
    (identifiants exacts), moins ``exclude`` ; voir :class:`Selection`.
    ``share_indices`` : les sections dont la liste de triangles est identique
    (après remappage) partagent la même plage d'indices du skin, ce qui fait
    économiser de la place sous la limite de 65535 indices.
    ``enforce_limit=False`` : ne lève pas d'erreur au-delà de la limite (pour
    ``check``, qui veut seulement le budget).

    ``base_skins``/``donor_skins`` : {index: octets} des profils skin.
    Retourne ``(m2, {index: skin}, rapport)``.
    """
    selection = Selection(groups, geosets, exclude, drop_missing)
    groups = selection.groups
    base = M2(base_m2, f"{model_name} base".strip())
    donor = M2(donor_m2, f"{model_name} donneur".strip())
    report = {"model": model_name, "appended_vertices": 0, "bones_followed": [], "bones_orphans": [],
              "textures_base": base.n_textures, "textures_donor": donor.n_textures,
              "dropped_base_geosets": [], "grafted_geosets": [], "indices_base": 0,
              "indices_after": 0, "view_skins": 0, "shared_ranges": 0,
              "indices_saved_by_sharing": 0, "lookup_after": 0}

    if len(base_skins) < base.views or len(donor_skins) < donor.views:
        raise ModelGraftError(f"{model_name}: profils skin manquants (base {len(base_skins)}/{base.views}, "
                              f"donneur {len(donor_skins)}/{donor.views})")

    bone_map, followed, orphans = build_bone_map(donor, base)
    report["bones_followed"] = followed
    report["bones_orphans"] = orphans

    base_skin = Skin(base_skins[0], f"{model_name} base00")
    donor_skin = Skin(donor_skins[0], f"{model_name} donneur00")
    if base_skin.n_props != base_skin.n_lookup:
        raise ModelGraftError(f"{base_skin.name}: table d'os incohérente "
                              f"({base_skin.n_props} != {base_skin.n_lookup})")
    donor_lookup = donor_skin.lookup()
    donor_indices = donor_skin.indices()
    donor_props = donor_skin.props()
    donor_subs = donor_skin.submeshes()
    if donor_skin.n_props != donor_skin.n_lookup:
        raise ModelGraftError(f"{donor_skin.name}: table d'os incohérente "
                              f"({donor_skin.n_props} != {donor_skin.n_lookup})")
    if any(v >= donor_skin.n_lookup for v in donor_indices):
        raise ModelGraftError(f"{donor_skin.name}: indice de sommet skin hors limites")

    # --- sections à greffer
    grafted = []
    for i, sub in enumerate(donor_subs):
        geoset = struct.unpack_from("<H", sub)[0]
        if not selection.matches(geoset):
            continue
        start, count = struct.unpack_from("<2H", sub, 8)
        start += struct.unpack_from("<H", sub, 2)[0] << 16
        if count % 3 or start + count > donor_skin.n_index:
            raise ModelGraftError(f"{donor.name}: plage d'indices du sous-maillage {geoset} invalide")
        grafted.append((i, geoset, start, count))
    if not grafted:
        raise ModelGraftError(f"{donor.name}: aucun sous-maillage pour la sélection ({selection.describe()}) ; "
                              "géosets disponibles : "
                              f"{sorted({struct.unpack_from('<H', s)[0] for s in donor_subs})}")
    report["grafted_geosets"] = sorted({g for _, g, _, _ in grafted})
    selection.donor_ids = set(report["grafted_geosets"])

    # --- os utilisés (sommets + parents transitifs)
    used_vertices = []
    seen = set()
    for (_, _, start, count) in grafted:
        for idx in donor_indices[start:start + count]:
            if idx not in seen:
                seen.add(idx)
                used_vertices.append(idx)

    used_bones = set()
    for idx in used_vertices:
        used_bones.update(b for b, w in zip(
            struct.unpack_from("<4B", donor.vertex(donor_lookup[idx]), 16),
            struct.unpack_from("<4B", donor.vertex(donor_lookup[idx]), 12)) if w)
    queue = list(used_bones)
    while queue:
        bone = queue.pop()
        if bone < donor.n_bones:
            parent = donor.bone_parent(bone)
            if parent < donor.n_bones and parent not in used_bones:
                used_bones.add(parent)
                queue.append(parent)

    # --- os du donneur : aucun os n'est ajouté à la table de la base. Les os
    # sans équivalent CRC suivent leur plus proche ancêtre apparié ; un os
    # orphelin réellement utilisé par la géométrie greffée est rattaché à la
    # racine (fail-loud évité car la racine existe toujours, mais signalé).
    bone_remap = list(bone_map)
    root_fallback = []
    for i in sorted(used_bones):
        if bone_remap[i] is None:
            bone_remap[i] = 0
            root_fallback.append(i)
    report["bones_root_fallback"] = root_fallback

    # --- sommets ajoutés (os remappés) ; déduplication exacte avec la base
    base_vertex_index = {}
    for i in range(base.n_vertices):
        base_vertex_index.setdefault(base.vertex(i), i)
    m2_remap = {}
    vertices_blob = bytearray()
    for idx in used_vertices:
        m2_idx = donor_lookup[idx]
        if m2_idx in m2_remap:
            continue
        vertex = bytearray(donor.vertex(m2_idx))
        weights = struct.unpack_from("<4B", vertex, 12)
        fixed = []
        for b, w in zip(struct.unpack_from("<4B", vertex, 16), weights):
            if w == 0:
                fixed.append(0)
                continue
            if b >= donor.n_bones or bone_remap[b] is None:
                raise ModelGraftError(f"{donor.name}: os de sommet invalide ({b})")
            fixed.append(bone_remap[b])
        struct.pack_into("<4B", vertex, 16, *fixed)
        key = bytes(vertex)
        existing = base_vertex_index.get(key)
        if existing is None:
            existing = base.n_vertices + len(vertices_blob) // M2_VERTEX_STRIDE
            base_vertex_index[key] = existing
            vertices_blob.extend(key)
        m2_remap[m2_idx] = existing
    report["appended_vertices"] = len(vertices_blob) // M2_VERTEX_STRIDE

    # --- textures ajoutées (dédupliquées par type+nom)
    strings_blob = bytearray()
    string_offsets = {}
    texture_name_offsets = []

    def add_string(raw):
        raw = raw if raw.endswith(b"\0") else raw + b"\0"
        if raw in string_offsets:
            return string_offsets[raw]
        offset = len(strings_blob)
        strings_blob.extend(raw)
        string_offsets[raw] = offset
        return offset

    texture_remap = [0] * donor.n_textures
    base_texture_keys = {(kind, raw): i for i, (kind, flags, raw) in enumerate(base.textures())}
    textures_blob = bytearray()
    texture_count = base.n_textures
    for i, (kind, flags, raw) in enumerate(donor.textures()):
        key = (kind, raw)
        if key in base_texture_keys:
            texture_remap[i] = base_texture_keys[key]
            continue
        base_texture_keys[key] = texture_count
        texture_remap[i] = texture_count
        stored = raw if not raw or raw.endswith(b"\0") else raw + b"\0"
        texture_name_offsets.append(add_string(stored) if stored else 0)
        textures_blob.extend(struct.pack("<4I", kind, flags, len(stored), 0))
        texture_count += 1
    report["textures_after"] = texture_count

    # --- tables de lookup référencées par les champs des batches du donneur ;
    # le champ @16 (couple de textures) est validé (table @128), les autres
    # champs sont identifiés parmi les tables restantes
    detected = {}
    grafted_sections = {i for i, _, _, _ in grafted}
    grafted_batches = [b for b in donor_skin.batches()
                       if struct.unpack_from("<H", b, 4)[0] in grafted_sections]
    for field in BATCH_LOOKUPS:
        values = {struct.unpack_from("<H", b, field)[0] for b in grafted_batches}
        if field == BATCH_TEXTURE_COMBO:
            detected[field] = 128
            continue
        if values <= {0}:
            detected[field] = None
            continue
        candidates = [off for off in LOOKUP_TABLES if off != 128
                      and donor.lookups[off][0] and max(values) < donor.lookups[off][0]]
        if len(candidates) != 1:
            raise ModelGraftError(f"{donor.name}: table du champ batch @{field} indéterminable "
                                  f"(valeurs {sorted(values)[:8]}, candidates {candidates})")
        detected[field] = candidates[0]

    lookup_blobs = {}
    lookup_base_counts = {}
    for field, off in detected.items():
        if off is None:
            continue
        donor_entries = donor.lookup(off)
        if off == 128:
            donor_entries = [texture_remap[v] if v < len(texture_remap) else v for v in donor_entries]
        lookup_blobs[field] = _pack_u16([*base.lookup(off), *donor_entries])
        lookup_base_counts[field] = base.lookups[off][0]

    # --- assemblage du M2 fusionné
    out = bytearray(base_m2)
    cursor = _align(len(out))
    patches = []

    def place(header_offset, new_count, blob):
        nonlocal cursor
        start = cursor
        cursor = _align(start + len(blob))
        patches.append((header_offset, new_count, start, blob))
        return start

    # tables reconstruites : enregistrements de la base + ajouts (une table M2
    # doit rester contiguë, on la réécrit donc en fin de fichier)
    base_vertices = base.data[base.o_vertices:base.o_vertices + base.n_vertices * M2_VERTEX_STRIDE]
    base_textures = base.data[base.o_textures:base.o_textures + base.n_textures * M2_TEXTURE_STRIDE]
    vertices_start = place(VERTICES, base.n_vertices + len(vertices_blob) // M2_VERTEX_STRIDE,
                           bytes(base_vertices) + bytes(vertices_blob))
    textures_start = place(TEXTURES, texture_count,
                           bytes(base_textures) + bytes(textures_blob))
    strings_start = place(0, 0, bytes(strings_blob)) if strings_blob else 0
    lookup_starts = {}
    for field, blob in lookup_blobs.items():
        off = detected[field]
        lookup_starts[field] = place(off, base.lookups[off][0] + len(donor.lookup(off)), blob)

    for header_offset, new_count, start, blob in patches:
        if header_offset:
            struct.pack_into("<II", out, header_offset, new_count, start)
        if start > len(out):
            out.extend(b"\0" * (start - len(out)))
        out[start:start + len(blob)] = blob
    # réancrage des noms de textures ajoutées
    for i in range(len(texture_name_offsets)):
        struct.pack_into("<I", out, textures_start + (base.n_textures + i) * M2_TEXTURE_STRIDE + 12,
                         strings_start + texture_name_offsets[i])
    merged_m2 = bytes(out)

    # --- skins fusionnés
    merged_skins = {}
    for v in range(base.views):
        if v == 0:
            merged_skins[v] = _merge_skin(
                base, donor, Skin(base_skins[v], f"{model_name} base{v:02d}"),
                Skin(donor_skins[v], f"{model_name} donneur{v:02d}"),
                grafted, selection, m2_remap, bone_remap, detected, lookup_base_counts,
                report, v, share_indices)
        else:
            # le client 3.3.5 ne lit que le profil 00 ; les profils suivants
            # restent ceux de la base.
            merged_skins[v] = base_skins[v]
    report["view_skins"] = len(merged_skins)
    report["indices_base"] = base_skin.n_index
    final = [Skin(s, "fusion") for s in merged_skins.values()]
    report["indices_after"] = max(s.n_index for s in final)
    report["lookup_after"] = max(s.n_lookup for s in final)
    if enforce_limit and (report["indices_after"] > INDEX_LIMIT or report["lookup_after"] > INDEX_LIMIT):
        raise ModelGraftError(
            f"{model_name}: limite 16 bits dépassée : {report['indices_after']} indices, "
            f"{report['lookup_after']} sommets de skin (limite {INDEX_LIMIT}). Réduire la "
            "sélection de géosets ou greffer moins de variantes.")
    return merged_m2, merged_skins, report


def _merge_skin(base, donor, base_skin, donor_skin, grafted, selection, m2_remap, bone_remap,
                detected, lookup_base_counts, report, view, share_indices=True):
    donor_lookup = donor_skin.lookup()
    donor_indices = donor_skin.indices()
    donor_props = donor_skin.props()
    donor_subs = donor_skin.submeshes()
    donor_batches = donor_skin.batches()
    base_lookup = base_skin.lookup()
    base_indices = base_skin.indices()
    base_props = base_skin.props()
    base_subs = base_skin.submeshes()
    base_batches = base_skin.batches()

    # lookup fusionné : entrées de la base + entrées des sommets greffés ;
    # les props (os) sont ajoutées en même temps pour rester alignées 1:1
    lookup_of_m2 = {}
    for i, v in enumerate(base_lookup):
        lookup_of_m2.setdefault(v, i)
    lookup = list(base_lookup)
    props = list(base_props)

    def remember(donor_idx):
        """Lookup (et props) du sommet skin donneur ; retourne l'index fusionné."""
        target_m2 = m2_remap[donor_lookup[donor_idx]]
        if target_m2 not in lookup_of_m2:
            lookup_of_m2[target_m2] = len(lookup)
            lookup.append(target_m2)
            raw = bytearray(donor_props[donor_idx])
            fixed = []
            for b in struct.unpack_from("<4B", raw, 0):
                if b == 0xFF:
                    fixed.append(b)
                elif b >= donor.n_bones or bone_remap[b] is None:
                    fixed.append(0)
                else:
                    fixed.append(bone_remap[b])
            struct.pack_into("<4B", raw, 0, *fixed)
            props.append(bytes(raw))
        return lookup_of_m2[target_m2]

    # triangles greffés, exprimés dans le lookup fusionné
    grafted_indices = {}
    for (donor_i, geoset, start, count) in grafted:
        grafted_indices[donor_i] = [remember(idx) for idx in donor_indices[start:start + count]]

    # sections de base : conservées sauf celles que la sélection remplace
    kept, dropped = [], []
    for i, sub in enumerate(base_subs):
        geoset = struct.unpack_from("<H", sub)[0]
        (dropped if selection.replaces_base(geoset) else kept).append(i)
    if view == 0:
        report["dropped_base_geosets"] = sorted({struct.unpack_from("<H", base_subs[i])[0] for i in dropped})
        report["kept_base_geosets"] = sorted({struct.unpack_from("<H", base_subs[i])[0] for i in kept})

    # tableau d'indices du skin ; deux sections de triangles identiques
    # partagent la même plage (économie sous la limite de 65535)
    out_indices = []
    pool = {}
    shared = saved = 0

    def place(index_list):
        nonlocal shared, saved
        key = tuple(index_list)
        if share_indices and key in pool and key:
            shared += 1
            saved += len(key)
            return pool[key]
        start = len(out_indices)
        out_indices.extend(index_list)
        if share_indices:
            pool[key] = start
        return start

    def set_range(sub, start, count, vertex_range=None):
        if count > 0xFFFF:
            raise ModelGraftError(f"{donor.name}: section de {count} indices (> 65535)")
        struct.pack_into("<H", sub, 2, start >> 16)
        struct.pack_into("<2H", sub, 8, start & 0xFFFF, count)
        if vertex_range is not None:
            struct.pack_into("<2H", sub, 4, *vertex_range)

    subs = []
    section_remap = {}
    for i in kept:
        sub = bytearray(base_subs[i])
        start, count = struct.unpack_from("<2H", sub, 8)
        start += struct.unpack_from("<H", sub, 2)[0] << 16
        set_range(sub, place(base_indices[start:start + count]), count)
        section_remap[i] = len(subs)
        subs.append(bytes(sub))
    for (donor_i, geoset, _, _) in grafted:
        sub = bytearray(donor_subs[donor_i])
        indices = grafted_indices[donor_i]
        # plage de sommets (lookup fusionné) utilisée par la section
        vertex_range = (min(indices), max(indices) - min(indices) + 1) if indices else (0, 0)
        set_range(sub, place(indices), len(indices), vertex_range)
        section_remap[("d", donor_i)] = len(subs)
        subs.append(bytes(sub))
    if view == 0:
        report["shared_ranges"] = shared
        report["indices_saved_by_sharing"] = saved

    # batches : base (hors sections supprimées) + batches du donneur greffés
    batches = []
    for batch in base_batches:
        section = struct.unpack_from("<H", batch, 4)[0]
        if section in section_remap:
            batch = bytearray(batch)
            struct.pack_into("<H", batch, 4, section_remap[section])
            batches.append(bytes(batch))
    for (donor_i, geoset, _, _) in grafted:
        for src in donor_batches:
            if struct.unpack_from("<H", src, 4)[0] != donor_i:
                continue
            batch = bytearray(src)
            struct.pack_into("<H", batch, 4, section_remap[("d", donor_i)])
            color = struct.unpack_from("<h", batch, BATCH_COLOR)[0]
            if color >= 0 and base.colors_count() == 0 and donor.colors_count() == 0:
                raise ModelGraftError(f"{donor.name}: batch du géoset {geoset} référence une couleur "
                                      "alors que les tables colors sont vides")
            opacity = struct.unpack_from("<H", batch, BATCH_OPACITY)[0]
            if opacity and opacity >= base.n_transparency and view == 0:
                report.setdefault("opacity_warnings", []).append(geoset)
            # les tables de lookup du donneur sont ajoutées à la suite de
            # celles de la base : toute valeur du donneur est décalée
            for field in BATCH_LOOKUPS:
                off = detected.get(field)
                if off is None:
                    continue
                value = struct.unpack_from("<H", batch, field)[0]
                struct.pack_into("<H", batch, field, lookup_base_counts[field] + value)
            batches.append(bytes(batch))

    return _write_skin(lookup, out_indices, props, subs, batches)


def grafted_start(donor_i, grafted):
    for (i, _, start, _) in grafted:
        if i == donor_i:
            return start
    raise ModelGraftError("sous-maillage donneur introuvable")


def _write_skin(lookup, indices, props, subs, batches):
    body = bytearray()
    offsets = []
    for blob in (_pack_u16(lookup), _pack_u16(indices),
                 b"".join(props), b"".join(subs), b"".join(batches)):
        start = SKIN_HEADER + _align(len(body))
        body.extend(b"\0" * (start - SKIN_HEADER - len(body)))
        offsets.append(start)
        body.extend(blob)
    header = b"SKIN" + struct.pack("<10I", len(lookup), offsets[0], len(indices), offsets[1],
                                   len(props), offsets[2], len(subs), offsets[3], len(batches), offsets[4])
    bone_max = max((struct.unpack_from("<H", s, 12)[0] for s in subs), default=0)
    return header + struct.pack("<I", max(bone_max, 1)) + bytes(body)


def load_skins(model_path):
    """{index: octets} des profils skin d'un modèle (frères <model>NN.skin)."""
    skins = {}
    for i in range(4):
        path = model_path.with_name(f"{model_path.stem}{i:02d}.skin")
        if path.is_file():
            skins[i] = path.read_bytes()
    if not skins:
        raise ModelGraftError(f"{model_path}: aucun profil skin <model>NN.skin trouvé")
    return skins


def geoset_inventory(m2_path, skin_path):
    """Inventaire {géoset: (triangles, sommets skin, correspondance base)} d'un skin."""
    model = M2(m2_path.read_bytes(), m2_path.name)
    skin = Skin(skin_path.read_bytes(), skin_path.name)
    lookup = skin.lookup()
    indices = skin.indices()
    points = _positions(model)
    inv = {}
    for geoset, items in sections_by_geoset(skin).items():
        tris = sum(count for _, _, count in items) // 3
        verts = {v for _, start, count in items for v in indices[start:start + count]}
        inv[geoset] = (tris, len(verts))
    return model, skin, inv, lookup, points


def _positions(m2):
    pts = []
    for i in range(m2.n_vertices):
        pts.append(struct.unpack_from("<3f", m2.data, m2.o_vertices + i * M2_VERTEX_STRIDE))
    return pts


def compare_geosets(base_m2_path, donor_m2_path):
    """Pour chaque géoset commun : part des sommets du donneur identiques
    (position + UV) dans la base. ~1.0 = même maillage/UV (textures
    interchangeables), ~0.0 = maillages distincts."""
    base_model, base_skin, base_inv, base_lookup, base_points = geoset_inventory(base_m2_path, base_m2_path.with_name(base_m2_path.stem + "00.skin"))
    donor_model, donor_skin, donor_inv, donor_lookup, donor_points = geoset_inventory(donor_m2_path, donor_m2_path.with_name(donor_m2_path.stem + "00.skin"))
    base_set = {}
    for i in range(base_skin.n_lookup):
        v = base_lookup[i]
        pos = tuple(round(c, 3) for c in base_points[v])
        uv = struct.unpack_from("<2f", base_model.data, base_model.o_vertices + v * M2_VERTEX_STRIDE + 32)
        base_set[(pos, tuple(round(c, 4) for c in uv))] = i
    common = {}
    for geoset in sorted(set(base_inv) | set(donor_inv)):
        if geoset not in donor_inv:
            common[geoset] = None
            continue
        indices = donor_skin.indices()
        matched = total = 0
        for _, start, count in sections_by_geoset(donor_skin)[geoset]:
            for idx in indices[start:start + count]:
                v = donor_lookup[idx]
                pos = tuple(round(c, 3) for c in donor_points[v])
                uv = struct.unpack_from("<2f", donor_model.data, donor_model.o_vertices + v * M2_VERTEX_STRIDE + 32)
                total += 1
                matched += (pos, tuple(round(c, 4) for c in uv)) in base_set
        common[geoset] = (donor_inv[geoset][0], matched, total)
    return common


# --- CLI de contrôle et de greffe

def _print_check(base_path, donor_path, selection, share_indices=True):
    base_m2, donor_m2 = base_path.read_bytes(), donor_path.read_bytes()
    base, donor = M2(base_m2, "base"), M2(donor_m2, "donneur")
    print(f"base   : {base.n_vertices} sommets, {base.n_bones} os, {base.n_textures} textures, "
          f"{base.views} vue(s) skin")
    print(f"donneur: {donor.n_vertices} sommets, {donor.n_bones} os, {donor.n_textures} textures, "
          f"{donor.views} vue(s) skin")
    bone_map, followed, orphans = build_bone_map(donor, base)
    direct = donor.n_bones - len(followed) - len(orphans)
    print(f"os du donneur : {direct} appariés par CRC, {len(followed)} rattachés à un "
          f"ancêtre, {len(orphans)} orphelins (suivront la racine si utilisés)")
    for i, target in followed[:12]:
        print(f"  os donneur {i} (pivot {tuple(round(c, 2) for c in donor.bone_pivot(i))}) "
              f"-> os base {target}")

    print("\nGéosets (géoset : triangles donneur [base] | sommets donneur identiques à la base) :")
    common = compare_geosets(base_path, donor_path)
    for geoset, info in common.items():
        if info is None:
            print(f"  {geoset:6d} : absent du donneur (base : {base_inv_or(base_path, geoset)})")
            continue
        tris, matched, total = info
        ratio = matched / total if total else 0.0
        print(f"  {geoset:6d} : {tris:5d} tris | correspondance base {matched}/{total} ({ratio:.0%})")
    print(f"\nSélection : {selection.describe()}")
    # simulation complète de la greffe : budget réel (partage d'indices compris)
    try:
        _, _, report = graft_models(
            base_m2, donor_m2, load_skins(base_path), load_skins(donor_path),
            selection.groups, "check", selection.geosets, selection.exclude,
            selection.drop_missing, share_indices=share_indices, enforce_limit=False)
    except ModelGraftError as exc:
        print(f"Greffe impossible : {exc}")
        return 1
    base_total = report["indices_base"]
    after = report["indices_after"]
    print(f"Géosets greffés : {report['grafted_geosets']}")
    print(f"Géosets de base remplacés : {report['dropped_base_geosets'] or 'aucun'}")
    print(f"Sommets ajoutés : {report['appended_vertices']} ; sommets de skin : {report['lookup_after']}")
    print(f"Plages d'indices partagées : {report['shared_ranges']} "
          f"({report['indices_saved_by_sharing']} indices économisés)")
    verdict = "OK" if after <= INDEX_LIMIT and report["lookup_after"] <= INDEX_LIMIT else "DÉPASSE LA LIMITE"
    print(f"Indices : base {base_total} -> {after} (limite {INDEX_LIMIT}, "
          f"marge {INDEX_LIMIT - after}) : {verdict}")
    return 0 if verdict == "OK" else 1


def base_inv_or(path, geoset):
    model = M2(path.read_bytes(), "base")
    skin = Skin(load_skins(path)[0], "base")
    inv = sections_by_geoset(skin)
    if geoset in inv:
        return f"{sum(c for _, _, c in inv[geoset]) // 3} tris"
    return "absent"


def main(argv=None):
    import argparse
    from pathlib import Path
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = parser.add_subparsers(dest="command", required=True)
    for name in ("check", "graft"):
        p = sub.add_parser(name)
        p.add_argument("base", type=Path, help="modèle M2 de base (ex. TaurenMale.m2)")
        p.add_argument("donor", type=Path, help="modèle M2 donneur (ex. highmountaintaurenmale.m2)")
        p.add_argument("--groups", default=None,
                       help="groupes de géosets greffés en bloc (ids // 100), séparés par des virgules ; "
                            "par défaut 0,1,2,3,100,112,... si ni --groups ni --geosets")
        p.add_argument("--geosets", default="",
                       help="géosets exacts à greffer, ex. 1-8,101-108,201-208 (le reste vient de la base)")
        p.add_argument("--exclude-geosets", default="",
                       help="géosets jamais greffés ni remplacés, ex. 0 (corps)")
        p.add_argument("--drop-missing", action="store_true",
                       help="avec --geosets : retire aussi les sections de base listées que le donneur n'a pas")
        p.add_argument("--no-share", action="store_true",
                       help="ne pas partager les plages d'indices entre sections identiques")
        if name == "graft":
            p.add_argument("--out", type=Path, required=True, help="dossier d'écriture des fichiers fusionnés")
    args = parser.parse_args(argv)
    if args.groups is None and not args.geosets:
        args.groups = "0,1,2,3,100,112,114,116,117,118,120,122,123"
    groups = {int(g) for g in (args.groups or "").split(",") if g.strip()}
    geosets = parse_geoset_spec(args.geosets)
    exclude = parse_geoset_spec(args.exclude_geosets)
    selection = Selection(groups, geosets, exclude, args.drop_missing)
    share = not args.no_share
    if args.command == "check":
        raise SystemExit(_print_check(args.base, args.donor, selection, share))
    merged_m2, merged_skins, report = graft_models(
        args.base.read_bytes(), args.donor.read_bytes(),
        load_skins(args.base), load_skins(args.donor), groups, args.donor.stem,
        geosets, exclude, args.drop_missing, share)
    args.out.mkdir(parents=True, exist_ok=True)
    (args.out / args.donor.name).write_bytes(merged_m2)
    for i, skin in merged_skins.items():
        (args.out / args.donor.name.replace(".m2", f"{i:02d}.skin")).write_bytes(skin)
    print(f"modèle fusionné : {args.out / args.donor.name}")
    print(f"sommets ajoutés : {report['appended_vertices']} ; os donnés à suivre par un "
          f"ancêtre : {len(report['bones_followed'])} ; textures {report['textures_base']} -> "
          f"{report['textures_after']}")
    print(f"indices : {report['indices_base']} -> {report['indices_after']} "
          f"(limite {INDEX_LIMIT}) ; plages partagées : {report['shared_ranges']}")
    print(f"géosets de base remplacés : {report['dropped_base_geosets'] or 'aucun'}")
    print(f"géosets greffés : {report['grafted_geosets']}")


if __name__ == "__main__":
    main()
