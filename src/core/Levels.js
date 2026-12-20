import table from "./xp.json";
import {getConfig} from "./";

const getLevelFromXp = (playerXp) => {
    const {maxGameLevel} = getConfig();
    let sumXp = 0;

    for (let i = 0; i < table.length; i++) {
        const {level, xp} = table[i];
        sumXp += xp;
        if (sumXp > playerXp) {
            return {level, levelXp : xp, previousXp: (sumXp - xp)};
        }
    }

    return {level: maxGameLevel, levelXp: playerXp};
};

const getXpFormPokemonLevel = (pokemonLevel, pokemonForm) => {
    const xpMultipliers = {
        1: 1,
        2: 1.4,
        3: 1.8
    };

    const baseXp = Math.ceil(
        table.find(({level}) => pokemonLevel === level).xp / 10
    ) * getConfig().xpBoost;

    return Math.round(baseXp * (xpMultipliers[pokemonForm] || 1));
};

export {getLevelFromXp, getXpFormPokemonLevel};