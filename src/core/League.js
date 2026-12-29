import leagueData from "./league.json";
import pokedexIndex from "./pokedex/index.json";
import { getPokedex } from "./Pokedex";

const LEAGUE_TEAM_SIZE = 6;
const MEGA_ORDER = ["Méga-X", "Méga-Y", "Méga-Z"];
const toKey = (img) => img.replace((/^img\//), "").replace(/\.(?:png|webp)$/, "");

const getVariantModifier = (variant) => {
    if (variant.modifier?.startsWith("Méga-")) {
        return variant.modifier;
    }
    const match = variant.img.match(/-mega-(?<letter>[xyz])(?:\.|-)/i);
    if (match) {
        return `Méga-${match.groups.letter.toUpperCase()}`;
    }
    return (/-mega\./i).test(variant.img) ? "Méga-X" : null;
};

// Seuls les Pokémon du Pokédex régional sont autorisés. Les variantes peuvent
// venir d'un autre Pokédex : elles changent uniquement le visuel, pas l'espèce.
const variantsById = new Map();
pokedexIndex.regions.forEach((region) => {
    getPokedex(region).forEach((pokemon) => {
        (pokemon.variants || []).forEach((variant) => {
            const modifier = getVariantModifier(variant);
            if (!modifier) {
                return;
            }
            if (!variantsById.has(pokemon.id)) {
                variantsById.set(pokemon.id, new Map());
            }
            if (!variantsById.get(pokemon.id).has(modifier)) {
                variantsById.get(pokemon.id).set(modifier, variant);
            }
        });
    });
});

const findVariant = (pokemon, modifier) => {
    const regionalVariant = pokemon.variants?.find((variant) => getVariantModifier(variant) === modifier);
    return regionalVariant || variantsById.get(pokemon.id)?.get(modifier);
};

const getDefaultVariant = (pokemon) => {
    for (const modifier of MEGA_ORDER) {
        const variant = findVariant(pokemon, modifier);
        if (variant) {
            return variant;
        }
    }
    return null;
};

const getRegionalFinalForm = (pokemon, regionalPokedex) => {
    const chain = regionalPokedex.filter((entry) => String(entry.chain) === String(pokemon.chain));
    if (!chain.length) {
        return pokemon;
    }
    const maxForm = Math.max(...chain.map(({ form }) => form));
    const finalForms = chain.filter(({ form }) => form === maxForm);
    if (finalForms.some(({ id }) => id === pokemon.id)) {
        return pokemon;
    }
    return [...finalForms].sort((a, b) => a.id - b.id)[0] || pokemon;
};

const resolveLeaguePokemon = (entry, regionalPokedex) => {
    const regionalPokemon = regionalPokedex.find(({ id }) => id === entry.id);
    if (!regionalPokemon) {
        return null;
    }
    return {
        entry,
        pokemon: getRegionalFinalForm(regionalPokemon, regionalPokedex),
    };
};

const getRequestedVariant = (entry, pokemon, occurrence) => {
    if (entry.variant === "base") {
        return null;
    }
    if (entry.variant) {
        return findVariant(pokemon, entry.variant) || null;
    }
    const modifier = MEGA_ORDER[occurrence % MEGA_ORDER.length];
    return findVariant(pokemon, modifier) ||
        (modifier === "Méga-Z" ? findVariant(pokemon, "Méga-X") : null) ||
        getDefaultVariant(pokemon);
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
        const resolvedTeam = opponent.team.map((entry) => {
            const resolved = resolveLeaguePokemon(entry, regionalPokedex);
            if (!resolved) {
                missing.push(entry.name);
            }
            return resolved;
        }).filter(Boolean);
        const occurrences = new Map();
        const usedKeys = new Set();
        const team = resolvedTeam.map(({ entry, pokemon }) => {
            const occurrence = occurrences.get(pokemon.id) || 0;
            occurrences.set(pokemon.id, occurrence + 1);
            const variant = getRequestedVariant(entry, pokemon, occurrence);
            const baseName = pokemon.id === entry.id ? entry.name || pokemon.name : pokemon.name;
            const img = variant?.img || pokemon.img;
            const imageKey = toKey(img);
            let key = imageKey;
            let suffix = 1;
            while (usedKeys.has(key)) {
                key = `${imageKey}~${suffix}`;
                suffix += 1;
            }
            usedKeys.add(key);
            const variantModifier = variant ? getVariantModifier(variant) : null;
            return {
                ...pokemon,
                name: variantModifier ? `${baseName} (${variantModifier})` : baseName,
                img,
                key,
                baseKey: toKey(pokemon.img),
                region: pokemon.region || region,
                ...(variantModifier ? { variant: variantModifier } : {}),
            };
        });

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
