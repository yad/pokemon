import {
    getConfig, generateEncounters, getXpFormPokemonLevel, getLevelFromXp,
    getSave, saveTrainerProfile, saveTrainerSettings, resetSave,
    getPokedex, getAllPokedex, hasAllPokemonType, shouldEvolve, getTrainerVariants, getTrainerPokedex,
    getTrainerRegions, getRegions, isRegionRadarUnlocked, isRegionCompleted, isNextRegionUnlocked,
    getBadgeForTypeRegion, getBadgeMessage, hasBadgesForRegion, generateSafariEncounter, getSafariDailyUuid, SAFARI_REGION,
    migrateImageIdentifiers, canSkipPokeball, appendCaptureHistory,
} from "./core";

import { saveAs } from 'file-saver';
import { getNextEncounterMessage } from './core/EncounterSchedule.mjs';

export const addRegionCaught = (newTrainerAllCaught, newTrainerStatsPokedex, region, uuid, pokemon) => {
    const nextAllCaught = { ...newTrainerAllCaught };
    const regionCaught = { ...(nextAllCaught[region] || {}) };
    const nextStats = { ...newTrainerStatsPokedex };
    nextAllCaught[region] = regionCaught;

    Object.keys(regionCaught).forEach((key) => {
        if (region === SAFARI_REGION) {
            if (key !== getSafariDailyUuid()) {
                delete regionCaught[key];
            }
            return;
        }

        const [timestamp] = key.split(".");
        if ([11, 12].includes(timestamp.length)) {
            const ts = timestamp.padStart(12, '0');

            const date = new Date(
                ts.substr(4, 4),
                ts.substr(2, 2) - 1,
                ts.substr(0, 2),
                ts.substr(8, 2),
                ts.substr(10, 2),
            ).getTime();

            const now = new Date();
            now.setSeconds(now.getSeconds() - 3600);

            if (date < now.getTime()) {
                delete regionCaught[key];
            }
        } else {
            delete regionCaught[key];
        }
    });

    if (regionCaught[uuid] && regionCaught[uuid].id) {
        console.error("ALREADY CAUGHT:", region, uuid, pokemon);
    } else {
        regionCaught[uuid] = {
            id: pokemon.id,
            escaped: pokemon.escaped,
            retry: pokemon.retry,
        };

        const id = pokemon.id || pokemon.escaped || pokemon.retry;
        const increment = (pokemon.escaped || pokemon.retry) ? 0 : 1;
        const current = nextStats[id];
        if (current) {
            const count = (current.count || 0) + increment;
            nextStats[id] = {
                ...current,
                count,
                status: count === 0 ? "view" : "caught",
            };
        } else {
            nextStats[id] = {
                count: increment,
                status: increment === 0 ? "view" : "caught",
            };
        }
    }

    return {
        newTrainerAllCaught: nextAllCaught,
        newTrainerStatsPokedex: nextStats,
    };
};

export const saveRegionCaught = (uuid, pokemon, states, recordHistory = false, recordVariant = false) => {
    const { trainerAllCaught, trainerStatsPokedex, trainerVariants, settings, trainer } = states
    let newSettings = {
        ...settings,
        "lastSave": Date.now()
    };
    if (recordHistory) {
        newSettings = appendCaptureHistory(newSettings, pokemon, settings.region);
    }
    let xpAdded = false;

    if (pokemon.level && pokemon.mod !== "ultimates" && settings.region !== SAFARI_REGION) {
        const xp = getXpFormPokemonLevel(pokemon.level, pokemon.form);
        const levels = { ...(settings.levels || {}) };
        levels[settings.region] = (levels[settings.region] || 0) + xp;
        newSettings.levels = levels;
        xpAdded = true;
    }

    const { newTrainerAllCaught, newTrainerStatsPokedex } = addRegionCaught(trainerAllCaught, trainerStatsPokedex, settings.region, uuid, pokemon);
    const profileValues = {
        settings: newSettings,
        caught: newTrainerAllCaught,
        pokedex: newTrainerStatsPokedex,
    };

    let newTrainerVariants = trainerVariants;
    if (recordVariant && pokemon.img?.includes("-")) {
        newTrainerVariants = Array.from(new Set([...newTrainerVariants, pokemon.img]));
        profileValues.variants = newTrainerVariants;
    }
    const saved = saveTrainerProfile(trainer, profileValues);

    return {
        newSettings,
        newTrainerAllCaught,
        newTrainerStatsPokedex,
        newTrainerVariants,
        xpAdded,
        saveError: saved ? null : new Error('Unable to save trainer profile'),
    };
};

