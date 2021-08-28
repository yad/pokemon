const fs = require("fs");
const pokedex = require("../api-data/data/api/v2/pokedex/1");

const getPokedex = () => {
    return pokedex.pokemon_entries.map(pokemon => {
        const details = require("../api-data/data/api/v2/pokemon/" + pokemon.entry_number);
        const species = require("../api-data/data" + pokemon.pokemon_species.url);
        const types = details.types.map(type => type.type.name);
        return {
            "id": pokemon.entry_number,
            "name": species.names.find(name => name.language.name === "fr").name,
            "type1": types[0],
            "type2": types[1] || types[0],
            "displayText": (species.flavor_text_entries.find(flavor_text_entry => flavor_text_entry.language.name === "fr") || {}).flavor_text
        };
    });
};

console.log();

fs.writeFile("./src/core/pokedex.json", JSON.stringify(getPokedex(), null, 4), function(err) {
    if(err) {
        return console.log(err);
    }
    console.log("The file was saved!");
});