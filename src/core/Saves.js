import {totalPokemon} from "./pokedex/index.json";

const SAVE_NAME = "pkmn-save";

const loadFromStorage = () => {
    const data = localStorage.getItem(SAVE_NAME);
    if (!data) {
        return {}
    }

    return JSON.parse(data);
}

const getSave = (profile) => {
    const allSaves = loadFromStorage();
    return allSaves[profile] || {"caught": {}, "settings": {}, "pokedex": {}, "variants": []};
};

const saveTrainerData = (profile, key, value) => {
    const allSaves = loadFromStorage();
    allSaves[profile] = {
        ...allSaves[profile],
        [key]: value
    };
    const data = JSON.stringify(allSaves);
    localStorage.setItem(SAVE_NAME, data);
};

const saveTrainerCaught = (profile, trainerCaught) => saveTrainerData(profile, "caught", trainerCaught);
const saveTrainerPokedex = (profile, trainerPokedex) => saveTrainerData(profile, "pokedex", trainerPokedex);
const saveTrainerSettings = (profile, trainerSettings) => saveTrainerData(profile, "settings", trainerSettings);
const saveTrainerVariants = (profile, trainerVariants) => saveTrainerData(profile, "variants", trainerVariants);

const allProfiles = [
    "chase",
    "elaine",
    "trace",

    "luth",
    "christy",
    "silvere",

    "brice",
    "flora",

    "louka",
    "aurore",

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
    const save = loadFromStorage();
    const savedProfiles = Object.entries(save).map(([name, {caught = {}}]) => {
        const uniquePokemon = new Set();
        Object.values(caught).forEach(region => {
            Object.values(region).forEach(pokemon => {
                if (pokemon.id) {
                    uniquePokemon.add(pokemon.id);
                }
            });
        });

        return {
            name,
            progress: `${(uniquePokemon.size / totalPokemon * 100).toFixed(2)}%`,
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

const resetSave = (profile) => {
    const allSaves = loadFromStorage();
    delete allSaves[profile];
    const data = JSON.stringify(allSaves);
    localStorage.setItem(SAVE_NAME, data);
};

export {getProfiles, getSave, saveTrainerCaught, saveTrainerPokedex, saveTrainerSettings, saveTrainerVariants, resetSave};