const getSafariTrainerLevel = (trainerLevels, fallbackLevel) => Object.values(trainerLevels || {}).reduce(
    (maxLevel, xp) => Math.max(maxLevel, getLevelFromXp(xp).level),
    fallbackLevel
);

export const getEncounters = (allCaught, stats, variants, currentRegion, variantsPercent, trainerLevel, trainerLevels) => {
    const regions = getTrainerRegions(stats, variants);
    if (currentRegion === SAFARI_REGION) {
        return generateSafariEncounter(allCaught, stats, variants, regions, getSafariTrainerLevel(trainerLevels, trainerLevel));
    }

    return generateEncounters(getPokedex(currentRegion), allCaught, stats, variants, regions, currentRegion, variantsPercent, trainerLevel);
};

export const getRegionProgress = (trainerStatsPokedex, trainerVariants, settings, region = settings.region) => {
    let pokedex = [];
    if (region === SAFARI_REGION) {
        pokedex = getAllPokedex();
    } else if (region) {
        pokedex = getPokedex(region);
    }
    const { trainerPokedex } = getTrainerPokedex(pokedex, trainerStatsPokedex);
    const regions = getTrainerRegions(trainerStatsPokedex, trainerVariants);
    const trainerRegionXp = (settings.levels && settings.levels[region]) || 0;
    const { level } = getLevelFromXp(trainerRegionXp);
    const variantsPercent = region === SAFARI_REGION
        ? getTrainerVariants(trainerPokedex, trainerVariants, getRegions(), getConfig().maxGameLevel).variantsPercent
        : getTrainerVariants(trainerPokedex, trainerVariants, regions, level).variantsPercent;

    return { pokedex, regions, trainerPokedex, level, variantsPercent };
};

export const getHomeConfig = (allCaught, stats, variants, settings, region = settings.region) => {
    const { level, variantsPercent } = getRegionProgress(stats, variants, settings, region);
    return [allCaught, stats, variants, region, variantsPercent, level, settings.levels];
};

export const home = (setters, routes, config) => {
    const [allCaught, stats, variants, region, variantsPercent, trainerLevel, trainerLevels] = config;
    const { setRoute, setDisplayedPokemons } = setters;
    const newDisplayedPokemons = getEncounters(allCaught, stats, variants, region, variantsPercent, trainerLevel, trainerLevels);
    if (newDisplayedPokemons.length === 0) {
        setRoute(routes.noMorePokemons, region);
    } else {
        setDisplayedPokemons(newDisplayedPokemons);
        setRoute(routes.encounters, region);
    }
};

export const SAVE_ERROR_MESSAGE = "La sauvegarde a échoué. Vérifie l’espace de stockage de ton navigateur puis réessaie.";

export const showSaveError = (setters, states, routes) => {
    const homeConfig = getHomeConfig(states.trainerAllCaught, states.trainerStatsPokedex, states.trainerVariants, states.settings);
    setters.setRoute({
        "page": "character",
        "message": SAVE_ERROR_MESSAGE,
        "action": () => home(setters, routes, homeConfig),
    });
};

