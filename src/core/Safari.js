export const SAFARI_REGION = "Safari";

export const SAFARI_UNAVAILABLE_FEATURES = [
    { key: "team", label: "Équipes" },
    { key: "pokedex", label: "Pokédex" },
    { key: "pokedexPlus", label: "Pokédex+" },
    { key: "rewards", label: "Badges" },
    { key: "pokeradar", label: "Pokéradar" },
    { key: "pokamera", label: "Pokamera" },
];

export const getSafariDailyUuid = (date = new Date()) => {
    const year = date.getFullYear();
    const monthValue = date.getMonth() + 1;
    const dayValue = date.getDate();
    const month = monthValue < 10 ? `0${monthValue}` : `${monthValue}`;
    const day = dayValue < 10 ? `0${dayValue}` : `${dayValue}`;
    return `safari-${year}-${month}-${day}`;
};

export const getSafariProgress = (pokedexes, trainerVariants, unlockerRate) => {
    const caughtVariants = new Set(trainerVariants);
    const regionProgress = pokedexes.map((pokedex, index) => {
        const region = pokedex[0]?.region || `Région ${index + 1}`;
        const forms = pokedex.flatMap(({variants = []}) => variants.map(({img}) => img));
        const caughtForms = forms.filter((img) => caughtVariants.has(img)).length;
        const maxForms = forms.length;
        const caughtPercent = maxForms ? Math.floor(caughtForms / maxForms * 100) : 0;

        return {
            region,
            caughtForms,
            maxForms,
            caughtPercent,
            unlocked: maxForms > 0 && caughtPercent >= unlockerRate
        };
    });
    const caughtForms = regionProgress.reduce((total, region) => total + region.caughtForms, 0);
    const maxForms = regionProgress.reduce((total, region) => total + region.maxForms, 0);
    const caughtPercent = maxForms ? Math.floor(caughtForms / maxForms * 100) : 0;

    return {
        caughtForms,
        maxForms,
        caughtPercent,
        regionProgress,
        unlocked: regionProgress.length > 0 && regionProgress.every(({unlocked}) => unlocked)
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
