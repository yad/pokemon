import { migrateImageIdentifiers } from "./Images.mjs";

const SAVE_NAME = "pkmn-save";
const BACKUP_NAME = "pkmn-save-before-webp";
const CORRUPTED_BACKUP_NAME = "pkmn-save-corrupted";

const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);

const preserveBackup = (storage, data) => {
    try {
        if (storage.getItem(BACKUP_NAME) === null) {
            storage.setItem(BACKUP_NAME, data);
        }
    } catch (error) {
        console.warn('Unable to preserve save backup:', error);
    }
};

const preserveCorruptedBackup = (storage, data) => {
    try {
        storage.setItem(CORRUPTED_BACKUP_NAME, data);
    } catch (error) {
        console.warn('Unable to preserve corrupted save:', error);
    }
};

const loadSaves = storage => {
    let data;
    try {
        data = storage.getItem(SAVE_NAME);
    } catch (error) {
        console.warn('Unable to read save:', error);
        return {};
    }

    if (!data) {
        return {};
    }

    try {
        const saves = JSON.parse(data);
        if (!isObject(saves)) {
            throw new Error('La sauvegarde doit être un objet.');
        }

        const migrated = migrateImageIdentifiers(saves);
        const serialized = JSON.stringify(migrated);
        if (serialized !== JSON.stringify(saves)) {
            preserveBackup(storage, data);
            try {
                storage.setItem(SAVE_NAME, serialized);
            } catch (error) {
                console.warn('Unable to migrate save:', error);
            }
        }
        return migrated;
    } catch (error) {
        // Ne jamais écraser la donnée illisible : la conserver pour une restauration manuelle.
        preserveBackup(storage, data);
        preserveCorruptedBackup(storage, data);
        console.warn('Unable to parse save; starting with empty saves:', error);
        return {};
    }
};

export { SAVE_NAME, BACKUP_NAME, CORRUPTED_BACKUP_NAME, loadSaves };
