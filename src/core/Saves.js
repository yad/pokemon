import pokedexIndex from "./pokedex/index.json";
const { totalPokemon, totalSkins } = pokedexIndex;

const SAVE_NAME = "pkmn-save";

const loadFromStorage = () => {
    const data = localStorage.getItem(SAVE_NAME);
    if (!data) {
        return {}
    }

    return JSON.parse(data);
}

const getSave = (profile, allSaves = loadFromStorage()) => allSaves[profile] || {"caught": {}, "settings": {}, "pokedex": {}, "variants": []};

const saveTrainerData = (profile, key, value, allSaves = loadFromStorage()) => {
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

    "florian",
    "juliana",

    "paxton",
    "harmony",
]

const getProfiles = (allSaves = loadFromStorage()) => {
    const savedProfiles = Object.entries(allSaves).map(([name, {pokedex = {}, variants = []}]) => {
        const caughtCount = Object.values(pokedex).filter(({status}) => status === "caught");

        return {
            name,
            progress: `${((caughtCount.length + variants.length) / (totalPokemon + totalSkins) * 100).toFixed(2)}%`,
            count: caughtCount.length + variants.length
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

const resetSave = (profile, allSaves = loadFromStorage()) => {
    delete allSaves[profile];
    const data = JSON.stringify(allSaves);
    localStorage.setItem(SAVE_NAME, data);
};

const getLastSaveProfile = (allSaves = loadFromStorage()) => {
    const trainers = Object.entries(allSaves).
      map(([name, { settings = {} }]) => ({ name, "lastSave": settings.lastSave })).
      filter(({ lastSave }) => lastSave).
      sort((a, b) => b.lastSave - a.lastSave);

    return (trainers[0] && trainers[0].name) || "";
}

export {getProfiles, getSave, saveTrainerCaught, saveTrainerPokedex, saveTrainerSettings, saveTrainerVariants, getLastSaveProfile, resetSave};