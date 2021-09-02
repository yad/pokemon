const getConfig = () => {
    const devConfig = {
        maxCatchTries: 1,
        catchRate: 100,
        escapeRate: 0,
        maxDisplayPokemon: 10,
        regionUnlockerRate: 0,
    };

    const config = {
        maxCatchTries: 3,
        catchRate: 60,
        escapeRate: 70,
        maxDisplayPokemon: 10,
        regionUnlockerRate: 90,
        ...(process.env.NODE_ENV === "production" ? {} : devConfig)
    }

    return config;
}

export {getConfig};
