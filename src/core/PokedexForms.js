export const isVariantPokemon = pokemon => Boolean(pokemon?.modifier || pokemon?.mod || (pokemon?.img && pokemon.img.includes('-')));

// Pokédex+ : chaque Pokémon est suivi de ses variants, puis de ses Méga, puis de ses Gigamax.
const getFormRank = ({ img = '' }, base) => {
    if (img === base.img) {
        return 0;
    }
    if (img.includes('-gmax')) {
        return 3;
    }
    return img.includes('-mega') || img.includes('-primal') ? 2 : 1;
};

// Les entrées arrivent dans l'ordre du Pokédex régional, qui est conservé.
export const groupPokedexForms = entries => entries.flatMap(({ base, forms }) => (
    [...forms].sort((a, b) => getFormRank(a, base) - getFormRank(b, base))
));