export const getMenu = (routes, setters, states) => {
    const { setRoute } = setters;
    const { trainerAllCaught, trainerStatsPokedex, trainerVariants, settings, level } = states;
    const homeConfig = [trainerAllCaught, trainerStatsPokedex, trainerVariants, settings.region, states.variantsPercent, level, settings.levels];
    const menu = [
        { label: "Aventure", img: "adventure", action: () => home(setters, routes, homeConfig) },
        { label: "Équipes", img: "pokeball", action: () => setRoute(routes.team) },
        {
            "label": "Pokédex",
            "img": "pokedex",
            "action": () => {
                setRoute(routes.pokedex);
            }
        },
        {
            "label": "Pokédex+",
            "img": "pokedex+",
            "action": () => {
                const { ultimateEvolutions, regionUltimateEvolutionsUnlockerLevel } = getConfig();
                const trainerRegionXp = (settings.levels && settings.levels[settings.region]) || 0;
                const { level: trainerLevel } = getLevelFromXp(trainerRegionXp);
                const pokedexPlusUnlocked = Object.keys(ultimateEvolutions).some((region) => ((trainerLevel >= regionUltimateEvolutionsUnlockerLevel) && states.regions.some(trainerRegion => trainerRegion === region)));
                if (pokedexPlusUnlocked) {
                    setRoute(routes.pokedexPlus);
                } else {
                    setRoute({
                        "page": "character",
                        "message": `Tu n'as pas encore capturé assez de Pokémon à ${settings.region} pour accéder au Pokédex+. Je ne sais pas encore si cette technologie est vraiment au point !`,
                        "action": () => home(setters, routes, homeConfig)
                    });
                }
            }
        },
        { label: "Sac à dos", img: "backpack", action: () => setRoute(routes.backpack) },
        { label: "Carte", img: "maps", action: () => setRoute(routes.maps) },
        {
            "label": "Badges",
            "img": "rewards",
            "action": () => {
                if (hasBadgesForRegion(settings.region)) {
                    setRoute(routes.rewards);
                } else {
                    // Sans personnage précisé, c'est le professeur de la région qui parle.
                    setRoute({
                        "page": "character",
                        "message": `Il n'y a pas de Champion d'Arène à ${settings.region} : il n'y a rien à faire ici !`,
                        "action": () => home(setters, routes, homeConfig)
                    });
                }
            }
        },
        // { label: "Statistiques", img: "rarity", action: () => setRoute(routes.stats) },
        {
            "label": "Pokéradar",
            "img": "pokeradar",
            "action": () => {
                const regionRadarUnlocked = isRegionRadarUnlocked(trainerStatsPokedex, settings.region);
                if (regionRadarUnlocked.result) {
                    setRoute(routes.pokeradar);
                } else {
                    setRoute({
                        "page": "character",
                        "message": `Tu n'as pas encore capturé assez de Pokémon à ${settings.region} pour accéder au Pokéradar. Cette technologie te notifie lorsqu'un Pokémon inconnu apparait !`,
                        "action": () => home(setters, routes, homeConfig)
                    });
                }
            }
        },
        { label: "Pokamera", img: "pokamera", action: () => setRoute(routes.pokamera) },
        { label: "Réglages", img: "storage", action: () => setRoute(routes.settings) },
        { label: "Profiles", img: "profiles", action: () => setRoute(routes.profiles) },
        {
            label: "Données",
            img: "backup",
            group: "data",
            submenu: [
                { label: "Sauvegarder", img: "backup", action: () => setRoute(routes.backup) },
                { label: "Restaurer", img: "restore", action: () => setRoute(routes.restore) },
                {
                    label: "Réinitialiser",
                    img: "delete",
                    danger: true,
                    confirmName: states.trainer,
                    action: () => {
                        if (!resetSave(states.trainer)) {
                            showSaveError(setters, states, routes);
                            return;
                        }
                        document.location.reload();
                    }
                },
            ]
        },
    ];

    if (settings.region !== SAFARI_REGION) {
        return menu;
    }

    // Ces écrans sont liés à une zone : ils restent visibles, mais Chen explique leur indisponibilité.
    const regionalMenus = ["Équipes", "Pokédex+", "Badges", "Pokéradar"];
    const safariUnavailable = () => setRoute({
        "page": "character",
        "character": {
            "characterCode": "chen",
            "characterName": "Prof. Chen"
        },
        "message": "Cette fonctionnalité n'est pas disponible au Parc Safari.",
        "action": () => home(setters, routes, homeConfig)
    });
    return menu.map((item) => {
        if (regionalMenus.includes(item.label)) {
            return { ...item, action: safariUnavailable };
        }
        return item;
    });
};

