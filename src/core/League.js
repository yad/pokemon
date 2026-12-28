import leagueData from "./league.json";
import pokedexIndex from "./pokedex/index.json";
import { getPokedex } from "./Pokedex";

const LEAGUE_TEAM_SIZE = 6;
const toKey = (img) => img.replace((/^img\//), "").replace(/\.(?:png|webp)$/, "");

// Les équipes de la Ligue peuvent contenir des Pokémon originaires d'une autre
// région. On résout donc leurs identifiants dans tous les Pokédex, en privilégiant
// l'entrée de la région du défi pour conserver ses types et ses images.
const pokemonById = new Map();
const variantsById = new Map();
pokedexIndex.regions.forEach((region) => {
    getPokedex(region).forEach((pokemon) => {
        if (!pokemonById.has(pokemon.id)) {
            pokemonById.set(pokemon.id, pokemon);
        }
        if (!variantsById.has(pokemon.id)) {
            variantsById.set(pokemon.id, new Map());
        }
        (pokemon.variants || []).forEach((variant) => {
            if (variant.modifier && !variantsById.get(pokemon.id).has(variant.modifier)) {
                variantsById.get(pokemon.id).set(variant.modifier, variant);
            }
        });
    });
});

const findVariant = (pokemon, modifier) => {
    const regionalVariant = pokemon.variants?.find((variant) => variant.modifier === modifier);
    return regionalVariant || variantsById.get(pokemon.id)?.get(modifier);
};

const challenges = new Map();

const getLeagueChallenge = (region) => {
    if (challenges.has(region)) {
        return challenges.get(region);
    }

    const opponents = leagueData[region];
    if (!opponents) {
        challenges.set(region, null);
        return null;
    }

    const regionalPokedex = getPokedex(region);
    const challenge = opponents.map((opponent) => {
        const missing = [];
        const team = opponent.team.map((entry) => {
            const pokemon = regionalPokedex.find(({ id }) => id === entry.id) || pokemonById.get(entry.id);
            if (!pokemon) {
                missing.push(entry.name);
                return null;
            }

            const variant = entry.variant ? findVariant(pokemon, entry.variant) : null;
            if (entry.variant && !variant) {
                missing.push(`${entry.name} (${entry.variant})`);
                return null;
            }

            const baseName = entry.name || pokemon.name;
            const img = variant?.img || pokemon.img;
            const key = toKey(img);
            return {
                ...pokemon,
                name: variant ? `${baseName} (${variant.modifier || "Variante"})` : baseName,
                img,
                key,
                baseKey: toKey(pokemon.img),
                region: pokemon.region || region,
                ...(variant ? { variant: variant.modifier } : {}),
            };
        }).filter(Boolean);
        const keys = team.map(({ key }) => key);
        const duplicateKeys = keys.filter((key, index) => keys.indexOf(key) !== index);

        return { ...opponent, team, missing, duplicateKeys };
    });

    challenges.set(region, challenge);
    return challenge;
};

const isLeagueChallengeValid = (challenge) => {
    if (!challenge?.length) {
        return false;
    }
    return challenge.every((opponent) => (
        opponent.missing.length === 0 &&
        opponent.duplicateKeys.length === 0 &&
        opponent.team.length === LEAGUE_TEAM_SIZE
    ));
};

export { LEAGUE_TEAM_SIZE, getLeagueChallenge, isLeagueChallengeValid };
