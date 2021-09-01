import dataPokedex from "./pokedex.json"

const getSumRatesPokemons = arr => arr.reduce((acc, curr) => {
    acc.pokemons.unshift({"id": curr.id, "min": acc.sum, "max": acc.sum + curr.rate});
    acc.sum += curr.rate;
    return acc;
}, {
    "pokemons": [],
    "sum": 0
});


const getPokedex = (region) => dataPokedex.filter(pokemon => pokemon.region === region);

export {getSumRatesPokemons, getPokedex};
