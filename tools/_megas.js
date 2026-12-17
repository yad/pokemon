#!/usr/bin/env node
/* eslint-disable */
// Ajoute les Méga-évolutions officielles manquantes (artworks PokeAPI/sprites, 640x640).
// Usage : npm run megas [-- --dry-run]
// Pour chaque Méga officielle :
//   - télécharge tools/offimon/<id>-mega-<x|y|z>.png s'il est absent ;
//   - aligne les types du fichier tools/fakemon/<id>-mega-<x|y|z>-type1-type2.png
//     (c'est de ce nom que viennent les types), ou le crée s'il n'existe pas.
// Ensuite : npm run all

const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const { todo } = require("./_log");

const apiDir = path.join(__dirname, "../api-data/data/api/v2/pokemon");
const offimonDir = path.join(__dirname, "offimon");
const fakemonDir = path.join(__dirname, "fakemon");
const SIZE = 640;
const dryRun = process.argv.includes("--dry-run");

// emplacement (26-mega-x) -> Méga ; une seule image par emplacement
const megas = new Map();
for (const dir of fs.readdirSync(apiDir).sort((a, b) => a - b)) {
    const file = path.join(apiDir, dir, "index.json");
    if (!fs.existsSync(file)) continue;

    const { name, species, types, sprites } = JSON.parse(fs.readFileSync(file, "utf8"));
    const match = name.match(/-mega(?:-([xyz]))?$/);
    if (!match) continue;

    // convention du projet : une Méga unique est rangée en "x"
    const slot = `${species.url.split("/")[4]}-mega-${match[1] || "x"}`;
    // formes multiples (Mistigrix, Nigirigon, Magearna) : on garde la première
    if (megas.has(slot)) continue;

    megas.set(slot, {
        name,
        type1: types[0].type.name,
        type2: types[types.length - 1].type.name,
        url: sprites.other["official-artwork"].front_default,
    });
}

(async () => {
    let added = 0, retyped = 0, failed = 0;
    for (const [slot, { name, type1, type2, url }] of megas) {
        const dest = path.join(offimonDir, `${slot}.png`);
        if (!fs.existsSync(dest)) {
            if (!url) {
                todo(`${name} : pas d'artwork sur PokéAPI, à fournir dans tools/offimon/${slot}.png`);
                failed++;
                continue;
            }

            if (!dryRun) {
                try {
                    const res = await fetch(url);
                    if (!res.ok) throw new Error(`HTTP ${res.status}`);

                    await sharp(Buffer.from(await res.arrayBuffer()))
                        .resize(SIZE, SIZE, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
                        .png()
                        .toFile(dest);
                } catch (e) {
                    todo(`${name} : téléchargement échoué (${e.message})`);
                    failed++;
                    continue;
                }
            }
            console.log(`✓ ${slot}.png (${name})`);
            added++;
        }

        const wanted = `${slot}-${type1}-${type2}.png`;
        const current = fs.readdirSync(fakemonDir).find(f => f.startsWith(`${slot}-`));
        // mêmes types dans un autre ordre : on ne touche à rien
        if (current && current.slice(slot.length + 1, -4).split("-").sort().join() === [type1, type2].sort().join()) {
            continue;
        }

        console.log(`~ types : ${current || "(nouveau)"} -> ${wanted}`);
        if (!dryRun) {
            if (current) {
                fs.renameSync(path.join(fakemonDir, current), path.join(fakemonDir, wanted));
            } else {
                fs.copyFileSync(dest, path.join(fakemonDir, wanted));
            }
        }
        retyped++;
    }

    console.log(`${added} images ajoutées, ${retyped} fichiers de types mis à jour, ${failed} en échec`);
})();
