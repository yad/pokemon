import {regions} from "./pokedex/index.json";
import {getConfig} from ".";

const getRegions = () => regions;

const getTrainerRegions = (trainerPokedex) => {
    const {regionUnlockerRate} = getConfig();

    if (!trainerPokedex) {
        return regions[0];
    }

    const trainerRegions = [];
    regions.forEach(region => {
        if (trainerPokedex[region]) {
            const regionPokedex = require(`./pokedex/pokedex.${region}.json`);
            const pokemonsIdsForRegion = regionPokedex.map(({id}) => id);
            const catchCount = Object.values(trainerPokedex[region]).reduce((sum, pokemon) => sum + (pokemonsIdsForRegion.includes(pokemon.id) ? 1 : 0), 0);
            const ratio = Math.ceil(catchCount / pokemonsIdsForRegion.length * 100);
            if (ratio >= regionUnlockerRate) {
                trainerRegions.push(region);
            }
        }
    });

    trainerRegions.push(regions[trainerRegions.length]);

    return trainerRegions;
}

export {getRegions, getTrainerRegions};