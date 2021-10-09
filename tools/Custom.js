const fs = require("fs");
const path = require("path");

const {types, regions} = require("../src/core/pokedex/index.json");

const getName = id => {
    const species = require(`../api-data/data/api/v2/pokemon-species/${id}`);
    const {names = []} = species;
    const {name} = names.find(({language}) => language.name === "fr") || {};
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
    } else {
        console.log(parts.length, parts);
    }
});

const chains = {};
regions.reverse().forEach((region) => {
    const pokedex = require(`../src/core/pokedex/pokedex.${region}.json`);
    pokedex.forEach(pokemon => {
        if (pokemon.chain) {
            if (!chains[pokemon.chain]) {
                chains[pokemon.chain] = [];
            }

            if (!chains[pokemon.chain].some(({id}) => pokemon.id === id)) {
                chains[pokemon.chain].push(pokemon);
            }
        }
    });
})

const handledChains = [];

result.reduce((acc, {id, img, type1, type2}) => {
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

    const maxForm = Math.max(...list.map(({form}) => form));

    const lastForms = list.filter(pokemon => pokemon.form === maxForm);

    if (!lastForms.some(pokemon => pokemon.id === id)) {
        console.log("branch issue", img);
    }

    handledChains.push(chain);

    acc[img] = img;
    return acc;
}, {});

const notHandledChains = Object.entries(chains).filter(([chain]) => !handledChains.includes(chain));

console.log("not handled chains", notHandledChains.flatMap(([chain]) => chain));

// eslint-disable-next-line no-warning-comments
// TODO existing Méga ??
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