export const changeRegion = (trainer, setSettings, settings, region, persist = true) => {
    const newSettings = {
        ...settings,
        region,
        "lastSave": Date.now()
    };
    setSettings(newSettings);
    if (persist && !saveTrainerSettings(trainer, newSettings)) {
        setSettings(settings);
        return { ...newSettings, saveError: new Error('Unable to save region') };
    }
    return newSettings;
};

const eventAddBadge = (action, { type }, settings, setRoute) => {
    const champion = getBadgeForTypeRegion(type, settings.region);
    const message = getBadgeMessage(type, champion);

    setRoute({ "page": "character", "character": champion, message, action });
};

const eventEvolution = (action, { pokemon, evolvePokemon }, setRoute) => {
    if (evolvePokemon) {
        setRoute({ "page": "evolve", pokemon, evolvePokemon, action });
    } else {
        action(pokemon);
    }
};

const getEvents = (pokedex, settings, regions, setRoute, variantsPercent) => [
    {
        "condition": ({ status, type1 }, { newTrainerStatsPokedex }) => settings.region !== SAFARI_REGION && (status !== "caught") && hasAllPokemonType(pokedex, newTrainerStatsPokedex, type1),
        "action": (action, result) => eventAddBadge(action, result, settings, setRoute)
    },
    {
        "condition": ({ status, type1, type2 }, { newTrainerStatsPokedex }) => settings.region !== SAFARI_REGION && (status !== "caught") && (type1 !== type2) && hasAllPokemonType(pokedex, newTrainerStatsPokedex, type2),
        "action": (action, result) => eventAddBadge(action, result, settings, setRoute)
    },
    {
        "condition": (pokemon, { newSettings, newTrainerStatsPokedex, newTrainerVariants }) => {
            const trainerRegionXp = (newSettings.levels && newSettings.levels[newSettings.region]) || 0;
            const { level } = getLevelFromXp(trainerRegionXp);
            return shouldEvolve(newTrainerStatsPokedex, newTrainerVariants, pokemon, regions, newSettings.region, variantsPercent, level)
        },
        "action": (action, result) => eventEvolution(action, result, setRoute)
    },
    {
        "condition": ({ status, region }, { newTrainerStatsPokedex }) => {
            const regionCompleted = isRegionCompleted(newTrainerStatsPokedex, region);
            return region !== SAFARI_REGION && (status !== "caught") && regionCompleted && regionCompleted.isEvent && regionCompleted;
        },
        "action": (action, { "caughtNumber": count, region }) => setRoute({ "page": "character", message: `Félicitation tu as capturé les ${count} Pokemon de ${region} !`, action })
    },
    {
        "condition": ({ status, region }, { newTrainerStatsPokedex }) => {
            const nextRegionUnlocked = isNextRegionUnlocked(newTrainerStatsPokedex, region);
            return region !== SAFARI_REGION && (status !== "caught") && nextRegionUnlocked && nextRegionUnlocked.isEvent && nextRegionUnlocked;
        },
        "action": (action, { "caughtNumber": count, region, nextRegion }) => {
            if (nextRegion) {
                setRoute({ "page": "character", message: `Oh tu as capturé ${count} Pokemon à ${region}, j'ai entendu qu'il y en avait encore plus à ${nextRegion} !`, action })
            } else {
                setRoute({ "page": "character", message: `Oh tu as capturé ${count} Pokemon à ${region}, félicitations !`, action })
            }
        }
    },
    // {
    //   "condition": () => ({"result": true}),
    //   "action": (action) => setRoute({ "page": "character", "message": "Debug", action })
    // },
];

