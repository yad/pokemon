const REGIONAL_FORM_PATTERN = /-(?<region>alola|galar|hisui|paldea)(?:\.|-)/;

const getRegionalForm = (img = "") => {
    const match = img.match(REGIONAL_FORM_PATTERN);
    return match ? match.groups.region : null;
};

const selectEvolutionCandidates = (pokemon, possiblesPokemon) => {
    const regionalForm = getRegionalForm(pokemon.img);
    const matchingForm = possiblesPokemon.filter(({ evolutionRequiredRegion }) => evolutionRequiredRegion && evolutionRequiredRegion === regionalForm);

    if (matchingForm.length > 0) {
        return matchingForm;
    }

    return possiblesPokemon.filter(({ evolutionRequiredRegion }) => !evolutionRequiredRegion || evolutionRequiredRegion === regionalForm);
};

export { getRegionalForm, selectEvolutionCandidates };
