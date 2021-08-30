const fs = require("fs");
const pokedex = require("../api-data/data/api/v2/pokedex/1");
const locations = require("../api-data/data/api/v2/location-area/");

const average = arr => arr.reduce((p, c) => p + c, 0) / arr.length;

const getPokedex = () => {
    const chances = {};
    locations.results.forEach(area => {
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

    return pokedex.pokemon_entries.map(pokemon => {
        const details = require(`../api-data/data/api/v2/pokemon/${pokemon.entry_number}`);
        const species = require(`../api-data/data${pokemon.pokemon_species.url}`);
        const types = details.types.map(({type}) => type.name);
        const [, chance] = Object.entries(chances).find(([url]) => url.includes(`/${pokemon.entry_number}/`)) || [];
        const {name} = species.names.find(({language}) => language.name === "fr");
        let rate = 0;
        if (chance && chance.walk) {
            rate = Math.ceil(average(chance.walk));
        } else if (chance && chance.surf) {
            rate = Math.ceil(average(chance.surf));
        } else if (chance && (chance["super-rod"] || chance["good-rod"] || chance["old-rod"])) {
            rate = Math.ceil(average([
                ...chance["super-rod"] || [],
                ...chance["good-rod"] || [],
                ...chance["old-rod"] || []
            ]));
        } else if (chance && chance["only-one"]) {
            rate = 1;
        } else if (chance && chance.gift) {
            rate = 3;
        } else {
            rate = 1;
            console.log(`Not found ${name}`);
        }
        return {
            "id": pokemon.entry_number,
            name,
            "type1": types[0],
            "type2": types[1] || types[0],
            "displayText": (species.flavor_text_entries.find((flavor_text_entry) => flavor_text_entry.language.name === "fr") || {}).flavor_text,
            rate
        };
    });
};

fs.writeFile("./src/core/pokedex.json", JSON.stringify(getPokedex(), null, 4), (err) => {
    if (err) {
        return console.log(err);
    }
    console.log("The file was saved!");
});