export const updateCaught = (pokemon, setters, newStates, states, routes, onComplete) => {
    const { setSettings, setTrainerAllCaught, setTrainerStatsPokedex, setTrainerVariants, setRoute } = setters;
    const { newSettings: initialSettings, newTrainerAllCaught, newTrainerStatsPokedex, newTrainerVariants, xpAdded = false, saveError } = newStates;
    let newSettings = initialSettings;

    if (saveError) {
        showSaveError(setters, states, routes);
        return;
    }

    if (!xpAdded && pokemon.level && pokemon.mod !== "ultimates" && newSettings.region !== SAFARI_REGION) {
        const xp = getXpFormPokemonLevel(pokemon.level, pokemon.form);
        const levels = { ...(newSettings.levels || {}) };
        levels[newSettings.region] = (levels[newSettings.region] || 0) + xp;
        newSettings = { ...newSettings, levels };
        if (!saveTrainerSettings(states.trainer, newSettings)) {
            showSaveError(setters, states, routes);
            return;
        }
    }

    setSettings(newSettings);
    setTrainerAllCaught(newTrainerAllCaught);
    setTrainerStatsPokedex(newTrainerStatsPokedex);
    setTrainerVariants(newTrainerVariants);

    const progress = getRegionProgress(newTrainerStatsPokedex, newTrainerVariants, newSettings);
    const homeConfig = [newTrainerAllCaught, newTrainerStatsPokedex, newTrainerVariants, newSettings.region, progress.variantsPercent, progress.level, newSettings.levels];
    const finalAction = onComplete || (() => home(setters, routes, homeConfig));

    home(setters, routes, homeConfig);
    if (pokemon.id) {
        const events = getEvents(progress.pokedex, newSettings, progress.regions, setRoute, progress.variantsPercent);
        const triggerEvents = events.map(event => {
            const conditionResult = event.condition(pokemon, { newSettings, newTrainerAllCaught, newTrainerStatsPokedex, newTrainerVariants });
            return {
                ...event,
                conditionResult,
                "result": conditionResult && conditionResult.result,
            };
        }).filter(event => event.result);

        if (triggerEvents.length) {
            triggerEvents.filter(({ reward }) => reward).forEach(({ reward, conditionResult }) => {
                reward(conditionResult);
            });

            const firstAction = triggerEvents.reduceRight(
                (nextAction, { action, conditionResult }) => () => action(nextAction, conditionResult),
                finalAction
            );

            if (pokemon.status === "caught") {
                firstAction();
            } else {
                setRoute({ "page": "pokemonDetails", pokemon, "action": firstAction });
            }
        } else if (pokemon.status !== "caught") {
            setRoute({ "page": "pokemonDetails", pokemon, "action": finalAction });
        } else if (onComplete) {
            onComplete();
        }
    }
};

const getPokeballRate = (pokeball, pokemonLevel, trainerLevel) => {
    if (pokeball.rate >= 100) {
        return 100;
    }

    if (trainerLevel - pokemonLevel > 10) {
        return 100;
    }

    if (pokemonLevel - trainerLevel > 10) {
        return 0;
    }

    let rate = 60 + pokeball.rate + (trainerLevel - pokemonLevel);
    if (rate < 0) {
        rate = 0;
    }
    if (rate > 100) {
        rate = 100;
    }

    return rate;
};

const getTrainerLevelForCatch = (states) => (states.settings.region === SAFARI_REGION
    ? getSafariTrainerLevel(states.settings.levels, states.level)
    : states.level);

export const getCatchRates = (pokemon, pokeballs, states) => {
    if (pokemon.mod === "ultimates") {
        return Object.fromEntries(Object.keys(pokeballs).map((type) => [type, 100]));
    }

    const trainerLevel = getTrainerLevelForCatch(states);
    return Object.fromEntries(Object.entries(pokeballs).map(([type, pokeball]) => [type, getPokeballRate(pokeball, pokemon.level, trainerLevel)]));
};

