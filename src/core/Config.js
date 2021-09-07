const getConfig = () => {
    const devConfig = {
        maxCaughtTries: 1,
        caughtRate: 100,
        escapeRate: 0,
        maxDisplayPokemon: 10,
        regionUnlockerRate: 0,
        fastCaught: false,
    };

    const config = {
        maxCaughtTries: 3,
        caughtRate: 60,
        escapeRate: 70,
        maxDisplayPokemon: 10,
        regionUnlockerRate: 90,
        ...(process.env.NODE_ENV === "production" ? {} : devConfig)
    }

    return config;
}

export {getConfig};
