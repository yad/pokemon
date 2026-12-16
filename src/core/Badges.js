import pokedexIndex from "./pokedex/index.json";
const { badges } = pokedexIndex;
import {hasAllPokemonType} from ".";

const getBadgeForTypeRegion = (type, region) => badges.
    find(({characterType, characterRegion}) => characterType === type && characterRegion === region);

const getBadgesForRegion = (pokedex, trainerStatsPokedex, region) => badges.
    filter(({characterRegion}) => characterRegion === region).
    map(({characterCode, characterName, characterType, badgeLabel, badgeCode}) => ({
        "id": characterName,
        "img": `/img/characters/${characterCode}.png`,
        "icon": `/img/badges/${badgeCode}.png`,
        "name": badgeLabel,
        type1: characterType,
        type2: characterType,
        "status": hasAllPokemonType(pokedex, trainerStatsPokedex, characterType).result ? "caught" : "unk"
    }));

export {getBadgeForTypeRegion, getBadgesForRegion};