export const launchPokeball = (pokemon, pokeball, setters, states, routes) => {
    const { maxCaughtTries, infiniteBalls } = getConfig();
    const { setRoute } = setters;
    const trainerLevel = getTrainerLevelForCatch(states);
    const canSkip = canSkipPokeball(pokemon, states.trainerStatsPokedex);
    const captureRate = pokemon.mod === 'ultimates' ? 100 : getPokeballRate(pokeball, pokemon.level, trainerLevel);
    let successStatus = "loose";
    let chance = 3;
    let currentStates = states;

    if (captureRate <= 0) {
        setRoute({
            "page": "caught",
            pokemon,
            "error": `${pokeball.name} a un taux de capture de 0 % contre ce Pokémon. Choisis une autre Poké Ball ou fuis.`,
            "action": (p, ball) => launchPokeball(p, ball, setters, states, routes),
        });
        return;
    }

    if (states.settings[pokeball.type] && !infiniteBalls && states.settings[pokeball.type] !== "∞") {
        const nextSettings = {
            ...states.settings,
            [pokeball.type]: Math.max(0, states.settings[pokeball.type] - 1),
        };
        currentStates = { ...states, settings: nextSettings };
        setters.setSettings(nextSettings);
    }

    if (pokemon.mod === "ultimates") {
        successStatus = "win";
    } else {
        const score = Math.floor(Math.random() * 100) + 1;
        const segment = Math.floor(captureRate / maxCaughtTries);
        for (let i = 1; i <= maxCaughtTries; i++) {
            const threshold = i === maxCaughtTries ? captureRate : segment * i;
            if (score <= threshold) {
                successStatus = "win";
                chance = i;
                break;
            }
        }
    }

    if (successStatus === "loose") {
        const { escapeRate } = getConfig();
        const escape = Math.floor(Math.random() * 100) + 1;
        successStatus = escape < escapeRate ? "escaped" : successStatus
    }

    let savePokemon = pokemon;
    let action = (pokemonAction, save) => updateCaught(pokemonAction, setters, save, currentStates, routes);
    if (successStatus === "escaped") {
        // Set escaped, revoke uuid
        savePokemon = {
            "escaped": pokemon.id,
            "img": pokemon.img,
            "variants": pokemon.variants
        };
    } else if (successStatus !== "win") {
        savePokemon = {
            "retry": pokemon.id,
            "img": pokemon.img,
            "variants": pokemon.variants
        };
        const caughtAction = (pkmn, pkbl) => launchPokeball(pkmn, pkbl, setters, currentStates, routes);
        action = () => setRoute({ "page": "caught", pokemon, "action": caughtAction });
    }
    const newSave = saveRegionCaught(
        pokemon.uuid,
        savePokemon,
        currentStates,
        successStatus === 'win',
        successStatus === 'win',
    );
    if (newSave.saveError) {
        if (currentStates.settings !== states.settings) {
            setters.setSettings(states.settings);
        }
        showSaveError(setters, states, routes);
        return;
    }
    setRoute({ "page": "pokeball", pokemon, savePokemon, "save": newSave, successStatus, pokeball, chance, action, canSkip });
};

export const onScan = (setters, states, scanId, region, props, routes) => {
    const config = getConfig();
    const goldenBall = { type: "golden-ball", ...config["golden-ball"] };
    const { setSettings, setRegionUrl } = setters;
    const { trainer, settings } = states;
    const unlockedRegions = getTrainerRegions(states.trainerStatsPokedex, states.trainerVariants);
    if (!unlockedRegions.includes(region)) {
        throw new Error(`La région ${region} est verrouillée.`);
    }
    const scanPokemon = getPokedex(region).find(({ id }) => id === scanId);
    if (!scanPokemon) {
        throw new Error(`Pokémon ${scanId} introuvable dans la région ${region}`);
    }

    const scanProps = migrateImageIdentifiers(props);
    const modifier = scanPokemon.variants.find(({ img }) => img === scanProps.img) || {};
    const nextSettings = changeRegion(trainer, setSettings, settings, region, false);
    const nextStates = { ...states, settings: nextSettings };
    setRegionUrl(region);
    launchPokeball({
        ...scanPokemon,
        ...modifier,
        "uuid": scanId
    }, goldenBall, setters, nextStates, routes);
};

