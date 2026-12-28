import { getConfig, getSumRatesPokemons, getChainEvolution } from ".";
import { getPokedex } from "./Pokedex";
import { selectEvolutionCandidates } from "./Evolution.mjs";
import pokedexIndex from "./pokedex/index.json";
import { getSafariDailyUuid, SAFARI_REGION, selectSafariPokemon } from "./Safari.js";
import seedrandom from 'seedrandom';

const { regions: regionalNames } = pokedexIndex;
const cachePokemons = {};
const getCacheForRegion = (region) => {
    if (!cachePokemons[region]) {
        cachePokemons[region] = {};
    }

    return cachePokemons[region];
};

const getSeed = (today, i) => {
    const currDate = new Date(today);
    currDate.setMinutes(currDate.getMinutes() - i);
    const date = [
        currDate.getDate(),
        currDate.getMonth() + 1,
        currDate.getFullYear(),
        currDate.getHours(),
        currDate.getMinutes(),
    ].map(d => d.toString().padStart(2, "0"));

    return {
        "seed": Number.parseInt(date.join(""), 10),
        "date": `${date[0]}/${date[1]}/${date[2]} ${date[3]}h${date[4]}`
    };
};

const getStatus = (trainerStatsPokedex, id) => (trainerStatsPokedex[id] && trainerStatsPokedex[id].status) || "unk";
const getCount = (trainerStatsPokedex, id) => (trainerStatsPokedex[id] && trainerStatsPokedex[id].count) || 0;

const getTrainerPokedex = (pokedex, trainerStatsPokedex) => {
    if (pokedex.length === 0) {
        return {
            "trainerPokedex": [],
            "caughtNumber": "",
            "maxCaught": "",
            "caughtPercent": ""
        }
    }

    const trainerPokedex = pokedex.map(pokemon => ({
        ...pokemon,
        "status": getStatus(trainerStatsPokedex, pokemon.id)
    }));

    const caughtNumber = trainerPokedex.filter(pokemon => pokemon.status === "caught").length;
    const maxCaught = trainerPokedex.length;
    const caughtPercent = Math.floor(caughtNumber / maxCaught * 100);

    return {
        trainerPokedex,
        caughtNumber,
        maxCaught,
        caughtPercent
    };
};

const getTrainerVariants = (trainerPokedex, trainerVariants, trainerRegions, trainerLevel) => {
    const { ultimateEvolutions, regionUltimateEvolutionsUnlockerLevel } = getConfig();
    if (trainerPokedex.length === 0) {
        return {
            "variantsNumber": "",
            "maxVariants": "",
            "variantsPercent": ""
        }
    }

    const trainerUnlockedUltimateEvolutions = [];
    const trainerLockedUltimateEvolutions = [];
    Object.entries(ultimateEvolutions).forEach(([region, value]) => {
        if ((trainerLevel >= regionUltimateEvolutionsUnlockerLevel) && trainerRegions.some(trainerRegion => trainerRegion === region)) {
            trainerUnlockedUltimateEvolutions.push(...value);
        } else {
            trainerLockedUltimateEvolutions.push(...value);
        }
    });

    let variantsNumber = 0;
    let maxVariants = 0;
    trainerPokedex.forEach(pokemon => {
        pokemon.variants.forEach(({img}) => {
            maxVariants += 1;
            if (trainerUnlockedUltimateEvolutions.some((mod) => img.includes(mod))) {
                variantsNumber += trainerVariants.includes(img) ? 1 : 0;
            } else if (!trainerLockedUltimateEvolutions.some((mod) => img.includes(mod))) {
                variantsNumber += trainerVariants.includes(img) ? 1 : 0;
            }
        });
    });

    return {
        variantsNumber,
        maxVariants,
        variantsPercent: Math.floor(variantsNumber / maxVariants * 100)
    };
};

const getLastUuid = () => getSeed(new Date(), 0).seed.toString();

const getPokemonFromSeed = (pokedex, ratesPokemons, seed) => {
    const [{ region }] = pokedex;
    const uuid = seed.toString();

    let cachePokemon = getCacheForRegion(region)[uuid];
    if (!cachePokemon) {
        const random = seedrandom(seed)();
        const rd = Math.floor(random * ratesPokemons.sum);

        let rate = null;
        for (let j = 0; j < ratesPokemons.pokemons.length; j++) {
            if (ratesPokemons.pokemons[j].max <= rd) {
                break;
            }
            rate = ratesPokemons.pokemons[j];
        }

        cachePokemon = pokedex.find(pokemon => pokemon.id === rate.id);
        getCacheForRegion(region)[uuid] = cachePokemon;
    }

    return cachePokemon;
};

