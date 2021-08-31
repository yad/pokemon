import dataPokedex from "./pokedex.json"

let sumRatesPokemons = null;
const getSumRatesPokemons = arr => {
    if (!sumRatesPokemons) {
        sumRatesPokemons = arr.reduce((acc, curr) => {
            acc.pokemons.unshift({"id": curr.id, "min": acc.sum, "max": acc.sum + curr.rate});
            acc.sum += curr.rate;
            return acc;
        }, {
            "pokemons": [],
            "sum": 0
        });
    }
    return sumRatesPokemons;
};

const getPokedex = (currentPokemonGeneration) => dataPokedex.filter(pokemon => pokemon.generation === currentPokemonGeneration);

export {getSumRatesPokemons, getPokedex};
