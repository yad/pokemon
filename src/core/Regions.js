import {regions} from "./pokedex/index.json";
import {getConfig, getTrainerPokedex} from ".";

const getRegions = () => regions;

const getNextRegion = (region) => regions[regions.indexOf(region) + 1];

const isRegionProgressCompleted = (trainerAllCaught, region, rate) => {
    if (trainerAllCaught[region]) {
        const regionPokedex = require(`./pokedex/pokedex.${region}.json`);
        const {caughtNumber, maxCaught, caughtPercent} = getTrainerPokedex(regionPokedex, trainerAllCaught);

        if (rate === 100) {
            const result = caughtNumber === maxCaught;
            return {
                region,
                result,
                nextRegion: getNextRegion(region),
                caughtNumber,
                isEvent: true
            };
        }

        const result = caughtPercent >= rate;
        const oldRatio = Math.floor((caughtNumber - 1) / maxCaught * 100);

        return {
            region,
            result,
            nextRegion: getNextRegion(region),
            caughtNumber,
            isEvent: !(oldRatio >= rate) && result
        };
    }

    return {
        region,
        result: false,
        nextRegion: getNextRegion(region),
        caughtNumber: 0
    };
};

const isRegionCompleted = (trainerAllCaught, region) => isRegionProgressCompleted(trainerAllCaught, region, 100);
const isNextRegionUnlocked = (trainerAllCaught, region) => {
    const {regionUnlockerRate} = getConfig();
    return isRegionProgressCompleted(trainerAllCaught, region, regionUnlockerRate);
};

const getTrainerRegions = (trainerAllCaught) => {
    const {regionUnlockerRate} = getConfig();
    const trainerRegions = new Set();
    trainerRegions.add(regions[0]);

    regions.forEach((region) => {
        const {result, nextRegion} = isNextRegionUnlocked(trainerAllCaught, region, regionUnlockerRate);
        if (result) {
            if (nextRegion) {
                trainerRegions.add(nextRegion);
            }
        }
    });

    return Array.from(trainerRegions);
};

export {getRegions, isRegionCompleted, isNextRegionUnlocked, getTrainerRegions};