const DAMAGE = 25;

// Multiplicateurs standards par type d'attaque. Les cases absentes sont neutres.
// Stellaire utilise une règle simplifiée neutre, sans mécanisme de boost consécutif.
export const TYPE_CHART = {
    normal: { rock: 0.5, ghost: 0, steel: 0.5 },
    fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
    water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5, steel: 0.5 },
    electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
    grass: { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
    ice: { fire: 0.5, water: 0.5, grass: 2, ground: 2, flying: 2, dragon: 2, ice: 0.5, steel: 0.5 },
    fighting: { normal: 2, ice: 2, rock: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, ghost: 0, steel: 2, dark: 2, fairy: 0.5 },
    poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
    ground: { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
    flying: { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
    psychic: { fighting: 2, poison: 2, psychic: 0.5, steel: 0.5, dark: 0 },
    bug: { fire: 0.5, grass: 2, fighting: 0.5, poison: 2, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
    rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
    ghost: { normal: 0, ghost: 2, psychic: 2, dark: 0.5 },
    dragon: { dragon: 2, steel: 0.5, fairy: 0 },
    dark: { ghost: 2, psychic: 2, dark: 0.5, fighting: 0.5, fairy: 0.5 },
    steel: { ice: 2, rock: 2, fairy: 2, fire: 0.5, water: 0.5, electric: 0.5, steel: 0.5 },
    fairy: { fighting: 2, dragon: 2, dark: 2, fire: 0.5, poison: 0.5, steel: 0.5 },
    stellar: {},
};

export const getMultiplier = (attackType, ...defTypes) => defTypes.reduce(
    (multiplier, type) => {
        const value = type ? (TYPE_CHART[attackType]?.[type] ?? 1) : 1;
        return multiplier * (value === 2 ? 1.5 : value);
    },
    1,
);

export const getAttack = (attacker, defender, turnIndex) => {
    const types = [attacker.type1, attacker.type2].filter(Boolean);
    if (types.length === 0) {
        return { attackType: 'unknown', multiplier: 1, damage: DAMAGE };
    }
    const scored = types.map(type => ({ type, multiplier: getMultiplier(type, defender.type1, defender.type2) }));
    const best = Math.max(...scored.map(({ multiplier }) => multiplier));
    const bests = scored.filter(({ multiplier }) => multiplier === best);
    const { type, multiplier } = bests[Math.floor(turnIndex / 2) % 2] || bests[0];
    return { attackType: type, multiplier, damage: DAMAGE * multiplier };
};

export const getMatchupPreview = (pokemon1, pokemon2) => ({
    pokemon1Attack: getAttack(pokemon1, pokemon2, 0),
    pokemon2Attack: getAttack(pokemon2, pokemon1, 0),
});
