import pokedexIndex from './pokedex/index.json';
import { getPokedex } from './Pokedex';
import { getConfig } from './Config';
import { SAFARI_REGION } from './Safari';

const MAX_HISTORY_ENTRIES = 100;

const getStatus = (stats, id) => stats?.[id]?.status || 'unk';

const getRegionEntries = (region, stats) => getPokedex(region).map(pokemon => ({
    ...pokemon,
    status: getStatus(stats, pokemon.id),
}));

const getTypeProgress = entries => {
    const types = new Map();
    entries.forEach(pokemon => {
        new Set([pokemon.type1, pokemon.type2].filter(Boolean)).forEach(type => {
            const current = types.get(type) || { type, caughtNumber: 0, maxCaught: 0 };
            current.maxCaught += 1;
            if (pokemon.status === 'caught') {
                current.caughtNumber += 1;
            }
            types.set(type, current);
        });
    });
    return [...types.values()].map(entry => ({
        ...entry,
        caughtPercent: entry.maxCaught ? Math.floor(entry.caughtNumber / entry.maxCaught * 100) : 0,
    })).sort((a, b) => a.type.localeCompare(b.type));
};

const parseEncounterDate = uuid => {
    const [timestamp] = String(uuid || '').split('.');
    if (![11, 12].includes(timestamp.length) || !(/^\d+$/).test(timestamp)) {
        return null;
    }
    const value = timestamp.padStart(12, '0');
    const date = new Date(
        Number(value.substr(4, 4)),
        Number(value.substr(2, 2)) - 1,
        Number(value.substr(0, 2)),
        Number(value.substr(8, 2)),
        Number(value.substr(10, 2)),
    );
    return Number.isNaN(date.getTime()) ? null : date.getTime();
};

const findPokemon = (region, id) => {
    const regionalPokemon = getPokedex(region).find(pokemon => pokemon.id === id);
    if (regionalPokemon) {
        return regionalPokemon;
    }
    for (const candidateRegion of pokedexIndex.regions) {
        const pokemon = getPokedex(candidateRegion).find(entry => entry.id === id);
        if (pokemon) {
            return pokemon;
        }
    }
    return null;
};

export const getRecentCaptures = (settings = {}, trainerAllCaught = {}) => {
    const history = Array.isArray(settings.captureHistory) ? settings.captureHistory : [];
    const entries = new Map();

    history.forEach(entry => {
        if (!entry || !entry.id || !Number.isFinite(Number(entry.date))) {
            return;
        }
        const key = `${entry.region || 'unknown'}|${entry.uuid || 'unknown'}|${entry.date}|${entry.img || entry.id}`;
        entries.set(key, {
            ...entry,
            date: Number(entry.date),
            name: entry.name || findPokemon(entry.region, entry.id)?.name || `Pokémon #${entry.id}`,
        });
    });

    // Les anciennes sauvegardes ne contiennent pas d’historique explicite.
    // On utilise leurs rencontres encore conservées comme source de secours.
    Object.entries(trainerAllCaught || {}).forEach(([region, caught]) => {
        Object.entries(caught || {}).forEach(([uuid, entry]) => {
            if (!entry?.id || entry.escaped || entry.retry) {
                return;
            }
            const date = parseEncounterDate(uuid);
            if (!date) {
                return;
            }
            const hasHistory = history.some(item => (
                item?.region === region && item?.uuid === uuid && item?.id === entry.id
            ));
            if (hasHistory) {
                return;
            }
            const key = `${region}|${uuid}|${entry.img || entry.id}`;
            if (!entries.has(key)) {
                const pokemon = findPokemon(region, entry.id);
                entries.set(key, {
                    id: entry.id,
                    uuid,
                    region,
                    date,
                    name: pokemon?.name || `Pokémon #${entry.id}`,
                    img: entry.img || pokemon?.img,
                    modifier: entry.modifier || pokemon?.modifier,
                });
            }
        });
    });

    return [...entries.values()].sort((a, b) => b.date - a.date).slice(0, 10);
};

