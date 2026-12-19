import {migrateImageIdentifiers} from "./Images.mjs";

const SAVE_NAME = "pkmn-save";
const BACKUP_NAME = "pkmn-save-before-webp";

const loadSaves = storage => {
    const data = storage.getItem(SAVE_NAME);
    if (!data) {
        return {};
    }
    const saves = JSON.parse(data);
    const migrated = migrateImageIdentifiers(saves);
    const serialized = JSON.stringify(migrated);
    if (serialized !== JSON.stringify(saves)) {
        if (storage.getItem(BACKUP_NAME) === null) {
            storage.setItem(BACKUP_NAME, data);
        }
        storage.setItem(SAVE_NAME, serialized);
    }
    return migrated;
};

export {SAVE_NAME, loadSaves};
