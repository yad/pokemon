import { changeRegion, home } from "./App.fn";
import { getLevelFromXp } from "./core";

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
