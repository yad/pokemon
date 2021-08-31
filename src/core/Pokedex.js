import dataPokedex from "./pokedex.json"
import { getConfig } from ".";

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

const getPokedex = () => {
    const {currentPokemonGeneration} = getConfig();
    return dataPokedex.filter(pkmn => pkmn.generation === currentPokemonGeneration);
};

export {getSumRatesPokemons, getPokedex};
