import pokedexIndex from "./pokedex/index.json";
const { regions } = pokedexIndex;
const pokedexByRegion = import.meta.glob("./pokedex/pokedex.*.json", {
    eager: true,
    import: "default"
});

const getSumRatesPokemons = arr => arr.reduce((acc, curr) => {
    acc.pokemons.unshift({"id": curr.id, "min": acc.sum, "max": acc.sum + curr.rate});
    acc.sum += curr.rate;
    return acc;
}, {
    "pokemons": [],
    "sum": 0
});

const getPokedex = (region) => pokedexByRegion[`./pokedex/pokedex.${region}.json`] || [];

const getChainEvolution = (evolutionChain, unlockedRegions) => {
    const pokemon = [];

    regions.forEach((region) => {
        const pokedex = getPokedex(region);
        pokemon.push(...pokedex.filter(({ chain }) => chain === evolutionChain));
    });

    return pokemon.filter(({ region }) => unlockedRegions.includes(region));
};

export {getSumRatesPokemons, getPokedex, getChainEvolution};
