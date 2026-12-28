import pokedexIndex from "./pokedex/index.json";
import {migrateImageIdentifiers} from "./Images.mjs";
import {SAVE_NAME, loadSaves} from "./SaveMigration.mjs";
const { totalPokemon, totalSkins } = pokedexIndex;

const loadFromStorage = () => loadSaves(localStorage);
const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);
const emptySave = () => ({ caught: {}, settings: {}, pokedex: {}, variants: [] });

const getSave = (profile, allSaves = loadFromStorage()) => {
    const saves = isObject(allSaves) ? allSaves : {};
    return migrateImageIdentifiers(isObject(saves[profile]) ? saves[profile] : emptySave());
};

const writeSaves = allSaves => {
    try {
        const data = JSON.stringify(migrateImageIdentifiers(allSaves));
        localStorage.setItem(SAVE_NAME, data);
        return true;
    } catch (error) {
        console.warn('Unable to write save:', error);
        return false;
    }
};

const saveTrainerProfile = (profile, values, allSaves = loadFromStorage()) => {
    const saves = isObject(allSaves) ? allSaves : {};
    const current = isObject(saves[profile]) ? saves[profile] : {};
    return writeSaves({
        ...saves,
        [profile]: { ...current, ...values },
    });
};

const saveTrainerData = (profile, key, value, allSaves = loadFromStorage()) => (
    saveTrainerProfile(profile, { [key]: value }, allSaves)
);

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
    const saves = isObject(allSaves) ? allSaves : {};
    const savedProfiles = Object.entries(saves).map(([name, profile]) => {
        const pokedex = isObject(profile?.pokedex) ? profile.pokedex : {};
        const variants = Array.isArray(profile?.variants) ? profile.variants : [];
        const caughtCount = Object.values(pokedex).filter(entry => entry?.status === "caught");

        return {
            name,
            progress: `${((caughtCount.length + variants.length) / (totalPokemon + totalSkins) * 100).toFixed(2)}%`,
            count: caughtCount.length + variants.length
        };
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
    const saves = { ...(isObject(allSaves) ? allSaves : {}) };
    delete saves[profile];
    return writeSaves(saves);
};

const getSavedProfiles = (allSaves = loadFromStorage()) => (
    Object.keys(isObject(allSaves) ? allSaves : {})
);

const hasSaveProfile = (profile, allSaves = loadFromStorage()) => (
    Boolean(profile) && isObject(allSaves) && isObject(allSaves[profile])
);

const getLastSaveProfile = (allSaves = loadFromStorage()) => {
    const saves = isObject(allSaves) ? allSaves : {};
    const trainers = Object.entries(saves).
      map(([name, profile]) => ({ name, "lastSave": profile?.settings?.lastSave })).
      filter(({ lastSave }) => lastSave).
      sort((a, b) => b.lastSave - a.lastSave);

    return (trainers[0] && trainers[0].name) || "";
}

export {getProfiles, getSave, getSavedProfiles, hasSaveProfile, saveTrainerProfile, saveTrainerCaught, saveTrainerPokedex, saveTrainerSettings, saveTrainerVariants, getLastSaveProfile, resetSave};