export const loadTrainer = (newTrainer, setters, routes, requestedRegion) => {
    const { setTrainer, setSettings, setTrainerAllCaught, setTrainerStatsPokedex, setTrainerVariants } = setters;
    setTrainer(newTrainer);

    const save = getSave(newTrainer);
    const loadTrainerCaught = save.caught || {};
    const loadTrainerSettings = save.settings || {};
    const loadTrainerVariants = save.variants || [];
    const loadTrainerPokedex = save.pokedex || {};

    setTrainerAllCaught(loadTrainerCaught);
    setTrainerStatsPokedex(loadTrainerPokedex);
    setTrainerVariants(loadTrainerVariants);

    const unlockedRegions = getTrainerRegions(loadTrainerPokedex, loadTrainerVariants);
    const savedRegion = unlockedRegions.includes(loadTrainerSettings.region) ? loadTrainerSettings.region : unlockedRegions[0];
    const region = unlockedRegions.includes(requestedRegion) ? requestedRegion : savedRegion;
    const settings = {
        ...loadTrainerSettings,
        region
    };
    setSettings(settings);
    if (region !== loadTrainerSettings.region && !saveTrainerSettings(newTrainer, settings)) {
        showSaveError(setters, {
            trainer: newTrainer,
            trainerAllCaught: loadTrainerCaught,
            trainerStatsPokedex: loadTrainerPokedex,
            trainerVariants: loadTrainerVariants,
            settings,
        }, routes);
        return region;
    }

    home(setters, routes, getHomeConfig(loadTrainerCaught, loadTrainerPokedex, loadTrainerVariants, settings));
    return region;
};

export const getRoutes = (setters, states, openFileSelector) => {
    const { trainerAllCaught, trainerStatsPokedex, trainerVariants, settings, trainer } = states;

    const homeConfig = [trainerAllCaught, trainerStatsPokedex, trainerVariants, settings.region, states.variantsPercent, states.level, settings.levels];

    const routes = {
        "caught": { "page": "caught" },
        "pokeball": { "page": "pokeball" },
        "profiles": { "page": "profiles" },
        "encounters": { "page": "encounters" },
        "pokedex": { "page": "pokedex" },
        "pokedexPlus": { "page": "pokedexPlus" },
        "backpack": { "page": "backpack" },
        "rewards": { "page": "rewards" },
        "maps": { "page": "maps" },
        "pokeradar": { "page": "pokeradar" },
        "rarity": { "page": "rarity" },
        "stats": { "page": "stats" },
        "settings": { "page": "settings" },
        "pokamera": { "page": "pokamera" },
        "team": { "page": "team" },
        "noMorePokemons": {
            "id": "noMorePokemons",
            "page": "character",
            "message": `Hey ! Il n'y a plus de Pokémon. ${getNextEncounterMessage(settings.region)}`
        },
        "default": { "page": "default" }
    };

    routes.backup = {
        "page": "character", "message": "Veux-tu expédier une copie de tes Pokémon par courrier ?", "options": [
            { "label": "Non !", "action": () => home(setters, routes, homeConfig) },
            {
                "label": "Oui !",
                "action": () => {
                    home(setters, routes, homeConfig);
                    const save = getSave(trainer);
                    const blob = new Blob([JSON.stringify(save)], { type: "text/plain;charset=utf-8" });
                    saveAs(blob, `${trainer}.${Date.now()}.json`);
                }
            }
        ]
    };

    routes.restore = {
        "page": "character", "message": "Veux-tu récupérer les Pokémon d'un courrier ?", "options": [
            { "label": "Non !", "action": () => home(setters, routes, homeConfig) },
            {
                "label": "Oui !",
                "action": () => openFileSelector()
            }
        ]
    };

    return routes;
}
