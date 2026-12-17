/* eslint-disable */

// Génère tools/pokedexTexts.json en scrapant https://www.pokebip.com/pokedex/pokemon/<nom>
// Usage : npm run texts [-- --offline]   (--offline : n'utilise que le cache HTML)

const fs = require("fs");
const { todo } = require("./_log");
const path = require("path");
const cheerio = require("cheerio");

const offline = process.argv.includes("--offline");
const pokedexDir = path.join(__dirname, "../src/core/pokedex");
const cacheDir = path.join(__dirname, "pokebip-cache");
const output = path.join(__dirname, "pokedexTexts.json");

const rewrites = {
    29: "nidoran-f",
    32: "nidoran-m",
    122: "m-mime",
    439: "mime-jr",
    666: "prismillon-motif-blizzard",
    772: "type-0",
    849: "salarsen-aigue",
    866: "m-glaquette",
    869: "charmilly-lait-vanille",
    978: "nigirigon-affalee"
};

const gamesRegions = {
    "Soleil": "Alola", "Lune": "Alola", "Ultra-Soleil": "Alola", "Ultra-Lune": "Alola",
    "Épée": "Galar", "Bouclier": "Galar",
    "Écarlate": "Paldea", "Violet": "Paldea",
    "Rouge": "Kanto", "Bleue": "Kanto", "Jaune": "Kanto",
    "Or": "Johto", "Argent": "Johto", "Cristal": "Johto", "HeartGold": "Johto", "SoulSilver": "Johto",
    "Rubis": "Hoenn", "Saphir": "Hoenn", "Émeraude": "Hoenn", "Rubis Oméga": "Hoenn", "Saphir Alpha": "Hoenn",
    "Diamant": "Sinnoh", "Perle": "Sinnoh", "Platine": "Sinnoh",
    "Diamant Étincelant": "Sinnoh", "Perle Scintillante": "Sinnoh",
    "Légendes Arceus": "Hisui",
    "Noire": "Unys", "Blanche": "Unys",
    "X": "Kalos", "Y": "Kalos",
    "Let's Go, Pikachu !": "Unk", "Let's Go, Évoli !": "Unk",
};

const unknownGames = new Set();

const removeDiacritics = text => text.normalize("NFD").replace(/\p{Mn}/gu, "").normalize("NFC");
const slug = name => removeDiacritics(name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const getHtml = async (id, name) => {
    const pokemonId = String(id).padStart(3, "0");
    const pokemonName = rewrites[id] || slug(name);
    const cacheFile = path.join(cacheDir, `${pokemonId}-${pokemonName}.html`);
    if (!fs.existsSync(cacheFile)) {
        if (offline) {
            return null;
        }
        const response = await fetch(`https://www.pokebip.com/pokedex/pokemon/${pokemonName}`);
        if (!response.ok) {
            todo(`textes #${pokemonId} ${name} : page introuvable (HTTP ${response.status}) ${response.url}`);
            return null;
        }
        fs.writeFileSync(cacheFile, await response.text());
    }

    return fs.readFileSync(cacheFile, "utf8");
};

const parseTexts = (html, label) => {
    const $ = cheerio.load(html);
    const texts = [];
    $("#section-descriptions div.panel.panel-info").each((_, panel) => {
        const game = $(panel).find("div.panel-heading").first().text().trim();
        const text = $(panel).find("div.panel-body").first().text().trim();
        const region = gamesRegions[game];
        if (!region) {
            if (["Légendes Z-A", "Pokopia"].includes(game)) {
                return;
            }
            unknownGames.add(game);
            console.warn(`[${label}] jeu ignoré (région inconnue) : ${game}`);
            return;
        }
        texts.push({ region, text });
    });

    return texts;
};

(async () => {
    fs.mkdirSync(cacheDir, { recursive: true });

    const pokemons = new Map();
    fs.readdirSync(pokedexDir)
        .filter(file => /^pokedex\..+\.json$/.test(file))
        .forEach(file => {
            JSON.parse(fs.readFileSync(path.join(pokedexDir, file), "utf8")).forEach(({ id, name }) => {
                if (!pokemons.has(id)) {
                    pokemons.set(id, name);
                }
            });
        });

    // Hisui : les espèces 899-905 ne sont dans aucun Pokédex généré avant la première génération de Hisui
    const hisuiDex = require("../api-data/data/api/v2/pokedex/30");
    hisuiDex.pokemon_entries.forEach(({ pokemon_species }) => {
        const id = Number.parseInt(pokemon_species.url.split("/")[4], 10);
        if (!pokemons.has(id)) {
            const { names } = require(`../api-data/data${pokemon_species.url}`);
            pokemons.set(id, names.find(({ language }) => language.name === "fr").name);
        }
    });

    // page indisponible : on conserve l'entrée déjà présente plutôt que de l'effacer
    const previous = fs.existsSync(output) ? JSON.parse(fs.readFileSync(output, "utf8")) : [];
    const result = [];
    for (const [id, name] of [...pokemons].sort(([a], [b]) => a - b)) {
        const html = await getHtml(id, name);
        if (!html) {
            const old = previous.find(entry => entry.id === id);
            old ? result.push(old) : todo(`textes #${id} ${name} : page absente (cache manquant ou 404)`);
            continue;
        }
        const pokemonTexts = parseTexts(html, `#${id} ${name}`);
        const old = previous.find(entry => entry.id === id);
        // un texte ajouté à la main (ex. 666, 978) ne doit pas être écrasé par un scrape moins complet
        result.push(old && old.pokemonTexts.length > pokemonTexts.length ? old : { id, name, pokemonTexts });
    }

    if (unknownGames.size) {
        todo(`jeux sans région (à ajouter à gamesRegions dans tools/_pokedex-texts.js) : ${[...unknownGames].join(", ")}`);
    }
    fs.writeFileSync(output, JSON.stringify(result, null, 2));
    console.log(`${result.length} Pokémon écrits dans ${path.relative(process.cwd(), output)}`);
})().catch((err) => {
    console.error(err);
    process.exit(1);
});
