import pokedexIndex from './pokedex/index.json';
import { getPokedex } from './Pokedex';
import { getConfig } from './Config';
import { getSafariProgress, SAFARI_REGION } from './Safari';

const getRegionProgress = (region, stats) => {
    const pokedex = getPokedex(region);
    const caughtNumber = pokedex.filter(pokemon => stats?.[pokemon.id]?.status === 'caught').length;
    const maxCaught = pokedex.length;
    return {
        region,
        caughtNumber,
        maxCaught,
        caughtPercent: maxCaught ? Math.floor(caughtNumber / maxCaught * 100) : 0,
    };
};

export const getRegionMapEntries = ({
    unlockedRegions = [],
    trainerStatsPokedex = {},
    trainerVariants = [],
}) => {
    const config = getConfig();
    const stats = trainerStatsPokedex || {};
    const { regions } = pokedexIndex;
    const progressByRegion = new Map(regions.map(region => [region, getRegionProgress(region, stats)]));
    const safariProgress = getSafariProgress(
        regions.map(getPokedex),
        trainerVariants,
        config.safariUnlockerRate,
    );

    let previousRegionUnlocked = true;
    const entries = regions.map((region, index) => {
        const progress = progressByRegion.get(region);
        const previousRegion = index > 0 ? regions[index - 1] : null;
        const previousProgress = previousRegion ? progressByRegion.get(previousRegion) : null;
        const requiredRate = config.regionUnlockerRate;
        const unlocked = index === 0
            ? true
            : previousRegionUnlocked && previousProgress.caughtPercent >= requiredRate;
        previousRegionUnlocked = unlocked;
        let lockReason = null;
        if (!unlocked && previousRegion) {
            lockReason = `Atteins ${requiredRate} % de captures dans ${previousRegion} (${previousProgress.caughtPercent} % actuellement) pour débloquer ${region}.`;
        }
        return {
            ...progress,
            unlocked,
            previousRegion,
            requiredRate,
            currentRate: previousProgress?.caughtPercent || 0,
            lockReason,
        };
    });

    let safariLockReason = null;
    if (!safariProgress.unlocked) {
        safariLockReason = `Atteins ${config.safariUnlockerRate} % de variantes dans chaque région pour débloquer le Parc Safari.`;
    }
    entries.push({
        region: SAFARI_REGION,
        unlocked: unlockedRegions.includes(SAFARI_REGION) || safariProgress.unlocked,
        caughtNumber: safariProgress.caughtForms,
        maxCaught: safariProgress.maxForms,
        caughtPercent: safariProgress.caughtPercent,
        requiredRate: config.safariUnlockerRate,
        lockReason: safariLockReason,
        safariRegionProgress: safariProgress.regionProgress,
    });

    return entries;
};

export { getRegionProgress };
