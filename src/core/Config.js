const getConfig = () => {
    const devConfig = {
        maxCaughtTries: 3,
        caughtRate: 100,
        escapeRate: 70,
        evolveCaughtRate: 5,
        maxDisplayPokemon: 10,
        regionUnlockerRate: 90,
        radarUnlockerRate: 80,
        fastCaught: true,
    };

    const config = {
        maxCaughtTries: 3,
        caughtRate: 60,
        escapeRate: 70,
        evolveCaughtRate: 5,
        maxDisplayPokemon: 10,
        regionUnlockerRate: 90,
        radarUnlockerRate: 80,
        ...(process.env.NODE_ENV === "production" ? {} : devConfig)
    }

    return config;
}

export {getConfig};
