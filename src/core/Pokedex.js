const getSumRatesPokemons = arr => arr.reduce((acc, curr) => {
    acc.pokemons.unshift({"id": curr.id, "min": acc.sum, "max": acc.sum + curr.rate});
    acc.sum += curr.rate;
    return acc;
}, {
    "pokemons": [],
    "sum": 0
});

const getPokedex = (region) => {
    try {
        return require(`./pokedex/pokedex.${region}.json`);
    } catch {
        return [];
    }
};

export {getSumRatesPokemons, getPokedex};
