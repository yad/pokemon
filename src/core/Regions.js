import {regions} from "./pokedex/index.json";
import {getConfig} from ".";

const getRegions = () => regions;

const getTrainerRegions = (trainerPokedex) => {
    const {regionUnlockerRate} = getConfig();

    const trainerRegions = new Set();
    regions.forEach(region => {
        if (trainerPokedex[region]) {
            const regionPokedex = require(`./pokedex/pokedex.${region}.json`);
            const pokemonsIdsForRegion = regionPokedex.map(({id}) => id);
            const catchCount = Object.values(trainerPokedex[region]).reduce((sum, pokemon) => sum + (pokemonsIdsForRegion.includes(pokemon.id) ? 1 : 0), 0);
            const ratio = Math.ceil(catchCount / pokemonsIdsForRegion.length * 100);
            if (ratio >= regionUnlockerRate) {
                trainerRegions.add(region);
            }
        }
    });

    const lastRegion = regions[trainerRegions.length];
    if (lastRegion) {
        trainerRegions.add(lastRegion);
    }

    if (trainerRegions.size === 0) {
        trainerRegions.add(regions[0]);
    }

    console.log(Array.from(trainerRegions));

    return Array.from(trainerRegions);
}

export {getRegions, getTrainerRegions};