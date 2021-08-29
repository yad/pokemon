import { getPokedex } from ".";
import seedrandom from 'seedrandom';

const getRandom = (seed) => seedrandom(seed)();

const getCurrentSeed = () => {
    const today = new Date();
    return Number.parseInt([
        today.getDate(),
        today.getMonth()+1,
        today.getFullYear(),
        today.getHours(),
        Math.floor(today.getMinutes() / 1),
    ].join(""), 10);
}

const selectPokemons = (pokemons) => {
    const maxDisplayPokemon = 10;
    const maxGenerationPokemon = 151;

    const selectedPokemon = [];

    const currentSeed = getCurrentSeed();

    for (let i = 0; i < maxDisplayPokemon; i++) {
        const seed = currentSeed - i;
        const random = getRandom(seed);
        const id = Math.floor(random * maxGenerationPokemon) + 1;
        const pokemon = pokemons.find(pkmn => pkmn.id === id);
        selectedPokemon.push({"uuid": (currentSeed - i), ...pokemon})
    }

    return selectedPokemon;
}

const getEncounters = (allCatch) => selectPokemons(getPokedex()).
    map(pkmn => ({...pkmn, isCatch: allCatch[pkmn.id]}));

export {getEncounters};
