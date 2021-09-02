import { getConfig, getSumRatesPokemons } from ".";
import seedrandom from 'seedrandom';

const getRandom = (seed) => seedrandom(seed)();

const cachePokemons = {};
const getCacheForRegion = (region) => cachePokemons[region] || {};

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

const getStatus = (trainerCaught, pokemon) => {
    const {region} = pokemon;

    const isCatch = Object.values(trainerCaught).some(p => p.id === pokemon.id);
    if (isCatch) {
        return "catch";
    }

    const isView = Object.values(getCacheForRegion(region)).some(p => p.id === pokemon.id);
    if (isView) {
        return "view"
    }

    return "unk";
}

const getTrainerPokedex = (pokedex, trainerCaught) => {
    if (pokedex.length === 0) {
        return {
            "trainerPokedex": [],
            "catchNumber": "",
            "maxCatch": ""
        }
    }

    const trainerPokedex = pokedex.map(pokemon => ({
        ...pokemon,
        "status": getStatus(trainerCaught, pokemon)
    }));

    return {
        trainerPokedex,
        "catchNumber": trainerPokedex.filter(pokemon => pokemon.status === "catch").length,
        "maxCatch": trainerPokedex.length
    };
}

const generateEncounters = (pokedex, trainerCaught) => {
    if (pokedex.length === 0) {
        return []
    }

    const {maxDisplayPokemon} = getConfig();
    const ratesPokemons = getSumRatesPokemons(pokedex);
    const [{region}] = pokedex;

    const selectedPokemon = [];

    const today = new Date();

    for (let i = 0; i < maxDisplayPokemon; i++) {
        const seed = getSeed(today, i);
        const uuid = seed.toString();

        let cachePokemon = getCacheForRegion(region)[uuid];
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
            getCacheForRegion(region)[uuid] = cachePokemon;
        }

        if (!Object.keys(trainerCaught).includes(uuid)) {
            selectedPokemon.push({
                uuid,
                ...cachePokemon,
                "status": getStatus(trainerCaught, cachePokemon)
            })
        }
    }

    return selectedPokemon;
}

export {getTrainerPokedex, generateEncounters};
