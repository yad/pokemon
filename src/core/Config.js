const getConfig = () => {
    const devConfig = {
        maxCaughtTries: 3,
        escapeRate: 0,
        maxDisplayPokemon: 10,
        fastCaught: false,
        infiniteBalls: true,
        xpBoost: 1,
        regionUnlockerRate: 2,
    };

    const config = {
        maxCaughtTries: 3,
        infiniteBalls: false,
        xpBoost: 1,
        escapeRate: 70,
        maxDisplayPokemon: 10,
        regionUnlockerRate: 90,
        safariUnlockerRate: 90,
        regionUltimateEvolutionsUnlockerLevel: 80,
        radarUnlockerRate: 80,
        radarMaxDisplay: 10,
        maxGameLevel: 100,
        ultimateEvolutions: {
            Kalos: ["-mega", "-primal"],
            Galar: ["-gmax"],
            Paldea: ["-terastal"],
        },
        pokeballs: {
            "pokeball": {
                rate: 0,
                name: "Poké Ball",
                timer: 60 * 1000,
                defaultAmount: 20
            },
            "superball": {
                rate: 15,
                name: "Super Ball",
                timer: 60 * 60 * 1000,
                defaultAmount: 10
            },
            "ultra-ball": {
                rate: 30,
                name: "Hyper Ball",
                timer: 24 * 60 * 60 * 1000,
                defaultAmount: 3
            },
            "mega-ball": {
                rate: 100,
                name: "Master Ball",
                timer: 7 * 24 * 60 * 60 * 1000,
                defaultAmount: 0
            }
        },
        "golden-ball": {
            rate: 100
        },
        rareSkins: [25],
        baseUltimatesRate: 10,
        raresRates: 50,
        ...(import.meta.env.PROD ? {} : devConfig)
    }

    return config;
}

export { getConfig };
