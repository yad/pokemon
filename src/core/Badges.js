import pokedexIndex from "./pokedex/index.json";
import { hasAllPokemonType } from "./Encounters";
import { getTypeLabel } from "./Types";

const { badges } = pokedexIndex;

const getBadgeForTypeRegion = (type, region) => badges.
    find(({ characterType, characterRegion }) => characterType === type && characterRegion === region);

const hasBadgesForRegion = (region) => badges.
    some(({ characterRegion }) => characterRegion === region);

const getBadgeMessage = (type, champion) => {
    const message = `Félicitations ! Tu as capturé tous les Pokémon de type ${getTypeLabel(type)} !`;
    return champion ? `${message}\nmoi ${champion.characterName} te remets le ${champion.badgeLabel} !` : message;
};

const getBadgesForRegion = (pokedex, trainerStatsPokedex, region) => badges.
    filter(({ characterRegion }) => characterRegion === region).
    map(({ characterCode, characterName, characterType, badgeLabel, badgeCode }) => {
        const progress = hasAllPokemonType(pokedex, trainerStatsPokedex, characterType);
        return {
            "id": characterName,
            "img": `/img/characters/${characterCode}.webp`,
            "icon": `/img/badges/${badgeCode}.webp`,
            "name": badgeLabel,
            badgeLabel,
            characterName,
            badgeCode,
            isBadge: true,
            region,
            type1: characterType,
            type2: characterType,
            typeLabel: getTypeLabel(characterType),
            "status": progress.result ? "caught" : "unk",
            "caughtNumber": progress.count,
            "maxCaught": progress.total,
            "caughtPercent": progress.caughtPercent,
        };
    });

export { getBadgeForTypeRegion, getBadgeMessage, getBadgesForRegion, hasBadgesForRegion };
