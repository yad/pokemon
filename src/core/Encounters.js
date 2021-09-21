import { getConfig, getSumRatesPokemons, getChainEvolution } from ".";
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

const getStatus = (trainerAllCaught, pokemon) => {
    const isCaught = Boolean(Object.values(trainerAllCaught).
        find((region) => Object.values(region).some(({id}) => id === pokemon.id)));
    if (isCaught) {
        return "caught";
    }

    const isView = Boolean(Object.values(trainerAllCaught).find((region) => Object.values(region).
        some(({escaped, retry}) => (escaped === pokemon.id || retry === pokemon.id))));
    if (isView) {
        return "view";
    }

    return "unk";
};

const shouldEvolve = (trainerAllCaught, pokemon, regions, currentRegion) => {
    const {evolveCaughtRate} = getConfig();
    let count = 0;

    Object.values(trainerAllCaught).forEach((region) => {
        count += Object.values(region).reduce((sum, { id }) => (sum + (pokemon.id === id ? 1 : 0)), 0);
    });

    const chainEvolution = getChainEvolution(pokemon.chain, regions, currentRegion);
    const nextFormId = pokemon.form + 1;
    const possiblesPokemon = chainEvolution.filter(({ form, region }) => form === nextFormId && region === currentRegion);
    const evolvePokemon = possiblesPokemon[Math.floor(Math.random() * possiblesPokemon.length)];

    return {
        "result": evolveCaughtRate <= count,
        count,
        evolveCaughtRate,
        pokemon,
        "evolvePokemon": evolvePokemon ? {
            ...evolvePokemon,
            "uuid": `${pokemon.uuid}.${nextFormId}`,
            "status": getStatus(trainerAllCaught, pokemon),
        } : null
    };
};

const getTrainerPokedex = (pokedex, trainerAllCaught) => {
    if (pokedex.length === 0) {
        return {
            "trainerPokedex": [],
            "caughtNumber": "",
            "maxCaught": "",
            "caughtPercent": ""
        }
    }

    const trainerPokedex = pokedex.map(pokemon => ({
        ...pokemon,
        "status": getStatus(trainerAllCaught, pokemon)
    }));

    const caughtNumber = trainerPokedex.filter(pokemon => pokemon.status === "caught").length;
    const maxCaught = trainerPokedex.length;
    const caughtPercent = Math.floor(caughtNumber / maxCaught * 100);

    return {
        trainerPokedex,
        caughtNumber,
        maxCaught,
        caughtPercent
    };
};

const getLastUuid = () => getSeed(new Date(), 0).seed.toString();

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

const generateEncounters = (pokedex, trainerAllCaught, regions, currentRegion) => {
    if (pokedex.length === 0) {
        return []
    }

    const trainerRegionCaught = trainerAllCaught[currentRegion] || {};

    const {maxDisplayPokemon} = getConfig();
    const ratesPokemons = getSumRatesPokemons(pokedex);

    const selectedPokemon = [];

    const today = new Date();

    for (let i = 0; i < maxDisplayPokemon; i++) {
        const {seed} = getSeed(today, i);
        const uuid = seed.toString();

        const pokemon = getPokemonFromSeed(pokedex, ratesPokemons, seed);

        if (!trainerRegionCaught[uuid] || trainerRegionCaught[uuid].retry) {
            selectedPokemon.push({
                uuid,
                ...pokemon,
                "status": getStatus(trainerAllCaught, pokemon),
                "evolveInfo": shouldEvolve(trainerAllCaught, pokemon, regions, currentRegion)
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

        if (pokemon.rate <= 2) {
            pokemons.push({
                date,
                ...pokemon,
                "status": "view"
            })
        }
    } while (pokemons.length < limit);

    return pokemons;
};

const getPokedexRarity = (pokedex) => {
    const ratesPokemons = getSumRatesPokemons(pokedex);
    return pokedex.map(pokemon => {
        const rarity = ratesPokemons.pokemons.find(({id}) => id === pokemon.id);
        return {
            ...pokemon,
            "status": "view",
            "rarity": (rarity.max - rarity.min) / ratesPokemons.sum * 100
        }
    }).sort((a, b) => b.rarity - a.rarity);
};

const hasAllPokemonType = (pokedex, trainerAllCaught, type) => {
    const availableTypePokemon = pokedex.filter(pokemon => pokemon.type1 === type || pokemon.type2 === type);

    let count = 0;

    for (let i = 0; i < availableTypePokemon.length; i++) {
        const pokemon = availableTypePokemon[i];
        const isCaught = Boolean(Object.values(trainerAllCaught).
            find((region) => Object.values(region).some(({id}) => id === pokemon.id)));
        if (isCaught) {
            count += 1;
        }
    }

    return {
        "result": count === availableTypePokemon.length,
        type
    };
};

const getAllTrainerUuidForId = (trainerAllCaught, pokemonId) => Object.values(trainerAllCaught).
    flatMap(region => Object.entries(region).
        filter(([, pokemon]) => pokemon.id === pokemonId).
        map(([uuid]) => uuid));

export {getLastUuid, getTrainerPokedex, generateEncounters, getNextLegendariesEncounters, getPokedexRarity, hasAllPokemonType, shouldEvolve, getAllTrainerUuidForId};
