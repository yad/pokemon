import pokedexIndex from "./pokedex/index.json";
const { regions } = pokedexIndex;
import {getConfig, getTrainerPokedex} from ".";
import { getPokedex } from "./Pokedex";
import { getSafariProgress, SAFARI_REGION } from "./Safari.js";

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
    if (!previousRegion) {
        return region === regions[0];
    }
    return isRegionUnlocked(trainerStatsPokedex, previousRegion) &&
        isRegionProgressExceeded(trainerStatsPokedex, previousRegion, regionUnlockerRate).result;
}
const isNextRegionUnlocked = (trainerStatsPokedex, region) => {
    const {regionUnlockerRate} = getConfig();
    return isRegionProgressExceeded(trainerStatsPokedex, region, regionUnlockerRate);
};

const getTrainerRegions = (trainerStatsPokedex, trainerVariants = []) => {
    const {safariUnlockerRate} = getConfig();
    const trainerRegions = new Set(regions.filter(region => isRegionUnlocked(trainerStatsPokedex, region)));

    const safariProgress = getSafariProgress(regionalPokedexes, trainerVariants, safariUnlockerRate);
    if (safariProgress.unlocked) {
        trainerRegions.add(SAFARI_REGION);
    }

    return Array.from(trainerRegions);
};

export {getRegions, isRegionCompleted, isRegionRadarUnlocked, isRegionUnlocked, isNextRegionUnlocked, getTrainerRegions};