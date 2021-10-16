const fs = require("fs");
const path = require("path");

const { types, regions } = require("../src/core/pokedex/index.json");

const getName = id => {
    const species = require(`../api-data/data/api/v2/pokemon-species/${id}`);
    const { names = [] } = species;
    const { name } = names.find(({ language }) => language.name === "fr") || {};
    return name;
};

const result = [];

const fakemonDir = "./tools/fakemon";
fs.readdirSync(fakemonDir).forEach(file => {
    const parts = file.
        split('-').
        join('¤').
        split('.').
        join('¤').
        split('¤');

    if (parts.length === 8 && parts[3] === "mega") {
        const [id, variant, variant2, mod, alt, type1, type2] = parts;
        const img = `img/fakemon/${id}-${variant}-${variant2}-${mod}-${alt}.png`;
        result.push({
            "id": Number.parseInt(id, 10),
            img,
            type1,
            type2,
            "name": `Méga-${getName(id)} ${alt.toUpperCase()}`
        });
        const src = path.join(fakemonDir, file);
        const dst = path.join("public", img);
        fs.copyFile(src, dst, (err) => err && console.error(err));
    } else if (parts.length === 7 && parts[2] === "mega") {
        const [id, variant, mod, alt, type1, type2] = parts;
        const img = `img/fakemon/${id}-${variant}-${mod}-${alt}.png`;
        result.push({
            "id": Number.parseInt(id, 10),
            img,
            type1,
            type2,
            "name": `Méga-${getName(id)} ${alt.toUpperCase()}`
        });
        const src = path.join(fakemonDir, file);
        const dst = path.join("public", img);
        fs.copyFile(src, dst, (err) => err && console.error(err));
    } else if (parts.length === 6 && parts[1] === "mega") {
        const [id, mod, alt, type1, type2] = parts;
        const img = `img/fakemon/${id}-${mod}-${alt}.png`;
        result.push({
            "id": Number.parseInt(id, 10),
            img,
            type1,
            type2,
            "name": `Méga-${getName(id)} ${alt.toUpperCase()}`
        });
        const src = path.join(fakemonDir, file);
        const dst = path.join("public", img);
        fs.copyFile(src, dst, (err) => err && console.error(err));
    } else if (!parts.includes("gmax")) {
        console.log(parts.length, parts);
    }
});

fs.readdirSync(fakemonDir).forEach(file => {
    const parts = file.
        split('-').
        join('¤').
        split('.').
        join('¤').
        split('¤');

    if (parts.length === 3 && parts[1] === "gmax") {
        const [id, mod] = parts;
        const img = `img/fakemon/${id}-${mod}.png`;
        result.push({
            "id": Number.parseInt(id, 10),
            img,
            "type1": "unknown",
            "type2": "unknown",
            "name": `${getName(id)} Gigamax`
        });
        const src = path.join(fakemonDir, file);
        const dst = path.join("public", img);
        fs.copyFile(src, dst, (err) => err && console.error(err));
    } else if (parts.length === 4 && parts[1] === "gmax" && ["x", "y", "z"].includes(parts[2])) {
        const [id, mod, alt] = parts;
        const img = `img/fakemon/${id}-${mod}-${alt}.png`;
        result.push({
            "id": Number.parseInt(id, 10),
            img,
            "type1": "unknown",
            "type2": "unknown",
            "name": `${getName(id)} Gigamax ${alt.toUpperCase()}`
        });
        const src = path.join(fakemonDir, file);
        const dst = path.join("public", img);
        fs.copyFile(src, dst, (err) => err && console.error(err));
    } else if (parts.length === 4 && parts[2] === "gmax") {
        const [id, variant, mod] = parts;
        const img = `img/fakemon/${id}-${variant}-${mod}.png`;
        result.push({
            "id": Number.parseInt(id, 10),
            img,
            "type1": "unknown",
            "type2": "unknown",
            "name": `${getName(id)} Gigamax`
        });
        const src = path.join(fakemonDir, file);
        const dst = path.join("public", img);
        fs.copyFile(src, dst, (err) => err && console.error(err));
    } else if (parts.length === 5 && parts[3] === "gmax") {
        const [id, variant1, variant2, mod] = parts;
        const img = `img/fakemon/${id}-${variant1}-${variant2}-${mod}.png`;
        result.push({
            "id": Number.parseInt(id, 10),
            img,
            "type1": "unknown",
            "type2": "unknown",
            "name": `${getName(id)} Gigamax`
        });
        const src = path.join(fakemonDir, file);
        const dst = path.join("public", img);
        fs.copyFile(src, dst, (err) => err && console.error(err));
    } else if (!parts.includes("mega")) {
        console.log(parts.length, parts);
    }
});

const chains = {};
const baseTypes = {};
regions.reverse().forEach((region) => {
    const pokedex = require(`../src/core/pokedex/pokedex.${region}.json`);
    pokedex.forEach(pokemon => {
        baseTypes[pokemon.id] = {
            type1: pokemon.type1,
            type2: pokemon.type2
        };
        if (pokemon.chain) {
            if (!chains[pokemon.chain]) {
                chains[pokemon.chain] = [];
            }

            if (!chains[pokemon.chain].some(({ id }) => pokemon.id === id)) {
                chains[pokemon.chain].push(pokemon);
            }
        }
    });
})

const handledChains = [];

result.reduce((acc, pkmn) => {
    const { id, img, type1, type2 } = pkmn;
    if (acc[img]) {
        throw img;
    }

    if (!types[type1]) {
        throw type1;
    }

    if (!types[type2]) {
        throw type2;
    }

    const filter = Object.entries(chains).filter(([, chain]) => chain.some((pokemon) => pokemon.id === id));

    if (filter.length !== 1) {
        throw filter;
    }

    const [[chain, list]] = filter;

    const maxForm = Math.max(...list.map(({ form }) => form));

    const lastForms = list.filter(pokemon => pokemon.form === maxForm);

    if (!lastForms.some(pokemon => pokemon.id === id)) {
        console.log("branch issue", img);
    }

    if (type1 === "unknown") {
        pkmn.type1 = baseTypes[pkmn.id].type1;
    }
    if (type2 === "unknown") {
        pkmn.type2 = baseTypes[pkmn.id].type2;
    }

    handledChains.push(chain);

    acc[img] = img;
    return acc;
}, {});

const notHandledChains = Object.entries(chains).filter(([chain]) => !handledChains.includes(chain));

console.log("not handled chains", notHandledChains.flatMap(([chain]) => chain));

// eslint-disable-next-line no-warning-comments
fs.writeFile("./tools/Mega.json", JSON.stringify(result, null, 4), (err) => {
    if (err) {
        return console.log(err);
    }
});

const offimonDir = "./tools/offimon";
fs.readdirSync(offimonDir).forEach(file => {
    const src = path.join(offimonDir, file);
    const dst = path.join("public", "img", "fakemon", file);
    fs.copyFile(src, dst, (err) => err && console.error(err));
});