import dataPokedex from "./pokedex.json"
import {getConfig} from ".";

const getRegions = () => Object.keys(dataPokedex.reduce((acc, curr) => {
    acc[curr.region] = curr;
    return acc;
}, {}));

const getTrainerRegions = (trainerPokedex) => {
    const {regionUnlockerRate} = getConfig();

    const regions = getRegions();
    if (!trainerPokedex) {
        return regions[0];
    }

    const trainerRegions = [];
    regions.forEach(region => {
        if (trainerPokedex[region]) {
            const pokemonsIdsForRegion = dataPokedex.filter(pokemon => pokemon.region === region).map(({id}) => id);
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