const getRegionProgress = (settings, region) => settings?.leagueProgress?.[region] || {};

export const getLeagueProgress = (settings, region, teamKey = 'default') => {
    const currentSettings = settings || {};
    const entry = getRegionProgress(currentSettings, region)?.[teamKey] || {};
    const results = entry.results && typeof entry.results === 'object' ? entry.results : {};
    const unlockedIndex = Number.isInteger(Number(entry.unlockedIndex)) ? Math.max(0, Number(entry.unlockedIndex)) : 0;
    return { unlockedIndex, results };
};

export const isLeagueOpponentUnlocked = (progress, index, opponentCount) => (
    index >= 0 && index < opponentCount && index <= progress.unlockedIndex
);

export const recordLeagueResult = (
    settings,
    { region, teamKey = 'default', index, won, draw = false, opponentCount },
) => {
    const currentSettings = settings || {};
    if (!region || !Number.isInteger(index) || index < 0) {
        return currentSettings;
    }
    const current = getLeagueProgress(currentSettings, region, teamKey);
    if (index > current.unlockedIndex) {
        return currentSettings;
    }

    let result = 'loss';
    if (won) {
        result = 'win';
    } else if (draw) {
        result = 'draw';
    }
    const results = {
        ...current.results,
        [index]: result,
    };
    const nextUnlockedIndex = won ? Math.max(current.unlockedIndex, index + 1) : current.unlockedIndex;
    const unlockedIndex = Number.isInteger(opponentCount)
        ? Math.min(opponentCount, nextUnlockedIndex)
        : nextUnlockedIndex;
    const regionProgress = getRegionProgress(currentSettings, region);
    return {
        ...currentSettings,
        leagueProgress: {
            ...(currentSettings.leagueProgress || {}),
            [region]: {
                ...regionProgress,
                [teamKey]: { unlockedIndex, results },
            },
        },
    };
};
