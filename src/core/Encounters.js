import { getConfig, getSumRatesPokemons, getPokedex } from ".";
import seedrandom from 'seedrandom';

const getRandom = (seed) => seedrandom(seed)();

const cachePokemon = {};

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
    const {maxDisplayPokemon} = getConfig();
    const ratesPokemons = getSumRatesPokemons(pokemons);

    const selectedPokemon = [];

    const today = new Date();

    for (let i = 0; i < maxDisplayPokemon; i++) {
        const seed = getSeed(today, i);
        const uuid = seed.toString();

        let pokemon = cachePokemon[uuid];
        if (!pokemon) {
            const random = getRandom(seed);
            const rd = Math.floor(random * ratesPokemons.sum);

            let rate = null;
            for (let j = 0; j < ratesPokemons.pokemons.length; j++) {
                if (ratesPokemons.pokemons[j].max <= rd) {
                    break;
                }
                rate = ratesPokemons.pokemons[j];
            }

            pokemon = pokemons.find(pkmn => pkmn.id === rate.id);
            cachePokemon[uuid] = pokemon;
        }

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
