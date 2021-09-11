import {regions} from "./pokedex/index.json";
import {getConfig} from ".";

const getRegions = () => regions;

const getNextRegion = (region) => regions[regions.indexOf(region) + 1];

const isRegionCompleted = (trainerPokedex, region) => {
    const {regionUnlockerRate} = getConfig();

    if (trainerPokedex[region]) {
        const regionPokedex = require(`./pokedex/pokedex.${region}.json`);
        const pokemonsIdsForRegion = regionPokedex.map(({id}) => id);
        const caughtCount = Object.values(trainerPokedex[region]).reduce((sum, pokemon) => sum + (pokemonsIdsForRegion.includes(pokemon.id) ? 1 : 0), 0);
        const ratio = Math.ceil(caughtCount / pokemonsIdsForRegion.length * 100);
        const oldRatio = Math.ceil((caughtCount - 1) / pokemonsIdsForRegion.length * 100);
        const result = ratio >= regionUnlockerRate;
        return {
            region,
            nextRegion: getNextRegion(region),
            result,
            caughtCount,
            isEvent: !(oldRatio >= regionUnlockerRate) && result
        };
    }

    return {
        region,
        result: false,
        nextRegion: getNextRegion(region),
        caughtCount: 0
    };
};

const getTrainerRegions = (trainerPokedex) => {
    const trainerRegions = new Set();
    trainerRegions.add(regions[0]);

    regions.forEach((region) => {
        const {result, nextRegion} = isRegionCompleted(trainerPokedex, region);
        if (result) {
            if (nextRegion) {
                trainerRegions.add(nextRegion);
            }
        }
    });

    return Array.from(trainerRegions);
};

export {getRegions, isRegionCompleted, getTrainerRegions};