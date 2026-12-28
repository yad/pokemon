import {
    getConfig, generateEncounters, getXpFormPokemonLevel, getLevelFromXp,
    getSave, saveTrainerCaught, saveTrainerPokedex, saveTrainerSettings, saveTrainerVariants, resetSave,
    getPokedex, hasAllPokemonType, shouldEvolve, getTrainerVariants, getTrainerPokedex,
    getTrainerRegions, isRegionRadarUnlocked, isRegionCompleted, isNextRegionUnlocked,
    getBadgeForTypeRegion, getTypeLabel, generateSafariEncounter, getSafariDailyUuid, SAFARI_REGION,
    migrateImageIdentifiers,
} from "./core";

import { saveAs } from 'file-saver';

export const addRegionCaught = (newTrainerAllCaught, newTrainerStatsPokedex, region, uuid, pokemon) => {
    if (!newTrainerAllCaught[region]) {
        newTrainerAllCaught[region] = {};
    }

    Object.keys(newTrainerAllCaught[region]).forEach((key) => {
        if (region === SAFARI_REGION) {
            if (key !== getSafariDailyUuid()) {
                delete newTrainerAllCaught[region][key];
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
            now.getTime();

            if (date < now.getTime()) {
                delete newTrainerAllCaught[region][key];
            }
        } else {
            delete newTrainerAllCaught[region][key];
        }
    });

    if (newTrainerAllCaught[region][uuid] && newTrainerAllCaught[region][uuid].id) {
        console.error("ALREADY CAUGHT:", region, uuid, pokemon)
    } else {
        newTrainerAllCaught[region][uuid] = {
            id: pokemon.id,
            escaped: pokemon.escaped,
            retry: pokemon.retry,
        };

        const id = pokemon.id || pokemon.escaped || pokemon.retry;
        if (newTrainerStatsPokedex[id]) {
            newTrainerStatsPokedex[id].count += (pokemon.escaped || pokemon.retry) ? 0 : 1;
            newTrainerStatsPokedex[id].status = newTrainerStatsPokedex[id].count === 0 ? "view" : "caught";
        } else {
            newTrainerStatsPokedex[id] = {
                "count": (pokemon.escaped || pokemon.retry) ? 0 : 1,
                "status": (pokemon.escaped || pokemon.retry) ? "view" : "caught"
            }
        }
    }

    return { newTrainerAllCaught, newTrainerStatsPokedex };
};

export const saveRegionCaught = (uuid, pokemon, states) => {
    const { trainerAllCaught, trainerStatsPokedex, trainerVariants, settings, trainer } = states
    const newSettings = {
        ...settings,
        "lastSave": Date.now()
    };

    const { newTrainerAllCaught, newTrainerStatsPokedex } = addRegionCaught(trainerAllCaught, trainerStatsPokedex, settings.region, uuid, pokemon);
    saveTrainerSettings(trainer, newSettings);
    saveTrainerCaught(trainer, newTrainerAllCaught);
    saveTrainerPokedex(trainer, newTrainerStatsPokedex);

    let newTrainerVariants = trainerVariants;
    if (pokemon.img.includes("-")) {
        newTrainerVariants = Array.from(new Set([...newTrainerVariants, pokemon.img]))
        saveTrainerVariants(trainer, newTrainerVariants);
    }

    return { newSettings, newTrainerAllCaught, newTrainerStatsPokedex, newTrainerVariants };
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

export const getMenu = (routes, setters, states) => {
    const { setRoute, resetListPagination } = setters;
    const { trainerAllCaught, trainerStatsPokedex, trainerVariants, settings, level } = states;
    const homeConfig = [trainerAllCaught, trainerStatsPokedex, trainerVariants, settings.region, states.variantsPercent, level, settings.levels];
    const menu = [
        { label: "Aventure", img: "adventure", action: () => home(setters, routes, homeConfig) },
        { label: "Équipes", img: "pokeball", action: () => setRoute(routes.team) },
        {
            "label": "Pokédex",
            "img": "pokedex",
            "action": () => {
                resetListPagination();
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
                    resetListPagination();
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
        { label: "Badges", img: "rewards", action: () => setRoute(routes.rewards) },
        {
            "label": "Pokéradar",
            "img": "pokeradar",
            "action": () => {
                const regionRadarUnlocked = isRegionRadarUnlocked(trainerStatsPokedex, settings.region);
                if (regionRadarUnlocked.result) {
                    resetListPagination();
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
                        resetSave(states.trainer);
                        document.location.reload();
                    }
                },
            ]
        },
    ];

    if (settings.region !== SAFARI_REGION) {
        return menu;
    }

    // Ces écrans sont liés à une zone (badges, niveau, équipes régionales).
    const regionalMenus = ["Équipes", "Pokédex+", "Badges", "Pokéradar"];
    return menu.filter(({ label }) => !regionalMenus.includes(label));
};

export const changeRegion = (trainer, setSettings, settings, region) => {
    const newSettings = {
        ...settings,
        region,
        "lastSave": Date.now()
    };
    setSettings(newSettings);
    saveTrainerSettings(trainer, newSettings);
};

const eventAddBadge = (action, { type }, settings, setRoute) => {
    const champion = getBadgeForTypeRegion(type, settings.region);
    let message = `Félicitations ! Tu as capturé tous les Pokémon de type ${getTypeLabel(type)} !`;
    if (champion) {
        message += `\nmoi ${champion.characterName} te remets le ${champion.badgeLabel} !`;
    }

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

export const updateCaught = (pokemon, setters, newStates, states, routes) => {
    const { setSettings, setTrainerAllCaught, setTrainerStatsPokedex, setTrainerVariants, setRoute } = setters;
    const { newSettings, newTrainerAllCaught, newTrainerStatsPokedex, newTrainerVariants } = newStates;
    const { pokedex, regions, variantsPercent } = states;

    if (pokemon.level && pokemon.mod !== "ultimates" && newSettings.region !== SAFARI_REGION) {
        const xp = getXpFormPokemonLevel(pokemon.level, pokemon.form);
        if (!newSettings.levels) {
            newSettings.levels = {};
        }
        if (!newSettings.levels[newSettings.region]) {
            newSettings.levels[newSettings.region] = 0;
        }
        newSettings.levels[newSettings.region] += xp;
        saveTrainerSettings(states.trainer, newSettings);
    }

    setSettings(newSettings);
    setTrainerAllCaught(newTrainerAllCaught);
    setTrainerStatsPokedex(newTrainerStatsPokedex);
    setTrainerVariants(newTrainerVariants);

    const trainerRegionXp = (newSettings.levels && newSettings.levels[newSettings.region]) || 0;
    const { level } = getLevelFromXp(trainerRegionXp);
    const homeConfig = [newTrainerAllCaught, newTrainerStatsPokedex, newTrainerVariants, newSettings.region, states.variantsPercent, level, newSettings.levels];

    home(setters, routes, homeConfig);
    if (pokemon.id) {
        const events = getEvents(pokedex, newSettings, regions, setRoute, variantsPercent);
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

            const actionsChain = [];
            triggerEvents.reverse().forEach(({ action, conditionResult }, index) => {
                const nextAction = () => action(actionsChain[index - 1] || (() => home(setters, routes, homeConfig)), conditionResult)
                actionsChain.push(nextAction);
            });
            const firstAction = actionsChain[actionsChain.length - 1];

            if (pokemon.status === "caught") {
                firstAction();
            } else {
                setRoute({ "page": "pokemonDetails", pokemon, "action": firstAction });
            }
        } else if (pokemon.status !== "caught") {
            setRoute({ "page": "pokemonDetails", pokemon, "action": () => home(setters, routes, homeConfig) });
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
    let successStatus = "loose";
    let chance = 3;

    if (states.settings[pokeball.type]) {
        states.settings[pokeball.type] -= (infiniteBalls ? 0 : 1);
        setters.setSettings(states.settings);
        saveTrainerSettings(states.trainer, states.settings);
    }

    if (pokemon.mod === "ultimates") {
        successStatus = "win";
    } else {
        const rate = getPokeballRate(pokeball, pokemon.level, trainerLevel);
        const score = Math.floor(Math.random() * 100) + 1;
        const segment = Math.floor(rate / maxCaughtTries);
        for (let i = 1; i <= maxCaughtTries; i++) {
            const threshold = i === maxCaughtTries ? rate : segment * i;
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
    let action = (pokemonAction, save) => updateCaught(pokemonAction, setters, save, states, routes);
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
        const caughtAction = (pkmn, pkbl) => launchPokeball(pkmn, pkbl, setters, states, routes);
        action = () => setRoute({ "page": "caught", pokemon, "action": caughtAction });
    }
    const newSave = saveRegionCaught(pokemon.uuid, savePokemon, states);
    setRoute({ "page": "pokeball", pokemon, savePokemon, "save": newSave, successStatus, pokeball, chance, action });
};

export const onScan = (setters, states, scanId, region, props, routes) => {
    const config = getConfig();
    const goldenBall = { type: "golden-ball", ...config["golden-ball"] };
    const { setSettings, setRegionUrl } = setters;
    const { trainer, settings } = states;
    const scanPokemon = getPokedex(region).find(({ id }) => id === scanId);
    if (!scanPokemon) {
        throw new Error(`Pokémon ${scanId} introuvable dans la région ${region}`);
    }

    const scanProps = migrateImageIdentifiers(props);
    const modifier = scanPokemon.variants.find(({ img }) => img === scanProps.img) || {};
    changeRegion(trainer, setSettings, settings, region);
    setRegionUrl(region);
    launchPokeball({
        ...scanPokemon,
        ...modifier,
        "uuid": scanId
    }, goldenBall, setters, states, routes);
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
    if (region !== loadTrainerSettings.region) {
        saveTrainerSettings(newTrainer, settings);
    }

    const trainerRegionXp = (loadTrainerSettings.levels && loadTrainerSettings.levels[region]) || 0;
    const { level } = getLevelFromXp(trainerRegionXp);

    const pokedex = getPokedex(region);
    const regions = unlockedRegions;
    const { trainerPokedex } = getTrainerPokedex(pokedex, loadTrainerPokedex);
    const { variantsPercent } = getTrainerVariants(trainerPokedex, loadTrainerVariants, regions, level);
    home(setters, routes, [loadTrainerCaught, loadTrainerPokedex, loadTrainerVariants, region, variantsPercent, level, loadTrainerSettings.levels]);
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
        "pokamera": { "page": "pokamera" },
        "team": { "page": "team" },
        "noMorePokemons": {
            "id": "noMorePokemons",
            "page": "character",
            "message": "Hey ! Il n'y a plus de Pokémon, reviens un peu plus tard !"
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
