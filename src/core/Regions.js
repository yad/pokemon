import pokedexIndex from "./pokedex/index.json";
const { regions } = pokedexIndex;
import {getConfig, getTrainerPokedex} from ".";
import { getPokedex } from "./Pokedex";
import { getSafariProgress, SAFARI_REGION } from "./Safari.mjs";

const getRegions = () => regions;
const regionalPokedexes = regions.map(getPokedex);

const getNextRegion = (region) => regions[regions.indexOf(region) + 1];
const getPreviousRegion = (region) => regions[regions.indexOf(region) - 1];

const isRegionProgressExceeded = (trainerStatsPokedex, region, rate) => {
    const regionPokedex = getPokedex(region);
    const {caughtNumber, maxCaught, caughtPercent} = getTrainerPokedex(regionPokedex, trainerStatsPokedex);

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
};

const isRegionCompleted = (trainerStatsPokedex, region) => isRegionProgressExceeded(trainerStatsPokedex, region, 100);
const isRegionRadarUnlocked = (trainerStatsPokedex, region) => {
    const {radarUnlockerRate} = getConfig();
    return isRegionProgressExceeded(trainerStatsPokedex, region, radarUnlockerRate);
};
const isRegionUnlocked = (trainerStatsPokedex, region) => {
    const {regionUnlockerRate} = getConfig();
    const previousRegion = getPreviousRegion(region);
    if (previousRegion) {
        return isRegionProgressExceeded(trainerStatsPokedex, previousRegion, regionUnlockerRate);
    }

    return true;
}
const isNextRegionUnlocked = (trainerStatsPokedex, region) => {
    const {regionUnlockerRate} = getConfig();
    return isRegionProgressExceeded(trainerStatsPokedex, region, regionUnlockerRate);
};

const getTrainerRegions = (trainerStatsPokedex, trainerVariants = []) => {
    const {regionUnlockerRate, safariUnlockerRate} = getConfig();
    const trainerRegions = new Set();
    trainerRegions.add(regions[0]);

    regions.forEach((region) => {
        const {result, nextRegion} = isNextRegionUnlocked(trainerStatsPokedex, region, regionUnlockerRate);
        if (result) {
            if (nextRegion) {
                trainerRegions.add(nextRegion);
            }
        }
    });

    const safariProgress = getSafariProgress(regionalPokedexes, trainerVariants, safariUnlockerRate);
    if (safariProgress.unlocked) {
        trainerRegions.add(SAFARI_REGION);
    }

    return Array.from(trainerRegions);
};

export {getRegions, isRegionCompleted, isRegionRadarUnlocked, isRegionUnlocked, isNextRegionUnlocked, getTrainerRegions};