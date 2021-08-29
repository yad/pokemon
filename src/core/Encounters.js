import { getPokedex } from ".";

const getEncounters = (allCatch) => getPokedex().
    filter(pkmn => pkmn.id < 10).
    map(pkmn => ({...pkmn, isCatch: allCatch[pkmn.id]}));

export {getEncounters};
