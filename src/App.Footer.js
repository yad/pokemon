import { changeRegion, home } from "./App.fn";
import { getPokedexRarity, getConfig, getLevelFromXp } from "./core";

export const getFooter = (setters, states, routes) => {
    const { setSettings, setListPagination, setRegionUrl } = setters;
    const { settings, listPagination, trainer, trainerAllCaught, trainerStatsPokedex, trainerVariants, route, regions, trainerPokedex } = states;

    if (
        route.page === routes.encounters.page ||
        route.id === routes.noMorePokemons.id
    ) {
        const action = (region) => {
            changeRegion(trainer, setSettings, settings, region);
            setRegionUrl(region);
            const trainerRegionXp = (settings.levels && settings.levels[region]) || 0;
            const { level } = getLevelFromXp(trainerRegionXp);
            home(setters, routes, [trainerAllCaught, trainerStatsPokedex, trainerVariants, region, states.variantsPercent, level, settings.levels]);
        };
        const [firstRegion] = regions;
        const first = {
            "action": firstRegion !== settings.region && (() => action(firstRegion)),
            "text": "<<"
        }
        const indexOfRegion = regions.indexOf(settings.region);
        const prevRegion = regions[indexOfRegion - 1];
        const prev = {
            "action": prevRegion && (() => action(prevRegion)),
            "text": "<"
        }
        const nextRegion = regions[indexOfRegion + 1];
        const next = {
            "action": nextRegion && (() => action(nextRegion)),
            "text": ">"
        }
        const lastRegion = regions[regions.length - 1];
        const last = {
            "action": lastRegion !== settings.region && (() => action(lastRegion)),
            "text": ">>"
        }
        return {
            first,
            prev,
            "text": settings.region,
            next,
            last
        };
    }

    if ([routes.pokedex.page, routes.pokedexPlus.page, routes.rarity.page].includes(route.page)) {
        const { ultimateEvolutions, regionUltimateEvolutionsUnlockerLevel } = getConfig();
        const trainerRegionXp = (settings.levels && settings.levels[settings.region]) || 0;
        const {level: trainerLevel} = getLevelFromXp(trainerRegionXp);

        const trainerUnlockedUltimateEvolutions = [];
        const trainerLockedUltimateEvolutions = [];

        Object.entries(ultimateEvolutions).forEach(([region, value]) => {
            if ((trainerLevel >= regionUltimateEvolutionsUnlockerLevel) && states.regions.some(trainerRegion => trainerRegion === region)) {
                trainerUnlockedUltimateEvolutions.push(...value);
            } else {
                trainerLockedUltimateEvolutions.push(...value);
            }
        });

        const collections = {
            [routes.pokedex.page]: () => trainerPokedex,
            [routes.pokedexPlus.page]: () => trainerPokedex.flatMap(pokemon => [
                pokemon,
                ...pokemon.variants.
                    filter((variant) => !trainerLockedUltimateEvolutions.some(mod => variant.img.includes(mod))).
                    map(variant => ({
                        ...pokemon,
                        ...variant,
                        "status": states.trainerVariants.includes(variant.img) ? "caught" : "unk",
                        "mod": trainerUnlockedUltimateEvolutions.some(mod => variant.img.includes(mod)) ? "ultimates" : ""
                    }))
            ]),
            [routes.rarity.page]: () => getPokedexRarity(states.pokedex),
        };
        const collection = collections[route.page]();
        const { index, pagination } = listPagination;
        const maxPokemonPerPokedexPages = Math.floor((window.innerHeight - 64 - 64 - 8) / 70);
        const maxPages = Math.ceil(collection.length / maxPokemonPerPokedexPages);

        if (index === 0 && pagination.length === 0 && collection.length > 0) {
            const newPagination = collection.filter((pokemon, idx) => idx >= maxPokemonPerPokedexPages * index && idx < maxPokemonPerPokedexPages * (index + 1));
            setListPagination({
                index,
                "pagination": newPagination
            });
        } else {
            const firstPagination = collection.filter((pokemon, idx) => idx < maxPokemonPerPokedexPages);
            const first = {
                "action": (index > 0) && (() => setListPagination({
                    "index": 0,
                    "pagination": firstPagination
                })),
                "text": "<<"
            }
            const prevPagination = collection.filter((pokemon, idx) => idx >= maxPokemonPerPokedexPages * (index - 1) && idx < maxPokemonPerPokedexPages * (index));
            const prev = {
                "action": (index > 0) && (() => setListPagination({
                    "index": index - 1,
                    "pagination": prevPagination
                })),
                "text": "<"
            }
            const nextPagination = collection.filter((pokemon, idx) => idx >= maxPokemonPerPokedexPages * (index + 1) && idx < maxPokemonPerPokedexPages * (index + 2));
            const next = {
                "action": (index < maxPages - 1) && (() => setListPagination({
                    "index": index + 1,
                    "pagination": nextPagination
                })),
                "text": ">"
            }
            const lastPagination = collection.filter((pokemon, idx) => idx >= maxPokemonPerPokedexPages * (maxPages - 1) && idx < maxPokemonPerPokedexPages * (maxPages));
            const last = {
                "action": (index < maxPages - 1) && (() => setListPagination({
                    "index": maxPages - 1,
                    "pagination": lastPagination
                })),
                "text": ">>"
            }
            const text = `${index + 1}/${maxPages}`;
            return {
                first,
                prev,
                text,
                next,
                last
            };
        }
    }

    return null;
};
