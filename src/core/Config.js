const getConfig = () => {
    const devConfig = {
        maxCaughtTries: 3,
        caughtRate: 100,
        escapeRate: 70,
        evolveCaughtRate: 5,
        maxDisplayPokemon: 100,
        regionUnlockerRate: 10,
        radarUnlockerRate: 50,
        fastCaught: true,
    };

    const config = {
        maxCaughtTries: 3,
        caughtRate: 60,
        escapeRate: 70,
        evolveCaughtRate: 5,
        maxDisplayPokemon: 10,
        regionUnlockerRate: 90,
        radarUnlockerRate: 50,
        ultimateEvolutions: {
            Kalos: ["-mega", "-primal"],
            Galar: ["-gmax"],
        },
        rareSkins: [25],
        ultimatesRate: 10,
        raresRates: 50,
        ...(process.env.NODE_ENV === "production" ? {} : devConfig)
    }

    return config;
}

export {getConfig};