const getVariantInfo = (trainerRegions, trainerVariants, pokemon, variantsPercent, trainerLevel, parentImg = "") => {
    const {regionUltimateEvolutionsUnlockerLevel} = getConfig();
    const variant = {
        img: pokemon.img,
        availableVariants: 0,
        caughtVariants: 0,
        mod: null
    }

    if (pokemon.status !== "caught") {
        return variant;
    }

    const { ultimateEvolutions, rareSkins, baseUltimatesRate, raresRates } = getConfig();
    variant.caughtVariants = trainerVariants.filter(trainerVariant => trainerVariant.includes(`/${pokemon.id}-`)).length;

    const trainerUnlockedUltimateEvolutions = [];
    const trainerLockedUltimateEvolutions = [];

    Object.entries(ultimateEvolutions).forEach(([region, value]) => {
        if ((trainerLevel >= regionUltimateEvolutionsUnlockerLevel) && trainerRegions.some(trainerRegion => trainerRegion === region)) {
            trainerUnlockedUltimateEvolutions.push(...value);
        } else {
            trainerLockedUltimateEvolutions.push(...value);
        }
    });

    const trainerUltimateEvolutions = [
        ...trainerUnlockedUltimateEvolutions,
        ...trainerLockedUltimateEvolutions
    ];

    const random = seedrandom(pokemon.uuid);

    // Mega / gigamax
    const ultimates = pokemon.variants.filter(({img}) => trainerUnlockedUltimateEvolutions.some(mod => img.includes(mod)));
    const ultimatesRate = Math.min(baseUltimatesRate + variantsPercent, 50);
    variant.availableVariants += ultimates.length;
    if (ultimates.length && Math.floor(random() * (100 / ultimatesRate)) === 0) {
        if (!variant.mod) {
            Object.assign(variant, ultimates[Math.floor(random() * ultimates.length)]);
            variant.mod = "ultimates";
        }
    }

    // Alternates rare skins : Pikachu
    const rares = pokemon.variants.filter(({img}) => rareSkins.includes(pokemon.id) &&
        !trainerUltimateEvolutions.some(mod => img.includes(mod)));
    variant.availableVariants += rares.length;
    if (rares.length && Math.floor(random() * (100 / raresRates)) === 0) {
        if (!variant.mod) {
            Object.assign(variant, rares[Math.floor(random() * rares.length)]);
            variant.mod = "skins";
        }
    }

    // Other same rate as main appearance
    const variants = pokemon.variants.filter(({img}) => !rareSkins.includes(pokemon.id) &&
        !trainerUltimateEvolutions.some(mod => img.includes(mod)));
    variant.availableVariants += variants.length;
    if (variants.length) {
        if (!variant.mod) {
            if (pokemon.parentImg === parentImg) {
                // Keep main form
            } else if (variants.some(form => form.parentImg === parentImg)) {
                Object.assign(variant, variants.find(form => form.parentImg === parentImg));
            } else {
                const useVariant = variants[Math.floor(random() * (variants.length + 1))];
                if (useVariant) {
                    Object.assign(variant, useVariant);
                }
            }

            variant.mod = "other";
        }
    }

    return variant;
};

const getLevel = ({uuid, minLevel, maxLevel, isLegendary, isMythical, mod}, trainerLevel) => {
    const {maxGameLevel} = getConfig();

    let useMinLevel;
    let useMaxLevel;

    if (trainerLevel < minLevel) {
        useMinLevel = minLevel;
        useMaxLevel = Math.min(minLevel + (isLegendary || isMythical ? 0 : 2), maxLevel);
    } else if (trainerLevel > maxLevel) {
        useMinLevel = maxLevel;
        useMaxLevel = maxLevel;
    } else {
        useMinLevel = Math.max(trainerLevel - 2, minLevel);
        useMaxLevel = Math.min(trainerLevel + 10, maxLevel);
    }

    let bonusUltimate = 0;
    if (mod === "ultimates") {
        bonusUltimate = 10;
    }

    const random = seedrandom(uuid);
    const level = Math.min(Math.floor(random() * (useMaxLevel - useMinLevel)) + useMinLevel + bonusUltimate, maxGameLevel);
    const isOverTrainerLevel = level > trainerLevel + 10;
    return {level, isOverTrainerLevel};
};

