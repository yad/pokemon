import { getConfig, getSumRatesPokemons } from ".";
import seedrandom from 'seedrandom';

const getRandom = (seed) => seedrandom(seed)();

const cachePokemons = {};
const getCacheForRegion = (region) => cachePokemons[region] || {};

const getSeed = (today, i) => {
    const currDate = new Date(today);
    currDate.setMinutes(currDate.getMinutes() - i);
    const date = [
        currDate.getDate(),
        currDate.getMonth()+1,
        currDate.getFullYear(),
        currDate.getHours(),
        currDate.getMinutes(),
    ].map(d => d.toString().padStart(2, "0"));

    return {
        "seed": Number.parseInt(date.join(""), 10),
        "date": `${date[0]}/${date[1]}/${date[2]} ${date[3]}h${date[4]}`
    };
};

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
};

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
};

const getPokemonFromSeed = (pokedex, ratesPokemons, seed) => {
    const [{region}] = pokedex;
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

    return cachePokemon;
};

const generateEncounters = (pokedex, trainerCaught) => {
    if (pokedex.length === 0) {
        return []
    }

    const {maxDisplayPokemon} = getConfig();
    const ratesPokemons = getSumRatesPokemons(pokedex);

    const selectedPokemon = [];

    const today = new Date();

    for (let i = 0; i < maxDisplayPokemon; i++) {
        const {seed} = getSeed(today, i);
        const uuid = seed.toString();

        const pokemon = getPokemonFromSeed(pokedex, ratesPokemons, seed);

        if (!Object.keys(trainerCaught).includes(uuid)) {
            selectedPokemon.push({
                uuid,
                ...pokemon,
                "status": getStatus(trainerCaught, pokemon)
            })
        }
    }

    return selectedPokemon;
};

const getNextLegendariesEncounters = (pokedex, limit) => {
    const ratesPokemons = getSumRatesPokemons(pokedex);
    const today = new Date();
    const pokemons = [];
    let i = 0;
    do {
        const {seed, date} = getSeed(today, -i);
        const pokemon = getPokemonFromSeed(pokedex, ratesPokemons, seed);
        i += 1;

        if (pokemon.rate <= 1) {
            pokemons.push({
                date,
                ...pokemon,
                "status": "view"
            })
        }
    } while (pokemons.length < limit);

    return pokemons;
}

export {getTrainerPokedex, generateEncounters, getNextLegendariesEncounters};
