import leagueData from "./league.json";
import pokedexIndex from "./pokedex/index.json";
import { getPokedex } from "./Pokedex";

const LEAGUE_TEAM_SIZE = 6;
const toKey = (img) => img.replace((/^img\//), "").replace(/\.(?:png|webp)$/, "");

// Les équipes de la Ligue peuvent contenir des Pokémon originaires d'une autre
// région. On résout donc leurs identifiants dans tous les Pokédex, en privilégiant
// l'entrée de la région du défi pour conserver ses types et ses images.
const pokemonById = new Map();
pokedexIndex.regions.forEach((region) => {
    getPokedex(region).forEach((pokemon) => {
        if (!pokemonById.has(pokemon.id)) {
            pokemonById.set(pokemon.id, pokemon);
        }
    });
});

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
            const key = toKey(pokemon.img);
            return {
                ...pokemon,
                name: entry.name || pokemon.name,
                key,
                baseKey: key,
                region: pokemon.region || region,
            };
        }).filter(Boolean);

        return { ...opponent, team, missing };
    });

    challenges.set(region, challenge);
    return challenge;
};

const isLeagueChallengeValid = (challenge) => {
    if (!challenge?.length) {
        return false;
    }
    return challenge.every((opponent) => opponent.missing.length === 0 && opponent.team.length === LEAGUE_TEAM_SIZE);
};

export { LEAGUE_TEAM_SIZE, getLeagueChallenge, isLeagueChallengeValid };