export const appendCaptureHistory = (settings, pokemon, region, now = Date.now()) => {
    const currentSettings = settings || {};
    if (!pokemon?.id || pokemon.escaped || pokemon.retry) {
        return currentSettings;
    }
    const previous = Array.isArray(currentSettings.captureHistory) ? currentSettings.captureHistory : [];
    const uuid = pokemon.uuid || `${region}-${pokemon.id}-${now}`;
    if (previous.some(entry => entry?.region === region && entry?.uuid === uuid && entry?.date === now)) {
        return currentSettings;
    }
    const entry = {
        id: pokemon.id,
        uuid,
        region,
        date: now,
        name: pokemon.name,
        img: pokemon.img,
        modifier: pokemon.modifier || pokemon.mod || null,
        level: pokemon.level ?? null,
    };
    return {
        ...currentSettings,
        captureHistory: [entry, ...previous].slice(0, MAX_HISTORY_ENTRIES),
    };
};

export const getNextRecharge = (settings, type, pokeball, now = Date.now()) => {
    const quantity = settings?.[type] ?? 0;
    const lastRefill = Number(settings?.[`lastReFill-${type}`]) || null;
    const timer = Number(pokeball?.timer) || 0;
    const nextAt = lastRefill && timer ? lastRefill + timer : null;
    let status;
    if (quantity >= 100) {
        status = 'full';
    } else if (!nextAt) {
        status = 'unknown';
    } else if (nextAt <= now) {
        status = 'ready';
    } else {
        status = 'waiting';
    }
    return {
        type,
        name: pokeball?.name || type,
        quantity,
        nextAt,
        status,
        timer,
    };
};

const getRareVariants = trainerVariants => {
    const config = getConfig();
    const caught = new Set(trainerVariants || []);
    const rareIds = new Set(config.rareSkins || []);
    const variants = [];

    pokedexIndex.regions.forEach(region => {
        const ultimateModifiers = config.ultimateEvolutions?.[region] || [];
        getPokedex(region).forEach(pokemon => {
            (pokemon.variants || []).forEach(variant => {
                if (!caught.has(variant.img)) {
                    return;
                }
                const isUltimate = ultimateModifiers.some(modifier => variant.img.includes(modifier)) ||
                    (/mega|gmax|terastal|primal/i).test(variant.img);
                if (!isUltimate && !rareIds.has(pokemon.id)) {
                    return;
                }
                variants.push({
                    id: pokemon.id,
                    name: pokemon.name,
                    region,
                    img: variant.img,
                    modifier: variant.modifier || 'Variante rare',
                    reason: isUltimate ? 'Évolution ultimate' : 'Skin rare',
                });
            });
        });
    });

    return variants.sort((a, b) => a.name.localeCompare(b.name, 'fr') || a.modifier.localeCompare(b.modifier, 'fr'));
};

export const getStatsDashboard = ({
    trainerStatsPokedex = {},
    trainerVariants = [],
    trainerAllCaught = {},
    settings = {},
    now = Date.now(),
}) => {
    const stats = trainerStatsPokedex || {};
    const regionStats = pokedexIndex.regions.map(region => {
        const entries = getRegionEntries(region, stats);
        const caughtNumber = entries.filter(({ status }) => status === 'caught').length;
        const maxCaught = entries.length;
        return {
            region,
            caughtNumber,
            maxCaught,
            caughtPercent: maxCaught ? Math.floor(caughtNumber / maxCaught * 100) : 0,
            types: getTypeProgress(entries),
        };
    });

    const uniquePokemon = new Map();
    pokedexIndex.regions.forEach(region => {
        getRegionEntries(region, stats).forEach(pokemon => {
            if (!uniquePokemon.has(pokemon.id)) {
                uniquePokemon.set(pokemon.id, pokemon);
            }
        });
    });
    const uniqueEntries = [...uniquePokemon.values()];
    const typeStats = getTypeProgress(uniqueEntries);
    const totalCaught = uniqueEntries.filter(({ status }) => status === 'caught').length;
    const totalPokemon = uniqueEntries.length;

    const config = getConfig();
    const recharges = Object.entries(config.pokeballs).map(([type, pokeball]) => (
        getNextRecharge(settings, type, pokeball, now)
    ));

    return {
        regionStats,
        typeStats,
        totalCaught,
        totalPokemon,
        recentCaptures: getRecentCaptures(settings, trainerAllCaught),
        rareVariants: getRareVariants(trainerVariants),
        recharges,
    };
};

export { SAFARI_REGION };
