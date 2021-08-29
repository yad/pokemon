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
        today.getMinutes(),
    ].join(""), 10);
}

const selectPokemons = (pokemons, allCatch) => {
    const maxDisplayPokemon = 10;
    const maxGenerationPokemon = 151;

    const selectedPokemon = [];

    const currentSeed = getCurrentSeed();

    for (let i = 0; i < maxDisplayPokemon; i++) {
        const seed = currentSeed - i;
        const random = getRandom(seed);
        const id = Math.floor(random * maxGenerationPokemon) + 1;
        const pokemon = pokemons.find(pkmn => pkmn.id === id);
        const uuid = seed.toString();
        if (!Object.keys(allCatch).includes(uuid)) {
            selectedPokemon.push({
                uuid,
                ...pokemon,
                isCatch: Object.values(allCatch).some(p => p.id === pokemon.id)
            })
        }
    }

    return selectedPokemon;
}

const getEncounters = (allCatch) => selectPokemons(getPokedex(), allCatch);

export {getCurrentSeed, getEncounters};
