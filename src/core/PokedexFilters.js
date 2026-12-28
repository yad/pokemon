const normalizeText = value => String(value ?? '').
    normalize('NFD').
    replace(/[\u0300-\u036f]/g, '').
    toLowerCase().
    trim();

export const isVariantPokemon = pokemon => Boolean(pokemon?.modifier || pokemon?.mod || (pokemon?.img && pokemon.img.includes('-')));

export const getCaptureCount = (pokemon, trainerStatsPokedex = {}) => {
    const count = Number(trainerStatsPokedex?.[pokemon?.id]?.count ?? pokemon?.count ?? 0);
    return Number.isFinite(count) ? count : 0;
};

const getStatus = (pokemon, trainerStatsPokedex) => (
    pokemon?.status || trainerStatsPokedex?.[pokemon?.id]?.status || 'unk'
);

const isCaughtVariant = (pokemon, trainerVariants) => {
    if (!isVariantPokemon(pokemon)) {
        return false;
    }
    return trainerVariants.includes(pokemon.img) ||
        (pokemon.status === 'caught' && Boolean(pokemon.modifier));
};

const getRarity = pokemon => {
    if (Number.isFinite(pokemon.captureRate)) {
        return pokemon.captureRate;
    }
    if (Number.isFinite(pokemon.rate)) {
        return pokemon.rate;
    }
    return Number.MAX_SAFE_INTEGER;
};

export const filterAndSortPokemons = (
    pokemons,
    filters = {},
    trainerStatsPokedex = {},
    trainerVariants = [],
) => {
    const {
        search = '',
        type = 'all',
        region = 'all',
        status = 'all',
        variant = 'all',
        sort = 'id',
    } = filters;
    const query = normalizeText(search);
    const caughtVariants = new Set(trainerVariants);

    const filtered = pokemons.filter(pokemon => {
        const pokemonStatus = getStatus(pokemon, trainerStatsPokedex);
        const searchable = normalizeText([
            pokemon.name,
            pokemon.id,
            String(pokemon.id ?? '').padStart(3, '0'),
            pokemon.modifier,
            pokemon.region,
        ].filter(value => value || value === 0).join(' '));
        const variantPokemon = isVariantPokemon(pokemon);
        const caughtVariant = caughtVariants.has(pokemon.img) || isCaughtVariant(pokemon, trainerVariants);

        if (query && !searchable.includes(query)) {
            return false;
        }
        if (type !== 'all' && pokemon.type1 !== type && pokemon.type2 !== type) {
            return false;
        }
        if (region !== 'all' && pokemon.region !== region) {
            return false;
        }
        if (status !== 'all' && pokemonStatus !== status) {
            return false;
        }
        if (variant === 'base' && variantPokemon) {
            return false;
        }
        if (variant === 'variants' && !variantPokemon) {
            return false;
        }
        if (variant === 'caught' && !caughtVariant) {
            return false;
        }
        if (variant === 'missing' && (!variantPokemon || caughtVariant)) {
            return false;
        }
        return true;
    });

    return filtered.sort((a, b) => {
        if (sort === 'name') {
            return String(a.name).localeCompare(String(b.name), 'fr') || a.id - b.id;
        }
        if (sort === 'captures') {
            return getCaptureCount(b, trainerStatsPokedex) - getCaptureCount(a, trainerStatsPokedex) ||
                a.id - b.id || String(a.name).localeCompare(String(b.name), 'fr');
        }
        if (sort === 'rarity') {
            return getRarity(a) - getRarity(b) || a.id - b.id;
        }
        return a.id - b.id || String(a.img).localeCompare(String(b.img));
    });
};

export const getPokedexFilterOptions = (pokemons, catalog = {}) => {
    const regions = new Set(catalog.regions || []);
    const types = new Set(Object.keys(catalog.types || {}).filter(type => !['unknown', 'shadow'].includes(type)));
    pokemons.forEach(pokemon => {
        if (pokemon.region) {
            regions.add(pokemon.region);
        }
        [pokemon.type1, pokemon.type2].filter(Boolean).forEach(type => types.add(type));
    });

    return {
        regions: [...regions].sort((a, b) => a.localeCompare(b, 'fr')),
        types: [...types].sort(),
    };
};
