import pokedexIndex from './pokedex/index.json';
import { getPokedex } from './Pokedex';

const getRegionalPokedex = pokemon => {
    if (pokemon.region && pokemon.region !== 'Safari') {
        const regionalPokedex = getPokedex(pokemon.region);
        if (regionalPokedex.length) {
            return regionalPokedex;
        }
    }

    return pokedexIndex.regions.flatMap(region => getPokedex(region));
};

export const getPokemonDetails = ({
    pokemon,
    trainerStatsPokedex = {},
    trainerVariants = [],
}) => {
    const stats = trainerStatsPokedex || {};
    const caughtVariants = new Set(trainerVariants || []);
    const regionalPokedex = getRegionalPokedex(pokemon);
    const chain = regionalPokedex.filter(entry => String(entry.chain) === String(pokemon.chain));
    const uniqueChain = chain.filter((entry, index, entries) => entries.findIndex(candidate => (
        candidate.region === entry.region && candidate.img === entry.img
    )) === index);
    const sortedChain = uniqueChain.sort((a, b) => a.form - b.form || a.id - b.id);

    const evolutionChain = sortedChain.map(entry => ({
        ...entry,
        status: stats[entry.id]?.status || 'unk',
        isCurrent: entry.id === pokemon.id && entry.img === pokemon.img,
    }));

    const variants = (pokemon.variants || []).map(variant => ({
        ...variant,
        caught: caughtVariants.has(variant.img),
    }));
    const captureCount = Number(stats[pokemon.id]?.count ?? 0);

    return {
        captureCount: Number.isFinite(captureCount) ? captureCount : 0,
        level: pokemon.level ?? null,
        minLevel: pokemon.minLevel ?? null,
        maxLevel: pokemon.maxLevel ?? null,
        evolutionChain,
        variants,
        caughtVariantsCount: variants.filter(({ caught }) => caught).length,
        totalVariantsCount: variants.length,
    };
};
