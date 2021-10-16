const getConfig = () => {
    const devConfig = {
        maxCaughtTries: 3,
        caughtRate: 0,
        escapeRate: 0,
        evolveCaughtRate: 5,
        maxDisplayPokemon: 10,
        fastCaught: false,
        ultimatesRate: 90,
    };

    const config = {
        maxCaughtTries: 3,
        caughtRate: 60,
        escapeRate: 70,
        evolveCaughtRate: 5,
        maxDisplayPokemon: 10,
        regionUnlockerRate: 90,
        radarUnlockerRate: 80,
        radarMaxDisplay: 10,
        ultimateEvolutions: {
            Kalos: ["-mega", "-primal"],
            Galar: ["-gmax"],
        },
        pokeballs: [
            "pokeball",
            "superball",
            "ultra-ball",
            "mega-ball"
        ],
        rareSkins: [25],
        ultimatesRate: 10,
        raresRates: 50,
        ...(process.env.NODE_ENV === "production" ? {} : devConfig)
    }

    return config;
}

export { getConfig };
