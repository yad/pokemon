const fs = require("fs");
const pokedexData = require("../api-data/data/api/v2/pokedex/1");
const locationsData = require("../api-data/data/api/v2/location-area/");
const generationsData = require("../api-data/data/api/v2/generation/");
const regionsData = require("../api-data/data/api/v2/region/");

const average = arr => arr.reduce((p, c) => p + c, 0) / arr.length;

const getPokedex = () => {
    const chances = {};
    locationsData.results.forEach(area => {
        const details = require(`../api-data/data${area.url}`);
        details.pokemon_encounters.forEach((detail) => {
            detail.version_details.forEach(version_detail => {
                version_detail.encounter_details.forEach(encounter_detail => {

                    if (!chances[detail.pokemon.url]) {
                        chances[detail.pokemon.url] = {}
                    }

                    if (!chances[detail.pokemon.url][encounter_detail.method.name]) {
                        chances[detail.pokemon.url][encounter_detail.method.name] = []
                    }

                    chances[detail.pokemon.url][encounter_detail.method.name].push(encounter_detail.chance);
                });
            })
        });
    });

    const generations = {};
    generationsData.results.forEach((generation, index) => {
        const details = require(`../api-data/data${generation.url}`);
        details.pokemon_species.forEach((detail) => {
            const generationId = index + 1;
            generations[detail.url] = generationId;
        });
    });

    fs.writeFile("./src/core/chances.json", JSON.stringify(chances, null, 4), (err) => {
        if (err) {
            return console.log(err);
        }
        console.log("The file was saved!");
    });

    const regions = {};
    regionsData.results.forEach((region, index) => {
        const details = require(`../api-data/data${region.url}`);
        const {name} = details.names.find(({language}) => language.name === "fr") || details.names.find(({language}) => language.name === "en");
        const generationId = index + 1;
        regions[generationId] = name;
    });

    return pokedexData.pokemon_entries.map(pokemon => {
        const details = require(`../api-data/data/api/v2/pokemon/${pokemon.entry_number}`);
        const species = require(`../api-data/data${pokemon.pokemon_species.url}`);
        const types = details.types.map(({type}) => type.name);
        const [, chance] = Object.entries(chances).find(([url]) => url.includes(`/${pokemon.entry_number}/`)) || [];
        const [, generation] = Object.entries(generations).find(([url]) => url.includes(`/${pokemon.entry_number}/`)) || [];
        const {name} = species.names.find(({language}) => language.name === "fr");
        let rate = 0;
        let rateType = "";
        if (chance) {
            if (chance.walk) {
                rate = Math.ceil(average(chance.walk)) * 10;
                rateType = "walk";
            } else if (chance.surf) {
                rate = Math.ceil(average(chance.surf)) * 10;
                rateType = "surf";
            } else if (chance["old-rod"]) {
                rate = Math.ceil(average(chance["old-rod"])) * 10;
                rateType = "old-rod";
            } else if (chance["good-rod"]) {
                rate = Math.ceil(average(chance["good-rod"])) * 10;
                rateType = "good-rod";
            } else if (chance["super-rod"]) {
                rate = Math.ceil(average(chance["super-rod"])) * 10;
                rateType = "super-rod";
            } else if (chance["only-one"]) {
                // Mew-Mewtwo
                rate = 1;
                rateType = "only-one";
            } else if (chance["grass-spots"]) {
                // Tyranocif-Mélodelfe
                rate = 2;
                rateType = "grass-spots";
            } else if (chance["super-rod-spots"]) {
                // Dracolosse-Hyporoi
                rate = 2;
                rateType = "super-rod-spots";
            } else if (chance.gift) {
                // Builbizarre-Tygnon
                rate = 10;
                rateType = "gift";
            } else if (chance.pokeflute) {
                rate = 10;
                rateType = "pokeflute";
            } else {
                rate = 7;
                rateType = Object.keys(chance).join("-");
                console.log(`Not impl ${pokemon.entry_number} ${name} ${rateType}`);
            }
        } else {
            rate = 7;
            rateType = "unk";
            // console.log(`Not found ${pokemon.entry_number} ${name}`);
        }

        return {
            "id": pokemon.entry_number,
            name,
            "type1": types[0],
            "type2": types[1] || types[0],
            "displayText": (species.flavor_text_entries.find((flavor_text_entry) => flavor_text_entry.language.name === "fr") || {}).flavor_text,
            generation,
            region: regions[generation],
            rate,
            rateType
        };
    });
};

fs.writeFile("./src/core/pokedex.json", JSON.stringify(getPokedex(), null, 4), (err) => {
    if (err) {
        return console.log(err);
    }
    console.log("The file was saved!");
});