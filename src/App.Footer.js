import { changeRegion, getHomeConfig, home, showSaveError } from "./App.fn";

export const getFooter = (setters, states, routes, showRegionFooter = false) => {
    const { setSettings, setRegionUrl } = setters;
    const { settings, trainer, trainerAllCaught, trainerStatsPokedex, trainerVariants, route, regions } = states;

    if (
        !showRegionFooter &&
        route.page !== routes.encounters.page &&
        route.id !== routes.noMorePokemons.id
    ) {
        return null;
    }

    const action = (region) => {
        const newSettings = changeRegion(trainer, setSettings, settings, region);
        if (newSettings.saveError) {
            showSaveError(setters, states, routes);
            return;
        }
        setRegionUrl(region);
        if (route.page === routes.encounters.page || route.id === routes.noMorePokemons.id) {
            home(setters, routes, getHomeConfig(trainerAllCaught, trainerStatsPokedex, trainerVariants, newSettings));
        }
    };
    const [firstRegion] = regions;
    const first = {
        "action": firstRegion !== settings.region && (() => action(firstRegion)),
        "text": "<<"
    };
    const indexOfRegion = regions.indexOf(settings.region);
    const prevRegion = regions[indexOfRegion - 1];
    const prev = {
        "action": prevRegion && (() => action(prevRegion)),
        "text": "<"
    };
    const nextRegion = regions[indexOfRegion + 1];
    const next = {
        "action": nextRegion && (() => action(nextRegion)),
        "text": ">"
    };
    const lastRegion = regions[regions.length - 1];
    const last = {
        "action": lastRegion !== settings.region && (() => action(lastRegion)),
        "text": ">>"
    };

    return {
        first,
        prev,
        "text": settings.region,
        next,
        last
    };
};
