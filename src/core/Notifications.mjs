export const NOTIFICATION_STORAGE_KEY = 'pkmn-notifications';

export const DEFAULT_NOTIFICATION_SETTINGS = Object.freeze({
    enabled: false,
    profiles: [],
    frequency: 'daily',
});

export const normalizeNotificationSettings = value => {
    const input = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    const profiles = Array.isArray(input.profiles)
        ? [...new Set(input.profiles.filter(profile => typeof profile === 'string' && profile.trim()).map(profile => profile.trim()))]
        : [];
    return {
        enabled: input.enabled === true,
        profiles,
        frequency: input.frequency === 'weekly' ? 'weekly' : 'daily',
    };
};

export const loadNotificationSettings = (storage = globalThis.localStorage) => {
    try {
        const raw = storage?.getItem(NOTIFICATION_STORAGE_KEY);
        return raw ? normalizeNotificationSettings(JSON.parse(raw)) : { ...DEFAULT_NOTIFICATION_SETTINGS };
    } catch {
        return { ...DEFAULT_NOTIFICATION_SETTINGS };
    }
};

export const saveNotificationSettings = (settings, storage = globalThis.localStorage) => {
    try {
        storage?.setItem(NOTIFICATION_STORAGE_KEY, JSON.stringify(normalizeNotificationSettings(settings)));
        return Boolean(storage);
    } catch {
        return false;
    }
};

export const getNotificationInterval = frequency => (
    frequency === 'weekly' ? 7 * 24 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000
);

export const getSelectedNotificationProfiles = (settings, allSaves = {}) => {
    const normalized = normalizeNotificationSettings(settings);
    if (!normalized.enabled) {
        return [];
    }
    return normalized.profiles.filter(profile => (
        allSaves?.[profile] && typeof allSaves[profile] === 'object' && !Array.isArray(allSaves[profile])
    ));
};

export const getEncounterNotificationPath = ({ trainer, region, uuid, name }) => (
    `/${encodeURIComponent(trainer)}/${encodeURIComponent(region)}/encounters?${new URLSearchParams({ encounter: uuid, name })}`
);
