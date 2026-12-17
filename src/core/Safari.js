export const SAFARI_REGION = "Safari";

export const getSafariDailyUuid = (date = new Date()) => {
    const year = date.getFullYear();
    const monthValue = date.getMonth() + 1;
    const dayValue = date.getDate();
    const month = monthValue < 10 ? `0${monthValue}` : `${monthValue}`;
    const day = dayValue < 10 ? `0${dayValue}` : `${dayValue}`;
    return `safari-${year}-${month}-${day}`;
};

export const getSafariProgress = (pokedexes, trainerVariants, unlockerRate) => {
    const specialForms = new Set();
    pokedexes.forEach(pokedex => pokedex.forEach(({variants = []}) => {
        variants.forEach(({img}) => {
            if (img.includes("-")) {
                specialForms.add(img);
            }
        });
    }));

    const caughtVariants = new Set(trainerVariants);
    const caughtForms = Array.from(specialForms).filter(img => caughtVariants.has(img)).length;
    const caughtPercent = specialForms.size ? Math.floor(caughtForms / specialForms.size * 100) : 0;

    return {
        caughtForms,
        maxForms: specialForms.size,
        caughtPercent,
        unlocked: specialForms.size > 0 && caughtPercent >= unlockerRate
    };
};

export const selectSafariPokemon = (pokemon, trainerStatsPokedex, retryId, randomValue) => {
    const uncaught = pokemon.filter(({id}) => (trainerStatsPokedex[id]?.status || "unk") !== "caught");
    const uncaughtPokemon = new Map(uncaught.map(entry => [entry.id, entry]));

    if (retryId) {
        return uncaughtPokemon.get(retryId);
    }

    const availablePokemon = Array.from(uncaughtPokemon.values());
    return availablePokemon[Math.floor(randomValue * availablePokemon.length)];
};
