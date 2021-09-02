import dataPokedex from "./pokedex.json"

const key = "pkmn-save";

const loadFromStorage = () => {
    const data = localStorage.getItem(key);
    if (!data) {
        return {}
    }

    return JSON.parse(data);
}

const getSave = (profile) => {
    const allSaves = loadFromStorage();
    return allSaves[profile] || {"caught": {}};
};

const saveTrainerCaught = (profile, trainerCaught) => {
    const allSaves = loadFromStorage();
    allSaves[profile] = {
        ...allSaves[profile],
        "caught": trainerCaught
    };
    const data = JSON.stringify(allSaves);
    localStorage.setItem(key, data);
};

const allProfiles = [
    "chase",
    "elaine",
    "trace",

    "luth",
    "christy",
    "silvere",

    "flora",
    "brice",

    "aurore",
    "louka",

    "ludwig",
    "ludvina",

    "melis",
    "echo",

    "kalem",
    "serena",

    "elio",
    "selene",

    "victor",
    "gloria",
]

const getProfiles = () => {
    const maxPokemon = dataPokedex.length;

    const save = loadFromStorage();
    const savedProfiles = Object.entries(save).map(([name, profile]) => {
        const uniquePokemon = new Set();
        Object.values(profile.caught).forEach(region => {
            Object.values(region).forEach(pokemon => {
                if (pokemon.id) {
                    uniquePokemon.add(pokemon.id);
                }
            });
        });

        return {
            name,
            progress: `${(uniquePokemon.size / maxPokemon * 100).toFixed(2)}%`,
            count: uniquePokemon.size
        }
    });

    const othersProfiles = allProfiles.filter(profile => !savedProfiles.map(({name}) => name).includes(profile)).map((name) => ({
        name,
        progress: "-",
        count: 0
    }));


    return [
        ...savedProfiles,
        ...othersProfiles
    ].sort((a, b) => b.count - a.count);
};

export {getProfiles, getSave, saveTrainerCaught};