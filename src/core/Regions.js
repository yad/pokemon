import {regions} from "./pokedex/index.json";
import {getConfig} from ".";

const getRegions = () => regions;

const getTrainerRegions = (trainerPokedex) => {
    const {regionUnlockerRate} = getConfig();

    const trainerRegions = new Set();
    trainerRegions.add(regions[0]);

    regions.forEach((region, index) => {
        if (trainerPokedex[region]) {
            const regionPokedex = require(`./pokedex/pokedex.${region}.json`);
            const pokemonsIdsForRegion = regionPokedex.map(({id}) => id);
            const caughtCount = Object.values(trainerPokedex[region]).reduce((sum, pokemon) => sum + (pokemonsIdsForRegion.includes(pokemon.id) ? 1 : 0), 0);
            const ratio = Math.ceil(caughtCount / pokemonsIdsForRegion.length * 100);
            if (ratio >= regionUnlockerRate) {
                const nextRegion = regions[index + 1];
                if (nextRegion) {
                    trainerRegions.add(nextRegion);
                }
            }
        }
    });

    return Array.from(trainerRegions);
}

export {getRegions, getTrainerRegions};