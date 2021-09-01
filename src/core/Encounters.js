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

const getStatus = (trainerCatch, pokemon) => {
    const {region} = pokemon;

    const isCatch = Object.values(trainerCatch).some(p => p.id === pokemon.id);
    if (isCatch) {
        return "catch";
    }

    const isView = Object.values(cachePokemons[region]).some(p => p.id === pokemon.id);
    if (isView) {
        return "view"
    }

    return "unk";
}

const getTrainerPokedex = (pokedex, trainerCatch) => {
    const trainerPokedex = pokedex.map(pokemon => ({
        ...pokemon,
        "status": getStatus(trainerCatch, pokemon)
    }))
    return {
        trainerPokedex,
        "catchNumber": trainerPokedex.filter(pokemon => pokemon.status === "catch").length,
        "maxCatch": trainerPokedex.length
    }
}

const generateEncounters = (pokedex, trainerCatch) => {
    const {maxDisplayPokemon} = getConfig();
    const ratesPokemons = getSumRatesPokemons(pokedex);
    const [{region}] = pokedex;

    if (!cachePokemons[region]) {
        cachePokemons[region] = {};
    }

    const selectedPokemon = [];

    const today = new Date();

    for (let i = 0; i < maxDisplayPokemon; i++) {
        const seed = getSeed(today, i);
        const uuid = seed.toString();

        let cachePokemon = cachePokemons[region][uuid];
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
            cachePokemons[region][uuid] = cachePokemon;
        }

        if (!Object.keys(trainerCatch).includes(uuid)) {
            selectedPokemon.push({
                uuid,
                ...cachePokemon,
                "status": getStatus(trainerCatch, cachePokemon)
            })
        }
    }

    return selectedPokemon;
}

export {getTrainerPokedex, generateEncounters};
