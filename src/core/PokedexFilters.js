const normalizeText = value => String(value ?? '').
    normalize('NFD').
    replace(/[\u0300-\u036f]/g, '').
    toLowerCase().
    trim();

export const isVariantPokemon = pokemon => Boolean(pokemon?.modifier || pokemon?.mod || (pokemon?.img && pokemon.img.includes('-')));

const getStatus = (pokemon, trainerStatsPokedex) => (
    pokemon?.status || trainerStatsPokedex?.[pokemon?.id]?.status || 'unk'
);

// Pokédex+ : formes normales, puis variants, puis Méga, puis Gigamax.
const getFormRank = ({ img = '' }, base) => {
    if (img === base.img) {
        return 0;
    }
    if (img.includes('-gmax')) {
        return 3;
    }
    return img.includes('-mega') || img.includes('-primal') ? 2 : 1;
};

// Les entrées arrivent dans l'ordre du Pokédex régional : il est conservé dans chaque groupe.
export const groupPokedexForms = entries => {
    const groups = [[], [], [], []];
    entries.forEach(({ base, forms }) => {
        forms.forEach(form => groups[getFormRank(form, base)].push(form));
    });
    return groups.flat();
};

export const filterPokemons = (pokemons, filters = {}, trainerStatsPokedex = {}) => {
    const { search = '', type = 'all', status = 'all' } = filters;
    const query = normalizeText(search);

    return pokemons.filter(pokemon => {
        const searchable = normalizeText([
            pokemon.name,
            pokemon.id,
            String(pokemon.id ?? '').padStart(3, '0'),
            pokemon.modifier,
        ].filter(value => value || value === 0).join(' '));

        if (query && !searchable.includes(query)) {
            return false;
        }
        if (type !== 'all' && pokemon.type1 !== type && pokemon.type2 !== type) {
            return false;
        }
        return status === 'all' || getStatus(pokemon, trainerStatsPokedex) === status;
    });
};

export const getPokedexFilterOptions = (pokemons, catalog = {}) => {
    const types = new Set(Object.keys(catalog.types || {}).filter(type => !['unknown', 'shadow'].includes(type)));
    pokemons.forEach(pokemon => {
        [pokemon.type1, pokemon.type2].filter(Boolean).forEach(type => types.add(type));
    });

    return { types: [...types].sort() };
};
