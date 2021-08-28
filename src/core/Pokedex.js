import pokedex from "../api-data/data/api/v2/pokedex/1"

const getPokedex = () => {
    console.log(pokedex);
    return pokedex.pokemon_entries.map(pokemon => {
        const details = require("../api-data/data" + pokemon.pokemon_species.url);
        console.log(details);
        return {
            "id": pokemon.entry_number,
            "name": details.names.find(name => name.language.name === "fr").name,
            "type1": "normal",
            "type2": "normal",
            "displayText": (details.flavor_text_entries.find(flavor_text_entry => flavor_text_entry.language.name === "fr") || {}).flavor_text
        };
    });
};

export default getPokedex;
