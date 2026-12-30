const getStatus = (pokemon, trainerStatsPokedex, trainerVariants) => {
    if (pokemon?.img?.includes("-")) {
        return trainerVariants.includes(pokemon.img) ? "caught" : "unk";
    }

    return trainerStatsPokedex[pokemon?.id]?.status ?? pokemon?.status ?? "unk";
};

const canSkipPokeball = (pokemon, trainerStatsPokedex = {}, trainerVariants = []) => {
    if (getStatus(pokemon, trainerStatsPokedex, trainerVariants) !== "caught") {
        return false;
    }

    const { evolveInfo } = pokemon;
    const hasUncaughtEvolution = evolveInfo?.regionChainEvolution?.some(evolution => getStatus(evolution, trainerStatsPokedex, trainerVariants) !== "caught") ||
        (evolveInfo?.evolvePokemon && getStatus(evolveInfo.evolvePokemon, trainerStatsPokedex, trainerVariants) !== "caught");
    return !hasUncaughtEvolution;
};

export { canSkipPokeball };
