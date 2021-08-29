import { getPokedex } from ".";
import { v4 as uuidv4 } from 'uuid';
import seedrandom from 'seedrandom';

const getRandom = () => {
    const today = new Date();
    const seed = [
        today.getDate(),
        today.getMonth()+1,
        today.getFullYear(),
        today.getHours(),
        Math.floor(today.getMinutes() / 2),
    ].join("");
    return seedrandom(seed);
}

const selectPokemons = (pokemons) => {
    const random = getRandom();
    const maxDisplayPokemon = 10;
    const maxGenerationPokemon = 151;
    const selectedPokemon = [];
    for (let i = 0; i < maxDisplayPokemon; i++) {
        const id = Math.floor(random() * maxGenerationPokemon) + 1;
        const pokemon = pokemons.find(pkmn => pkmn.id === id);
        selectedPokemon.push({"uuid": uuidv4(), ...pokemon})
    }

    return selectedPokemon;
}

const getEncounters = (allCatch) => selectPokemons(getPokedex()).
    map(pkmn => ({...pkmn, isCatch: allCatch[pkmn.id]}));

export {getEncounters};
