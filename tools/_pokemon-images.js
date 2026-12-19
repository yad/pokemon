#!/usr/bin/env node
/* eslint-disable */
// Alimente assets/img/pokemon avec les artworks officiels (PokeAPI/sprites), redimensionnés en 640x640.
// Usage : npm run pokemon-images [-- --force] [id|id-forme ...]
//   sans argument : télécharge tous les fichiers manquants (espèces, formes alola/galar/hisui/paldea et VARIANTS)
//   --force       : écrase les fichiers existants
// Exemples : npm run pokemon-images -- 1010 26-alola

const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const { todo } = require("./_log");
const { prepareAssets } = require("./_images");

const apiDir = path.join(__dirname, "../api-data/data/api/v2/pokemon");
const outDir = path.join(prepareAssets(), "img/pokemon");
const SIZE = 640;
const FORMS = ["alola", "galar", "hisui", "paldea"];
// variantes hors formes régionales (noms PokéAPI) : retirer une ligne ne supprime pas l'image déjà téléchargée
const VARIANTS = [
    "dialga-origin",
    "palkia-origin",
    "basculin-white-striped",
    "darmanitan-zen",
    "darmanitan-galar-zen",
    "floette-eternal",
    "mimikyu-busted",
    "magearna-original",
    // "cramorant-gulping",
    // "cramorant-gorging",
    "eiscue-noice",
    "eternatus-eternamax",
    "zarude-dada",
    "ursaluna-bloodmoon",
    "basculegion-female",
    "enamorus-therian",
];

const args = process.argv.slice(2);
const force = args.includes("--force");
const wanted = args.filter(a => !a.startsWith("--"));

// nom de fichier -> URL de l'artwork
const targets = new Map();
for (const dir of fs.readdirSync(apiDir)) {
    const file = path.join(apiDir, dir, "index.json");
    if (!fs.existsSync(file)) continue;

    const { name, species, sprites, is_default: isDefault } = JSON.parse(fs.readFileSync(file, "utf8"));
    const url = sprites.other["official-artwork"].front_default;
    if (!url) continue;

    const speciesId = species.url.split("/")[4];
    const suffix = name.slice(species.name.length + 1);
    // la forme par défaut peut porter un suffixe (902-male, 905-incarnate)
    if (!suffix || isDefault) {
        targets.set(`${speciesId}.png`, url);
    } else if (FORMS.includes(suffix) || VARIANTS.includes(name)) {
        targets.set(`${speciesId}-${suffix}.png`, url);
    }
}

const files = wanted.length ? wanted.map(w => `${w}.png`) : [...targets.keys()];

(async () => {
    let ok = 0, skipped = 0, failed = 0;
    for (const file of files) {
        const dest = path.join(outDir, file);
        if (!force && fs.existsSync(dest)) {
            skipped++;
            continue;
        }

        const url = targets.get(file);
        if (!url) {
            todo(`image ${file} : introuvable sur PokéAPI, à fournir dans assets/img/pokemon/`);
            failed++;
            continue;
        }

        try {
            const res = await fetch(url);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);

            await sharp(Buffer.from(await res.arrayBuffer()))
                .resize(SIZE, SIZE, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
                .png()
                .toFile(dest);
            console.log(`✓ ${file}`);
            ok++;
        } catch (e) {
            todo(`image ${file} : téléchargement échoué (${e.message})`);
            failed++;
        }
    }

    console.log(`${ok} ajoutés, ${skipped} déjà présents, ${failed} en échec`);
    process.exit(0);
})();
