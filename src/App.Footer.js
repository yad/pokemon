import { changeRegion, getHomeConfig, home, showSaveError } from "./App.fn";
import { SAFARI_REGION, SAFARI_UNAVAILABLE_FEATURES } from "./core";
import { shouldRefreshRegionEncounters } from "./AppNavigation.mjs";

const getCurrentPage = (pageParam, routePage) => {
    const fallback = pageParam || routePage;
    if (typeof window === "undefined") {
        return fallback;
    }
    const segments = window.location.pathname.split("/").filter(Boolean);
    if (segments[0] === "jeu") {
        return segments[3] || fallback;
    }
    if (segments.length >= 3) {
        return segments[2] || fallback;
    }
    return fallback;
};

const isSafariRegionNavigationDisabled = (region, currentPage, routes) => {
    if (region !== SAFARI_REGION) {
        return false;
    }
    return SAFARI_UNAVAILABLE_FEATURES.some(({key}) => routes[key]?.page === currentPage);
};

export const getFooter = (setters, states, routes, showRegionFooter = false) => {
    const { setSettings, setRegionUrl } = setters;
    const { settings, trainer, trainerAllCaught, trainerStatsPokedex, trainerVariants, route, regions, pageParam } = states;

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
        // L'URL peut changer avant le prochain rendu React : lire la page au clic évite de repartir vers Aventure.
        const currentPage = route.id === routes.noMorePokemons.id
            ? routes.encounters.page
            : getCurrentPage(pageParam, route.page);
        setRegionUrl(region, currentPage);
        if (shouldRefreshRegionEncounters(currentPage, route.id, routes)) {
            home(setters, routes, getHomeConfig(trainerAllCaught, trainerStatsPokedex, trainerVariants, newSettings));
        }
    };
    const [firstRegion] = regions;
    const currentPage = getCurrentPage(pageParam, route.page);
    const regionNavigationDisabled = isSafariRegionNavigationDisabled(settings.region, currentPage, routes);
    const first = {
        "action": !regionNavigationDisabled && firstRegion !== settings.region && (() => action(firstRegion)),
        "text": "<<"
    };
    const indexOfRegion = regions.indexOf(settings.region);
    const prevRegion = regions[indexOfRegion - 1];
    const prev = {
        "action": !regionNavigationDisabled && prevRegion && (() => action(prevRegion)),
        "text": "<"
    };
    const safariIndex = regions.indexOf(SAFARI_REGION);
    const lastAllowedIndex = currentPage === routes.pokedex.page && safariIndex >= 0
        ? safariIndex - 1
        : regions.length - 1;
    const nextRegion = regions[indexOfRegion + 1];
    const next = {
        "action": !regionNavigationDisabled && indexOfRegion < lastAllowedIndex && nextRegion && (() => action(nextRegion)),
        "text": ">"
    };
    const lastRegion = regions[lastAllowedIndex];
    const last = {
        "action": !regionNavigationDisabled && lastRegion && lastRegion !== settings.region && (() => action(lastRegion)),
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