const shouldEvolve = (trainerStatsPokedex, trainerVariants, pokemon, regions, currentRegion, variantsPercent, trainerLevel) => {
    const { ultimateEvolutions } = getConfig();
    const count = getCount(trainerStatsPokedex, pokemon.id);

    const chainEvolution = getChainEvolution(pokemon.chain, regions, currentRegion);
    const nextFormId = pokemon.form + 1;
    const regionChainEvolution = chainEvolution.filter(({ region }) => region === currentRegion);

    const possiblesPokemon = selectEvolutionCandidates(pokemon, regionChainEvolution.filter(({ form, minLevel }) => form === nextFormId && pokemon.level >= minLevel));

    const ultimates = Object.values(ultimateEvolutions).flatMap((ultimate) => ultimate);

    let evolvePokemon = null;
    if (pokemon.mod !== "ultimates") {
        evolvePokemon = possiblesPokemon[Math.floor(Math.random() * possiblesPokemon.length)];
        if (evolvePokemon) {
            const statusPokemon = {
                "uuid": `${pokemon.uuid}.${nextFormId}`,
                ...evolvePokemon,
                "variants": evolvePokemon.variants.filter(({img}) => !ultimates.some((ultimate) => img.includes(ultimate))),
                "status": getStatus(trainerStatsPokedex, evolvePokemon.id),
            };
            const variantPokemon = {
                ...statusPokemon,
                ...getVariantInfo(regions, trainerVariants, statusPokemon, variantsPercent, trainerLevel, pokemon.img)
            };
            const levelPokemon = {
                ...variantPokemon,
                ...getLevel({
                    ...variantPokemon,
                    "maxLevel": trainerLevel
                }, trainerLevel)
            };
            evolvePokemon = {
                ...levelPokemon,
                "evolveInfo": shouldEvolve(trainerStatsPokedex, trainerVariants, levelPokemon, regions, currentRegion, variantsPercent, trainerLevel)
            };
        }
    }

    return {
        "result": evolvePokemon && pokemon.level >= evolvePokemon.minLevel,
        count,
        pokemon,
        evolvePokemon,
        "regionChainEvolution": regionChainEvolution.map((evolution) => ({
            ...evolution,
            "status": getStatus(trainerStatsPokedex, evolution.id),
            "evolveInfo": {
                "count": getCount(trainerStatsPokedex, evolution.id),
                "evolvePokemon": {}
            }
        }))
    };
};

const generateEncounters = (pokedex, trainerAllCaught, trainerStatsPokedex, trainerVariants, regions, currentRegion, variantsPercent, trainerLevel) => {
    if (pokedex.length === 0) {
        return []
    }

    const trainerRegionCaught = trainerAllCaught[currentRegion] || {};

    const { maxDisplayPokemon } = getConfig();
    const ratesPokemons = getSumRatesPokemons(pokedex);

    const selectedPokemon = [];

    const today = new Date();

    for (let i = 0; i < maxDisplayPokemon; i++) {
        const { seed } = getSeed(today, i);
        const uuid = seed.toString();

        const pokemon = getPokemonFromSeed(pokedex, ratesPokemons, seed);

        if (!trainerRegionCaught[uuid] || trainerRegionCaught[uuid].retry) {
            const statusPokemon = {
                uuid,
                ...pokemon,
                "status": getStatus(trainerStatsPokedex, pokemon.id),
            };
            const variantPokemon = {
                ...statusPokemon,
                ...getVariantInfo(regions, trainerVariants, statusPokemon, variantsPercent, trainerLevel)
            };
            const levelPokemon = {
                ...variantPokemon,
                ...getLevel(variantPokemon, trainerLevel)
            };
            const evolvePokemon = {
                ...levelPokemon,
                "evolveInfo": shouldEvolve(trainerStatsPokedex, trainerVariants, variantPokemon, regions, currentRegion, variantsPercent, trainerLevel)
            };
            selectedPokemon.push(evolvePokemon);
        }
    }

    return selectedPokemon;
};

