import { changeRegion, home } from "./App.fn";

export const getFooter = (setters, states, routes) => {
    const { setSettings, setPokedexPagination } = setters;
    const { settings, pokedexPagination, trainer, trainerAllCaught, trainerStatsPokedex, trainerVariants, route, regions, trainerPokedex } = states;

    if (route.page === routes.encounters.page) {
        const action = (region) => {
            changeRegion(trainer, setSettings, settings, region);
            home(setters, routes, [trainerAllCaught, trainerStatsPokedex, trainerVariants, region]);
        };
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
        return {
            prev,
            next,
            "text": settings.region
        };
    }

    if (route.page === routes.pokedex.page) {
        const { index, pagination } = pokedexPagination;
        const maxPokemonPerPokedexPages = Math.floor((window.innerHeight - 64 - 64) / 82);
        const maxPages = Math.ceil(trainerPokedex.length / maxPokemonPerPokedexPages);

        if (index === 0 && pagination.length === 0) {
            const newPagination = trainerPokedex.filter((pokemon, idx) => idx >= maxPokemonPerPokedexPages * index && idx < maxPokemonPerPokedexPages * (index + 1));
            setPokedexPagination({
                index,
                "pagination": newPagination
            });
        } else {
            const prevPagination = trainerPokedex.filter((pokemon, idx) => idx >= maxPokemonPerPokedexPages * (index - 1) && idx < maxPokemonPerPokedexPages * (index));
            const prev = {
                "action": (index > 0) && (() => setPokedexPagination({
                    "index": index - 1,
                    "pagination": prevPagination
                })),
                "text": "<"
            }
            const nextPagination = trainerPokedex.filter((pokemon, idx) => idx >= maxPokemonPerPokedexPages * (index + 1) && idx < maxPokemonPerPokedexPages * (index + 2));
            const next = {
                "action": (index < maxPages - 1) && (() => setPokedexPagination({
                    "index": index + 1,
                    "pagination": nextPagination
                })),
                "text": ">"
            }
            const text = `${index + 1}/${maxPages}`;
            return {
                prev,
                next,
                text
            };
        }
    }

    return null;
};