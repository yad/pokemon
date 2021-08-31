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

let pokedex = null;
const getPokedex = () => {
    const {maxGenerationPokemon} = getConfig();
    if (!pokedex) {
        pokedex = dataPokedex.filter(pkmn => pkmn.id <= maxGenerationPokemon);
    }
    return pokedex;
};

export {getSumRatesPokemons, getPokedex};
