/*
 * Liste les Pokémon de forme finale qui n'ont ni Méga ni Gigamax, pour savoir quels fakemon créer.
 *
 * Une "forme finale" est un Pokémon de la dernière forme de sa chaîne d'évolution (comme dans
 * tools/_fakemon.js) ; une chaîne qui se termine par plusieurs Pokémon (Évoli) les compte tous.
 * Un Pokémon est couvert dès qu'une image Méga ou Gigamax existe pour son numéro dans
 * tools/fakemon ou tools/offimon (tools/removemon est ignoré).
 *
 * Usage :
 *   node tools/_missing-fakemon.js                   liste par génération
 *   node tools/_missing-fakemon.js --json            écrit aussi tools/missing-fakemon.json
 *   node tools/_missing-fakemon.js --gen=9           uniquement une génération
 *   node tools/_missing-fakemon.js --no-legendary    sans légendaires ni fabuleux
 *   node tools/_missing-fakemon.js --only-legendary  uniquement légendaires et fabuleux
 */
const fs = require("fs");
const path = require("path");

const { types, regions } = require("../src/core/pokedex/index.json");

const FAKEMON_DIR = "./tools/fakemon";
const OFFIMON_DIR = "./tools/offimon";

const args = process.argv.slice(2);
const getArg = (name) => {
    const found = args.find(arg => arg.startsWith(`--${name}=`));
    return found ? found.split("=")[1] : null;
};
const writeJson = args.includes("--json");
const noLegendary = args.includes("--no-legendary");
const onlyLegendary = args.includes("--only-legendary");
const onlyGeneration = getArg("gen") ? Number.parseInt(getArg("gen"), 10) : null;

// Numéros couverts par une image Méga ou Gigamax : "103-alola-mega-x.png" -> 103 (formes régionales comprises)
const hasMega = new Set();
const hasGmax = new Set();
[FAKEMON_DIR, OFFIMON_DIR].forEach(dir => {
    fs.readdirSync(dir).filter(file => file.endsWith(".png")).forEach(file => {
        const parts = path.basename(file, ".png").split("-");
        const id = Number.parseInt(parts[0], 10);
        if (parts.includes("mega")) {
            hasMega.add(id);
        }
        if (parts.includes("gmax")) {
            hasGmax.add(id);
        }
    });
});

const pokemons = {};
const chains = {};
// même ordre que tools/_fakemon.js : la première région listée gagne en cas de doublon d'un numéro
regions.slice().reverse().forEach(region => {
    require(`../src/core/pokedex/pokedex.${region}.json`).forEach(pokemon => {
        pokemons[pokemon.id] = pokemon;
        const key = pokemon.chain || `seul-${pokemon.id}`;
        chains[key] = chains[key] || [];
        if (!chains[key].some(({ id }) => id === pokemon.id)) {
            chains[key].push(pokemon);
        }
    });
});

const finals = [];
Object.entries(chains).forEach(([chain, list]) => {
    const maxForm = Math.max(...list.map(({ form }) => form));
    list.filter(({ form }) => form === maxForm).forEach(pokemon => finals.push({ chain, pokemon }));
});
finals.sort((a, b) => a.pokemon.id - b.pokemon.id);

const missing = finals.filter(({ pokemon }) => !hasMega.has(pokemon.id) && !hasGmax.has(pokemon.id));
const special = ({ isLegendary, isMythical }) => Boolean(isLegendary || isMythical);

const selected = missing.filter(({ pokemon }) => {
    if (onlyGeneration && pokemon.generation !== onlyGeneration) {
        return false;
    }
    if (noLegendary && special(pokemon)) {
        return false;
    }
    if (onlyLegendary && !special(pokemon)) {
        return false;
    }
    return true;
});

const typeLabel = ({ type1, type2 }) => [type1, type2].filter((type, index) => type && (index === 0 || type !== type1)).map(type => types[type] || type).join("/");
const kind = (pokemon) => {
    if (pokemon.isMythical) {
        return "fabuleux";
    }
    if (pokemon.isLegendary) {
        return "légendaire";
    }
    return "";
};

const total = finals.length;
const withMega = finals.filter(({ pokemon }) => hasMega.has(pokemon.id)).length;
const withGmax = finals.filter(({ pokemon }) => hasGmax.has(pokemon.id)).length;
console.log(`${total} Pokémon de forme finale : ${withMega} avec Méga, ${withGmax} avec Gigamax, ${missing.length} sans aucun des deux.`);
if (selected.length !== missing.length) {
    console.log(`Filtre actif : ${selected.length} affiché(s).`);
}

const byGeneration = {};
selected.forEach(({ pokemon, chain }) => {
    byGeneration[pokemon.generation] = byGeneration[pokemon.generation] || [];
    byGeneration[pokemon.generation].push({ pokemon, chain });
});

Object.keys(byGeneration).sort((a, b) => a - b).forEach(generation => {
    const list = byGeneration[generation];
    console.log("");
    console.log(`== Génération ${generation} : ${list.length} sans Méga ni Gigamax ==`);
    list.forEach(({ pokemon }) => {
        const note = kind(pokemon);
        console.log(`  #${String(pokemon.id).padStart(4, "0")} ${pokemon.name.padEnd(18)} ${typeLabel(pokemon).padEnd(18)}${note}`);
    });
});

if (writeJson) {
    const output = selected.map(({ pokemon, chain }) => ({
        id: pokemon.id,
        name: pokemon.name,
        generation: pokemon.generation,
        type1: pokemon.type1,
        type2: pokemon.type2,
        chain,
        legendary: Boolean(pokemon.isLegendary),
        mythical: Boolean(pokemon.isMythical)
    }));
    fs.writeFileSync("./tools/missing-fakemon.json", JSON.stringify(output, null, 4));
    console.log("");
    console.log(`${output.length} Pokémon écrit(s) dans tools/missing-fakemon.json`);
}
