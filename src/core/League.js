import leagueData from "./league.json";
import pokedexIndex from "./pokedex/index.json";
import { getAllPokedex, getPokedex } from "./Pokedex";

const LEAGUE_TEAM_SIZE = 6;
const MEGA_ORDER = ["Méga-X", "Méga-Y", "Méga-Z"];
const toKey = (img) => img.replace((/^img\//), "").replace(/\.(?:png|webp)$/, "");

const getVariantModifier = (variant) => {
    if (variant.modifier?.startsWith("Gigamax")) {
        return variant.modifier;
    }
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
    const pokemon = regionalPokemon || getAllPokedex().find(({ id }) => id === entry.id);
    if (!pokemon) {
        return null;
    }
    return {
        entry,
        pokemon: getRegionalFinalForm(pokemon, regionalPokedex),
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

const findGigamaxVariant = (pokemon) => (
    pokemon.variants?.find((variant) => getVariantModifier(variant)?.startsWith("Gigamax")) || null
);

const getMasterpiece = (opponent, resolvedTeam) => {
    const firstFive = resolvedTeam.slice(0, LEAGUE_TEAM_SIZE - 1);
    if (!firstFive.length) {
        return null;
    }

    const declaredEntry = opponent.team.find((entry) => entry.masterpiece);
    const declaredId = declaredEntry?.id;
    const declaredCandidate = declaredId
        ? firstFive.find(({ pokemon }) => pokemon.id === declaredId)
        : null;

    if (declaredCandidate && findGigamaxVariant(declaredCandidate.pokemon)) {
        return {
            entry: declaredEntry,
            pokemon: declaredCandidate.pokemon,
            variant: findGigamaxVariant(declaredCandidate.pokemon),
        };
    }

    const gigamaxCandidates = firstFive.filter(({ pokemon }) => findGigamaxVariant(pokemon));
    if (gigamaxCandidates.length) {
        const candidate = gigamaxCandidates[gigamaxCandidates.length - 1];
        return {
            entry: declaredEntry || candidate.entry,
            pokemon: candidate.pokemon,
            variant: findGigamaxVariant(candidate.pokemon),
        };
    }

    if (declaredCandidate) {
        return {
            entry: declaredEntry,
            pokemon: declaredCandidate.pokemon,
            variant: getDefaultVariant(declaredCandidate.pokemon),
        };
    }

    const megaCandidates = firstFive.filter(({ pokemon }) => getDefaultVariant(pokemon));
    const candidate = megaCandidates[megaCandidates.length - 1] || firstFive[firstFive.length - 1];
    return {
        entry: declaredEntry || candidate.entry,
        pokemon: candidate.pokemon,
        variant: getDefaultVariant(candidate.pokemon),
    };
};

const challenges = new Map();

const getLeagueChallenge = (region) => {
    if (challenges.has(region)) {
        return challenges.get(region);
    }

    const configuredOpponents = leagueData[region];
    if (!configuredOpponents) {
        challenges.set(region, null);
        return null;
    }
    const opponents = configuredOpponents.flatMap((opponent) => {
        if (!opponent.rivalTeams) {
            return [opponent];
        }
        return opponent.rivalTeams.map((rivalTeam) => {
            const starterEntry = {
                id: rivalTeam.starterId,
                name: rivalTeam.starterName,
                ...(rivalTeam.variant ? { variant: rivalTeam.variant } : {}),
            };
            return {
                ...opponent,
                teamLabel: rivalTeam.teamLabel,
                team: [
                    ...opponent.team.slice(0, 4),
                    starterEntry,
                    {
                        ...starterEntry,
                        masterpiece: true,
                    },
                ],
            };
        });
    });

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
        const masterpiece = getMasterpiece(opponent, resolvedTeam);
        const leagueTeam = resolvedTeam.length >= LEAGUE_TEAM_SIZE
            ? [
                ...resolvedTeam.slice(0, LEAGUE_TEAM_SIZE - 1),
                {
                    entry: {
                        ...masterpiece?.entry,
                        id: masterpiece?.pokemon.id,
                        name: masterpiece?.pokemon.name,
                        ...(masterpiece?.variant
                            ? { variant: getVariantModifier(masterpiece.variant) }
                            : {}),
                        masterpiece: true,
                    },
                    pokemon: masterpiece?.pokemon,
                },
            ].filter(({ pokemon }) => Boolean(pokemon))
            : resolvedTeam;
        const occurrences = new Map();
        const usedKeys = new Set();
        const team = leagueTeam.map(({ entry, pokemon }, teamIndex) => {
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
                ...(teamIndex === LEAGUE_TEAM_SIZE - 1 ? { masterpiece: true } : {}),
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
