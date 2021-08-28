import pokedex from "../api-data/data/api/v2/pokedex/1"

const getPokedex = () => {
    console.log(pokedex);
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

export default getPokedex;