const generateSafariEncounter = (trainerAllCaught, trainerStatsPokedex, trainerVariants, regions, trainerLevel) => {
    const uuid = getSafariDailyUuid();
    const dailyCatch = trainerAllCaught[SAFARI_REGION]?.[uuid];
    if (dailyCatch && !dailyCatch.retry) {
        return [];
    }

    const pokemonAcrossRegions = regionalNames.flatMap(region => getPokedex(region));
    const pokemon = selectSafariPokemon(pokemonAcrossRegions, trainerStatsPokedex, dailyCatch?.retry, seedrandom(uuid)());
    if (!pokemon) {
        return [];
    }

    const statusPokemon = {
        uuid,
        ...pokemon,
        region: SAFARI_REGION,
        status: getStatus(trainerStatsPokedex, pokemon.id)
    };
    const variantPokemon = {
        ...statusPokemon,
        ...getVariantInfo(regions, trainerVariants, statusPokemon, 0, trainerLevel)
    };
    const levelCap = trainerLevel + 10;
    const levelPokemon = {
        ...variantPokemon,
        ...getLevel({
            ...variantPokemon,
            minLevel: Math.min(variantPokemon.minLevel, levelCap),
            maxLevel: Math.min(variantPokemon.maxLevel, levelCap)
        }, trainerLevel)
    };

    return [
        {
            ...levelPokemon,
            evolveInfo: shouldEvolve(trainerStatsPokedex, trainerVariants, levelPokemon, regions, SAFARI_REGION, 0, trainerLevel)
        }
    ];
};

const getNextUncaughtEncounters = (pokedex, trainerStatsPokedex, limit, trainerVariants, regions, currentRegion, variantsPercent, trainerLevel) => {
    if (!pokedex.length || limit <= 0) {
        return [];
    }

    const ratesPokemons = getSumRatesPokemons(pokedex);
    const today = new Date();
    const pokemons = [];
    const maxScan = 7 * 24 * 60;
    let i = 0;
    do {
        const { seed, date } = getSeed(today, -i);
        const pokemon = getPokemonFromSeed(pokedex, ratesPokemons, seed);
        i += 1;
        const uuid = seed.toString();

        const statusPokemon = {
            ...pokemon,
            uuid,
            "status": getStatus(trainerStatsPokedex, pokemon.id),
        }
        const variantPokemon = {
            ...statusPokemon,
            ...getVariantInfo(regions, trainerVariants, statusPokemon, variantsPercent, trainerLevel)
        }
        const evolvePokemon = {
            ...variantPokemon,
            "evolveInfo": shouldEvolve(trainerStatsPokedex, trainerVariants, variantPokemon, regions, currentRegion, variantsPercent, trainerLevel)
        }

        const {status, evolveInfo, img} = evolvePokemon;
        if (status !== "caught" ||
            evolveInfo.regionChainEvolution.some((evolution) => evolution.status !== "caught") ||
            (img.includes("-") && !trainerVariants.includes(img))) {
            pokemons.push({
                date,
                ...evolvePokemon,
                "status": "view"
            })
        }
    } while (pokemons.length < limit && i < maxScan);

    return pokemons;
};

const getPokedexRarity = (pokedex) => {
    const ratesPokemons = getSumRatesPokemons(pokedex);
    return pokedex.map(pokemon => {
        const rarity = ratesPokemons.pokemons.find(({ id }) => id === pokemon.id);
        return {
            ...pokemon,
            "status": "view",
            "rarity": (rarity.max - rarity.min) / ratesPokemons.sum * 100
        }
    }).sort((a, b) => b.rarity - a.rarity);
};

const hasAllPokemonType = (pokedex, trainerStatsPokemon, type) => {
    const availableTypePokemon = pokedex.filter(pokemon => pokemon.type1 === type || pokemon.type2 === type);

    let count = 0;

    for (let i = 0; i < availableTypePokemon.length; i++) {
        const pokemon = availableTypePokemon[i];
        const isCaught = getStatus(trainerStatsPokemon, pokemon.id) === "caught";
        if (isCaught) {
            count += 1;
        }
    }

    return {
        "result": availableTypePokemon.length > 0 && count === availableTypePokemon.length,
        type,
        count,
        "total": availableTypePokemon.length,
        "caughtPercent": availableTypePokemon.length ? Math.floor(count / availableTypePokemon.length * 100) : 0,
    };
};

export { getLastUuid, getTrainerPokedex, getTrainerVariants, generateEncounters, generateSafariEncounter, getNextUncaughtEncounters, getPokedexRarity, hasAllPokemonType, shouldEvolve };
