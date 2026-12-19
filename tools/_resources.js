/* eslint-disable */
// Vérifie les ressources attendues pour chaque région et crée des provisoires quand c'est possible.
// Usage : npm run resources
//   - carte assets/img/maps/<région>.png absente : copie de la carte de la région précédente (à remplacer)
//   - portrait du professeur, badges et champions absents : signalés
//   - images Pokémon référencées par les Pokédex absentes : signalées

const fs = require("fs");
const path = require("path");
const { todo } = require("./_log");
const { prepareAssets } = require("./_images");

const root = path.join(__dirname, "..");
const assets = prepareAssets(root);
const img = (...parts) => path.join(assets, "img", ...parts);
const { regions, badges } = require("../src/core/pokedex/index.json");

let created = 0;
regions.forEach((region, index) => {
    const map = img("maps", `${region.toLowerCase()}.png`);
    if (fs.existsSync(map)) {
        return;
    }

    const previous = regions.slice(0, index).reverse().find(r => fs.existsSync(img("maps", `${r.toLowerCase()}.png`)));
    if (!previous) {
        todo(`carte ${region} absente : assets/img/maps/${region.toLowerCase()}.png`);
        return;
    }

    fs.copyFileSync(img("maps", `${previous.toLowerCase()}.png`), map);
    created++;
    console.log(`+ assets/img/maps/${region.toLowerCase()}.png (copie de ${previous})`);
    todo(`carte ${region} provisoire (copie de ${previous}) : remplacer assets/img/maps/${region.toLowerCase()}.png`);
});

// Les professeurs sont déclarés dans Character.js (const profs = { "Région": "code" })
const characterSource = fs.readFileSync(path.join(root, "src/components/Character/Character.js"), "utf8");
const profs = Object.fromEntries([...characterSource.matchAll(/^\s*"(\w+)":\s*"(\w+)",?$/gm)].map(([, region, code]) => [region, code]));
regions.forEach((region) => {
    if (!profs[region]) {
        todo(`professeur ${region} non déclaré dans profs (src/components/Character/Character.js)`);
    } else if (!fs.existsSync(img("characters", `${profs[region]}.png`))) {
        todo(`portrait du professeur ${region} absent : assets/img/characters/${profs[region]}.png`);
    }
});

badges.forEach(({ badgeCode, characterCode, characterRegion }) => {
    if (!fs.existsSync(img("badges", `${badgeCode}.png`))) {
        todo(`badge absent (${characterRegion}) : assets/img/badges/${badgeCode}.png`);
    }
    if (!fs.existsSync(img("characters", `${characterCode}.png`))) {
        todo(`portrait absent (${characterRegion}) : assets/img/characters/${characterCode}.png`);
    }
});

// Images Pokémon utilisées par les Pokédex générés
const missingImages = new Set();
regions.forEach((region) => {
    const file = path.join(root, "src/core/pokedex", `pokedex.${region}.json`);
    if (!fs.existsSync(file)) {
        todo(`Pokédex ${region} absent : npm run pokedex`);
        return;
    }

    JSON.parse(fs.readFileSync(file, "utf8")).forEach((pokemon) => {
        [pokemon.img, ...pokemon.variants.map(({ img: variantImg }) => variantImg)]
            .filter(file => !fs.existsSync(path.join(assets, file)))
            .forEach(file => missingImages.add(file));
    });
});
missingImages.forEach(file => todo(`image absente : assets/${file} (npm run pokemon-images, sinon à fournir)`));

console.log(`Ressources vérifiées (${regions.length} régions, ${created} carte(s) provisoire(s) créée(s)).`);
