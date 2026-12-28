import pokedexIndex from "./pokedex/index.json";
import { getPokedex } from "./Pokedex";
import { TYPE_CHART, getMultiplier, getAttack, getMatchupPreview } from "./TypeChart.mjs";

const TEAM_SIZE = 6;

// Identifiant court d'un Pokémon pour les liens : "pokemon/6", "fakemon/6-mega-x"
const toKey = (img) => img.replace((/^img\//), "").replace(/\.(?:png|webp)$/, "");
const toImg = (key) => `img/${key}.webp`;

let catalog;
const getCatalog = () => {
    if (!catalog) {
        catalog = new Map();
        pokedexIndex.regions.forEach((region) => {
            const pokedex = getPokedex(region);
            const lastForms = new Map();
            pokedex.forEach(({ chain, form }) => lastForms.set(chain, Math.max(lastForms.get(chain) || 0, form)));

            pokedex.filter(({ chain, form }) => form === lastForms.get(chain)).forEach((pokemon) => {
                const { name, img, type1, type2, id } = pokemon;
                const baseKey = toKey(img);
                catalog.set(`${region}|${img}`, { key: baseKey, baseKey, id, name, img, type1, type2, region, base: true });
                (pokemon.variants || []).forEach((variant) => catalog.set(`${region}|${variant.img}`, {
                    key: toKey(variant.img),
                    baseKey,
                    id,
                    name: `${name} (${variant.modifier})`,
                    img: variant.img,
                    type1,
                    type2,
                    region,
                }));
            });
        });
    }
    return catalog;
};

// Une même image peut exister dans plusieurs régions (id différents) : la région est donc requise
const getPokemonByKey = (key, region) => getCatalog().get(`${region}|${toImg(key)}`);

const getCaughtPokemon = (stats, trainerVariants, regions) => [...getCatalog().values()].
    filter((pokemon) => (pokemon.base
        ? regions.includes(pokemon.region) && stats[pokemon.id]?.status === "caught"
        : trainerVariants.includes(pokemon.img))).
    sort((a, b) => a.id - b.id || a.img.localeCompare(b.img));

const encodeTeam = (trainer, team) => btoa(`${encodeURIComponent(trainer)}~${team.join(",")}`).
    replaceAll("+", "-").
    replaceAll("/", "_").
    replaceAll("=", "");

const fromBase64 = (value) => {
    try {
        return atob(value.replaceAll("-", "+").replaceAll("_", "/"));
    } catch {
        return "";
    }
};

const decodeTeam = (value) => {
    try {
        const input = typeof value === "string" ? value : "";
        const [trainer = "", keys = ""] = (input.includes("~") ? input : fromBase64(input)).split("~");
        const list = keys.split(",");
        const region = pokedexIndex.regions.find((candidate) => list.every((key) => getPokemonByKey(key, candidate)));
        if (list.length !== TEAM_SIZE || !region) {
            return null;
        }

        const team = list.map((key) => getPokemonByKey(key, region));
        return new Set(team.map(({ baseKey }) => baseKey)).size === TEAM_SIZE
            ? { trainer: decodeURIComponent(trainer), team, region }
            : null;
    } catch {
        return null;
    }
};

const seededRandom = (seed, index) => {
    const x = Math.sin(seed + index) * 10000;
    return x - Math.floor(x);
};

const hashSeed = (text) => [...text].reduce((hash, char) => ((hash * 31) + char.charCodeAt(0)) % 100000, 7);

const simulateOneVsOne = (pokemon1, pokemon2, seed, matchIndex) => {
    const order = seededRandom(seed, matchIndex) < 0.5 ? [1, 2] : [2, 1];
    const fighters = { 1: pokemon1, 2: pokemon2 };
    const hp = { 1: 100, 2: 100 };
    const turns = [];

    // 100 tours max : deux immunités mutuelles ne doivent pas boucler à l'infini
    for (let i = 0; hp[1] > 0 && hp[2] > 0 && i < 100; i++) {
        const attacker = order[i % 2];
        const defender = 3 - attacker;
        const { attackType, damage, multiplier } = getAttack(fighters[attacker], fighters[defender], turns.length);
        hp[defender] = Math.max(0, hp[defender] - damage);
        turns.push({ attacker, attackType, damage, multiplier, hp1: hp[1], hp2: hp[2] });
    }

    const draw = (hp[1] === 0 && hp[2] === 0) ||
        (hp[1] > 0 && hp[2] > 0 && turns.length >= 100);

    let winner = null;
    if (!draw) {
        winner = hp[1] > 0 ? 1 : 2;
    }

    return {
        hp1: hp[1],
        hp2: hp[2],
        winner,
        draw,
        turns: draw ? [] : turns,
    };
};

const simulateBattle = (team1, team2, seedText) => {
    const seed = hashSeed(seedText);
    const matches = team1.map((pokemon1, index) => ({
        pokemon1,
        pokemon2: team2[index],
        ...simulateOneVsOne(pokemon1, team2[index], seed, index),
    }));
    return {
        matches,
        wins1: matches.filter(({ winner }) => winner === 1).length,
        wins2: matches.filter(({ winner }) => winner === 2).length,
        draws: matches.filter(({ draw }) => draw).length,
    };
};

export { TEAM_SIZE, TYPE_CHART, getPokemonByKey, getCaughtPokemon, encodeTeam, decodeTeam, getMultiplier, getAttack, getMatchupPreview, simulateBattle };
