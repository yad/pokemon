export const getRegionNavigationGuard = (region, regionParam, currentRegion) => (
    region !== regionParam || region !== currentRegion ? region : null
);
