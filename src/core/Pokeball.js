const getStatus = (pokemon, trainerStatsPokedex) => (
    pokemon.status ?? trainerStatsPokedex[pokemon.id]?.status ?? "unk"
);

const canSkipPokeball = (pokemon, trainerStatsPokedex = {}) => {
    if (getStatus(pokemon, trainerStatsPokedex) !== "caught") {
        return false;
    }

    const { evolveInfo } = pokemon;
    const hasUncaughtEvolution = evolveInfo?.regionChainEvolution?.some(evolution => getStatus(evolution, trainerStatsPokedex) !== "caught") || (evolveInfo?.evolvePokemon && getStatus(evolveInfo.evolvePokemon, trainerStatsPokedex) !== "caught");
    return !hasUncaughtEvolution;
};

export { canSkipPokeball };
