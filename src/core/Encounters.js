import { getConfig, getSumRatesPokemons } from ".";
import seedrandom from 'seedrandom';

const getRandom = (seed) => seedrandom(seed)();

const cachePokemons = {};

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

const isCatch = (trainerCatch, pokemon) => Object.values(trainerCatch).some(p => p.id === pokemon.id);

const getTrainerPokedex = (pokedex, trainerCatch) => {
    const trainerPokedex = pokedex.map(pokemon => ({
        ...pokemon,
        isCatch: isCatch(trainerCatch, pokemon)
    }))
    return {
        trainerPokedex,
        "catchNumber": trainerPokedex.filter(pokemon => pokemon.isCatch).length,
        "maxCatch": trainerPokedex.length,
        "region": trainerPokedex[0].region
    }
}

const generateEncounters = (pokedex, trainerCatch) => {
    const {maxDisplayPokemon} = getConfig();
    const ratesPokemons = getSumRatesPokemons(pokedex);

    const selectedPokemon = [];

    const today = new Date();

    for (let i = 0; i < maxDisplayPokemon; i++) {
        const seed = getSeed(today, i);
        const uuid = seed.toString();

        let cachePokemon = cachePokemons[uuid];
        if (!cachePokemon) {
            const random = getRandom(seed);
            const rd = Math.floor(random * ratesPokemons.sum);

            let rate = null;
            for (let j = 0; j < ratesPokemons.pokemons.length; j++) {
                if (ratesPokemons.pokemons[j].max <= rd) {
                    break;
                }
                rate = ratesPokemons.pokemons[j];
            }

            cachePokemon = pokedex.find(pokemon => pokemon.id === rate.id);
            cachePokemons[uuid] = cachePokemon;
        }

        if (!Object.keys(trainerCatch).includes(uuid)) {
            selectedPokemon.push({
                uuid,
                ...cachePokemon,
                isCatch: isCatch(trainerCatch, cachePokemon)
            })
        }
    }

    return selectedPokemon;
}

export {getTrainerPokedex, generateEncounters};
