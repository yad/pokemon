import pokedexIndex from "./pokedex/index.json";
import {migrateImageIdentifiers} from "./Images.mjs";
const { regions } = pokedexIndex;
const pokedexFiles = import.meta.glob("./pokedex/pokedex.*.json", {
    eager: true,
    import: "default"
});
const pokedexByRegion = Object.fromEntries(Object.entries(pokedexFiles).
    map(([file, pokedex]) => [file, migrateImageIdentifiers(pokedex)]));

const getSumRatesPokemons = arr => arr.reduce((acc, curr) => {
    acc.pokemons.unshift({"id": curr.id, "min": acc.sum, "max": acc.sum + curr.rate});
    acc.sum += curr.rate;
    return acc;
}, {
    "pokemons": [],
    "sum": 0
});

const getPokedex = (region) => pokedexByRegion[`./pokedex/pokedex.${region}.json`] || [];

let allPokedex;
// Une entrée par espèce, avec les variants de toutes les régions sans doublon.
const getAllPokedex = () => {
    if (!allPokedex) {
        const species = new Map();
        regions.flatMap(getPokedex).forEach((pokemon) => {
            const known = species.get(pokemon.id) || { ...pokemon, "variants": [] };
            const variants = new Map([...known.variants, ...pokemon.variants].map((variant) => [variant.img, variant]));
            species.set(pokemon.id, { ...known, "variants": Array.from(variants.values()) });
        });
        allPokedex = Array.from(species.values()).sort((a, b) => a.id - b.id);
    }

    return allPokedex;
};

const getChainEvolution = (evolutionChain, unlockedRegions) => {
    const pokemon = [];

    regions.forEach((region) => {
        const pokedex = getPokedex(region);
        pokemon.push(...pokedex.filter(({ chain }) => chain === evolutionChain));
    });

    return pokemon.filter(({ region }) => unlockedRegions.includes(region));
};

export {getSumRatesPokemons, getPokedex, getAllPokedex, getChainEvolution};
