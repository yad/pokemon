import gitInfo from 'react-git-info/macro';

import {
    getConfig, generateEncounters,
    getSave, saveTrainerCaught, saveTrainerPokedex, saveTrainerSettings, saveTrainerVariants, resetSave,
    getPokedex, hasAllPokemonType, shouldEvolve,
    getTrainerRegions, isRegionRadarUnlocked, isRegionCompleted, isNextRegionUnlocked,
    getBadgeForTypeRegion, getTypeLabel,
} from "./core";

import { saveAs } from 'file-saver';

export const addRegionCaught = (newTrainerAllCaught, newTrainerStatsPokedex, region, uuid, pokemon) => {
    if (!newTrainerAllCaught[region]) {
        newTrainerAllCaught[region] = {};
    }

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

export const getEncounters = (allCaught, stats, variants, currentRegion) => generateEncounters(getPokedex(currentRegion), allCaught, stats, variants, getTrainerRegions(stats), currentRegion);

export const home = (setters, routes, config) => {
    const [allCaught, stats, variants, region] = config;
    const { setRoute, setDisplayedPokemons } = setters;
    const newDisplayedPokemons = getEncounters(allCaught, stats, variants, region);
    if (newDisplayedPokemons.length === 0) {
        setRoute(routes.noMorePokemons);
    } else {
        setDisplayedPokemons(newDisplayedPokemons);
        setRoute(routes.encounters);
    }
};

export const getMenu = (routes, setters, states) => {
    const { setRoute, resetListPagination } = setters;
    const { trainerAllCaught, trainerStatsPokedex, trainerVariants, settings } = states;
    const commitDate = new Date(gitInfo().commit.date);
    const version = `${commitDate.toLocaleDateString([], { day: "2-digit", month: "2-digit", year: "2-digit" })} ${commitDate.toLocaleTimeString([], { timeStyle: 'short' })}`;
    const homeConfig = [trainerAllCaught, trainerStatsPokedex, trainerVariants, settings.region];
    return [
        { label: "Aventure", img: "adventure", action: () => home(setters, routes, homeConfig) },
        {
            "label": "Pokedex",
            "img": "pokedex",
            "action": () => {
                resetListPagination();
                setRoute(routes.pokedex);
            }
        },
        { label: "Carte", img: "maps", action: () => setRoute(routes.maps) },
        { label: "Badges", img: "rewards", action: () => setRoute(routes.rewards) },
        { label: "Profiles", img: "profiles", action: () => setRoute(routes.profiles) },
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
        { label: "Sauvegarder", img: "backup", action: () => setRoute(routes.backup) },
        { label: "Restaurer", img: "restore", action: () => setRoute(routes.restore) },
        { label: "Réinitialiser", img: "delete", action: () => setRoute(routes.delete) },
        { label: `Ver. ${version}`, img: "assets", action: () => setRoute(routes.assets) },
        {
            "label": "[Dbg] Rareté",
            "img": "rarity",
            "action": () => {
                resetListPagination();
                setRoute(routes.rarity);
            }
        },
    ]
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

const getEvents = (pokedex, settings, regions, setRoute) => [
    {
        "condition": ({ status, type1 }, { newTrainerStatsPokedex }) => (status !== "caught") && hasAllPokemonType(pokedex, newTrainerStatsPokedex, type1),
        "action": (action, result) => eventAddBadge(action, result, settings, setRoute)
    },
    {
        "condition": ({ status, type1, type2 }, { newTrainerStatsPokedex }) => (status !== "caught") && (type1 !== type2) && hasAllPokemonType(pokedex, newTrainerStatsPokedex, type2),
        "action": (action, result) => eventAddBadge(action, result, settings, setRoute)
    },
    {
        "condition": (pokemon, { newSettings, newTrainerStatsPokedex, newTrainerVariants }) => shouldEvolve(newTrainerStatsPokedex, newTrainerVariants, pokemon, regions, newSettings.region),
        "action": (action, result) => eventEvolution(action, result, setRoute)
    },
    {
        "condition": ({ status, region }, { newTrainerStatsPokedex }) => {
            const regionCompleted = isRegionCompleted(newTrainerStatsPokedex, region);
            return (status !== "caught") && regionCompleted && regionCompleted.isEvent && regionCompleted;
        },
        "action": (action, { "caughtNumber": count, region }) => setRoute({ "page": "character", message: `Félicitation tu as capturé les ${count} Pokemon de ${region} !`, action })
    },
    {
        "condition": ({ status, region }, { newTrainerStatsPokedex }) => {
            const nextRegionUnlocked = isNextRegionUnlocked(newTrainerStatsPokedex, region);
            return (status !== "caught") && nextRegionUnlocked && nextRegionUnlocked.isEvent && nextRegionUnlocked;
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
    const { pokedex, regions } = states;

    setSettings(newSettings);
    setTrainerAllCaught(newTrainerAllCaught);
    setTrainerStatsPokedex(newTrainerStatsPokedex);
    setTrainerVariants(newTrainerVariants);

    const homeConfig = [newTrainerAllCaught, newTrainerStatsPokedex, newTrainerVariants, newSettings.region];

    home(setters, routes, homeConfig);
    if (pokemon.id) {
        const events = getEvents(pokedex, newSettings, regions, setRoute);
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

            setRoute({ "page": "pokemonDetails", pokemon, "action": firstAction });
        } else {
            setRoute({ "page": "pokemonDetails", pokemon, "action": () => home(setters, routes, homeConfig) });
        }
    }
};

export const launchPokeball = (pokemon, setters, states, routes, config) => {
    const { maxCaughtTries } = getConfig();
    const { setRoute } = setters;
    const {rate, retry} = config;
    let successStatus = "loose";
    let chance = 3;

    if (pokemon.mod === "ultimates") {
        successStatus = "win";
    } else {
        const score = Math.floor(Math.random() * 100) + 1;
        const segment = Math.floor(rate / maxCaughtTries);
        for (let i = 1; i <= maxCaughtTries; i++) {
            if (score <= segment * i) {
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

    let savePokemon = null;
    let action = (pokemonAction, save) => updateCaught(pokemonAction, setters, save, states, routes);
    if (successStatus === "win") {
        savePokemon = pokemon;
    } else if (successStatus === "escaped") {
        // Set escaped, revoke uuid
        savePokemon = {
            "escaped": pokemon.id,
            "img": pokemon.img,
            "variants": pokemon.variants
        };
    } else {
        savePokemon = {
            "retry": pokemon.id,
            "img": pokemon.img,
            "variants": pokemon.variants
        };
        const launchPokeballConfig = {
            rate,
            "retry": retry + 1
        };
        action = () => launchPokeball(pokemon, setters, states, routes, launchPokeballConfig);
    }
    const newSave = saveRegionCaught(pokemon.uuid, savePokemon, states);
    setRoute({ "page": "pokeball", pokemon, savePokemon, "save": newSave, successStatus, chance, action, retry });
};

export const onScan = (setters, states, scanId, region, props, routes) => {
    const { setSettings } = setters;
    const { trainer, settings } = states;
    const scanPokemon = getPokedex(region).find(({ id }) => id === scanId);
    Object.assign(scanPokemon, props);
    changeRegion(trainer, setSettings, settings, region);
    const launchPokeballConfig = {
        "rate": 100,
        "retry": 0
    };
    launchPokeball({
        ...scanPokemon,
        "uuid": scanId
    }, setters, states, routes, launchPokeballConfig);
};

export const loadTrainer = (newTrainer, setters, routes) => {
    const { setTrainer, setSettings, setTrainerAllCaught, setTrainerStatsPokedex, setTrainerVariants } = setters;
    setTrainer(newTrainer);

    const save = getSave(newTrainer);
    const loadTrainerCaught = save.caught || {};
    const loadTrainerSettings = save.settings || {};
    const loadTrainerVariants = save.variants || [];

    let loadTrainerPokedex = save.pokedex || {};
    if (Object.keys(loadTrainerPokedex).length === 0) {
        const convertTrainerPokedex = {};
        Object.values(loadTrainerCaught).forEach((region) => Object.values(region).forEach(({ id, escaped, retry }) => {
            const useId = id || escaped || retry;
            if (convertTrainerPokedex[useId]) {
                convertTrainerPokedex[useId].count += id ? 1 : 0;
                convertTrainerPokedex[useId].status = convertTrainerPokedex[useId].count === 0 ? "view" : "caught";
            } else {
                convertTrainerPokedex[useId] = {
                    "count": id ? 1 : 0,
                    "status": id ? "caught" : "view"
                }
            }
            loadTrainerPokedex = convertTrainerPokedex;
        }));
    }

    setTrainerAllCaught(loadTrainerCaught);
    setTrainerStatsPokedex(loadTrainerPokedex);
    setTrainerVariants(loadTrainerVariants);
    setSettings(loadTrainerSettings);

    const region = loadTrainerSettings.region || getTrainerRegions(loadTrainerPokedex)[0];
    setSettings({
        ...loadTrainerSettings,
        region
    });

    home(setters, routes, [loadTrainerCaught, loadTrainerPokedex, loadTrainerVariants, region]);
};

export const getRoutes = (setters, states, openFileSelector) => {
    const { trainerAllCaught, trainerStatsPokedex, trainerVariants, settings, trainer } = states;

    const homeConfig = [trainerAllCaught, trainerStatsPokedex, trainerVariants, settings.region];

    const routes = {
        "profiles": { "page": "profiles" },
        "encounters": { "page": "encounters" },
        "pokedex": { "page": "pokedex" },
        "rewards": { "page": "rewards" },
        "maps": { "page": "maps" },
        "pokeradar": { "page": "pokeradar" },
        "rarity": { "page": "rarity" },
        "pokamera": { "page": "pokamera" },
        "noMorePokemons": { "id": "noMorePokemons", "page": "character", "message": "Hey ! Il n'y a plus de Pokémon, reviens un peu plus tard !" },
        "default": { "page": "default" }
    };

    routes.delete = {
        "page": "character", "message": "Oh, tu es sûr(e) de vouloir recommencer ton aventure ?", "options": [
            { "label": "Non !", "action": () => home(setters, routes, homeConfig) },
            {
                "label": "Oui !",
                "action": () => {
                    resetSave(trainer);
                    document.location.reload();
                }
            }
        ]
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

    routes.assets = {
        "page": "character", "message": "Veux-tu vraiment supprimer le cache ? Ta sauvegarde ne sera pas supprimée.", "options": [
            { "label": "Non !", "action": () => home(setters, routes, homeConfig) },
            {
                "label": "Oui !",
                "action": () => caches.keys().
                    then((keyList) => Promise.all(keyList.map((key) => caches.delete(key))).
                        then(() => document.location.reload()))
            }
        ]
    };

    return routes;
}
