import { getPokedex } from ".";
import seedrandom from 'seedrandom';

const getRandom = (seed) => seedrandom(seed)();

const getSeed = (today, i) => {
    const currDate = new Date(today);
    currDate.setMinutes(currDate.getMinutes() - i);
    return Number.parseInt([
        currDate.getDate(),
        currDate.getMonth()+1,
        currDate.getFullYear(),
        currDate.getHours(),
        currDate.getMinutes(),
    ].join(""), 10);
}

const selectPokemons = (pokemons, allCatch) => {
    const maxDisplayPokemon = 10;
    const maxGenerationPokemon = 151;

    const selectedPokemon = [];

    const today = new Date();

    for (let i = 0; i < maxDisplayPokemon; i++) {
        const seed = getSeed(today, i);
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

export {getEncounters};
