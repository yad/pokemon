export const getRegionNavigationGuard = (region, regionParam, currentRegion) => (
    region !== regionParam || region !== currentRegion ? region : null
);

export const shouldRefreshRegionEncounters = (page, routeId, routes) => (
    page === routes.encounters.page || routeId === routes.noMorePokemons.id
);
