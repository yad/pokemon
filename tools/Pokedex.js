/* eslint-disable */

const fs = require("fs");
const pokedexData = require("../api-data/data/api/v2/pokedex/");
const pokedexFullData = require("../api-data/data/api/v2/pokedex/1");
const locationData = require("../api-data/data/api/v2/location/");
const regionsData = require("../api-data/data/api/v2/region/");

const average = arr => arr.reduce((p, c) => p + c, 0) / arr.length;

const result = {};

const allRegions = {};
regionsData.results.forEach((region) => {
    const details = require(`../api-data/data${region.url}`);
    const {name} = details.names.find(({language}) => language.name === "fr") || details.names.find(({language}) => language.name === "en");
    allRegions[region.name] = name;
});

const getSpecieInfo = (url) => {
    const species = require(`../api-data/data${url}`);
    const {id, names = [], flavor_text_entries = [], is_legendary, is_mythical} = species;
    const {name} = names.find(({language}) => language.name === "fr") || {};
    const displayText = (flavor_text_entries.find((flavor_text_entry) => flavor_text_entry.language.name === "fr") || {}).flavor_text;

    const details = require(`../api-data/data/api/v2/pokemon/${id}`);
    const types = details.types.map(({type}) => type.name);

    const generation = species.generation && Number.parseInt(species.generation.url.split("/")[4], 10);
    const img = `img/pokemon/${id.toString().padStart(3, '0')}.png`;

    return {
        id,
        name,
        img,
        generation,
        "type1": types[0],
        "type2": types[1] || types[0],
        displayText,
        "isLegendary": is_legendary,
        "isMythical": is_mythical
    };
};

const getVarietyForRegion = (url, region) => {
    const species = require(`../api-data/data${url}`);
    const {id, varieties} = species;

    // TODO :
    // multiple variety / région (dracaufeu méga)
    // textes selon la région
    // getStatus
    // créer une méta idVariant ?
    const variety = {};

    varieties
        .filter(({is_default}) => !is_default)
        .forEach(({pokemon}) => {
            const varietyName = pokemon.name;
            const {type1, type2} = getSpecieInfo(pokemon.url);

            if (varietyName.includes("-mega") && region === "kalos") {
                variety.img = `img/pokemon/${id.toString().padStart(3, '0')}_f2.png`;
                variety.type1 = type1;
                variety.type2 = type2;
            } else if (varietyName.includes("-alola") && region === "alola") {
                variety.img = `img/pokemon/${id.toString().padStart(3, '0')}_f2.png`;
                variety.type1 = type1;
                variety.type2 = type2;
            } else if (varietyName.includes("-gmax") && region === "galar") {
                variety.img = `img/pokemon/${id.toString().padStart(3, '0')}_f2.png`;
                variety.type1 = type1;
                variety.type2 = type2;
            } else {
                // console.log(varietyName);
            }
        })

    return variety;
}

const getRatesForRegion = (region) => {
    const rates = {}
    locationData.results.forEach((location) => {
        const locationDetails = require(`../api-data/data${location.url}`);
        if (locationDetails.region) {
            if (locationDetails.region.name === region) {
                locationDetails.areas.forEach((area) => {
                    const locationAreaDetails = require(`../api-data/data${area.url}`);
                    locationAreaDetails.pokemon_encounters.forEach((pokemon_encounter) => {
                        pokemon_encounter.version_details.forEach(version_detail => {
                            version_detail.encounter_details.forEach(encounter_detail => {

                                if (!rates[pokemon_encounter.pokemon.url]) {
                                    rates[pokemon_encounter.pokemon.url] = {}
                                }

                                if (!rates[pokemon_encounter.pokemon.url][encounter_detail.method.name]) {
                                    rates[pokemon_encounter.pokemon.url][encounter_detail.method.name] = []
                                }

                                rates[pokemon_encounter.pokemon.url][encounter_detail.method.name].push(encounter_detail.chance);
                            });
                        })
                    });
                });
            }
        }
    });
    return rates;
};

const calcRates = (rates, generationId, {id, name, isLegendary, isMythical, generation}) => {
    if (isLegendary || isMythical) {
        return {
            rate: generation < generationId ? 0 : 1,
            rateType: "legendary"
        }
    }
    const [, rateInfo] = Object.entries(rates).find(([url]) => url.includes(`/${id}/`)) || [];

    if (!rateInfo) {
        // console.error(`Not found ${id} ${name}`);
        return {
            rate: generation < generationId ? 0 : 7,
            rateType: "unk"
        };
    }

    const basics = [
        "walk", "surf", "old-rod", "good-rod", "super-rod",
        "rough-terrain", "surf-spots", "rock-smash",
        "headbutt-low", "headbutt-normal", "headbutt-high",
        "seaweed", "cave-spots", "bridge-spots", "dark-grass",
        "yellow-flowers", "red-flowers"
    ].map((rateType) => rateInfo[rateType] ? {
            "rate": Math.ceil(average(rateInfo[rateType])) * 10,
            rateType
        } : null);

    const basic = basics.find(u => u);
    if (basic) {
        return basic;
    }

    const rares = [
        ["grass-spots", 2], ["super-rod-spots", 2],
        ["gift", 10], ["gift-egg", 10],
        ["pokeflute", 10], ["squirt-bottle", 20]
    ].map(([rateType, rate]) => rateInfo[rateType] ? {
            rate,
            rateType
        } : null);

    const rare = rares.find(u => u);
    if (rare) {
        return rare;
    }

    console.log(`Not impl ${id} ${name} ${Object.keys(rateInfo).join("#")}`);
    return {
        rate: 7,
        rateType: Object.keys(rateInfo).join("#")
    }
}

pokedexData.results.forEach((pokedex) => {
    const details = require(`../api-data/data${pokedex.url}`);
    if (!details.version_groups.find(version => ["heartgold-soulsilver", "omega-ruby-alpha-sapphire", "lets-go", "diamond-pearl", "black-white"].includes(version.name))) {
        if (details.region) {
            const regionId = details.region.name;
            const regionName = allRegions[regionId];

            const rates = getRatesForRegion(regionId);

            const generationId = Object.values(allRegions).indexOf(regionName) + 1;

            const pokemons = details.pokemon_entries.map(({pokemon_species}) => {
                const pokemon = getSpecieInfo(pokemon_species.url);
                return {
                    ...pokemon,
                    ...getVarietyForRegion(pokemon_species.url, regionId),
                    "region": regionName,
                    ...calcRates(rates, generationId, pokemon)
                }
            });

            if (!result[regionName]) {
                result[regionName] = pokemons;
            } else if (regionName === "Kalos") {
                const existingIds = result[regionName].map(({id}) => id);
                const newIds = pokemons.map(({id}) => id);
                if (newIds.some(id => existingIds.includes(id))) {
                    throw "Duplicated id detected."
                }
                result[regionName].push(...pokemons);
            } else if (result[regionName].length < pokemons.length) {
                result[regionName] = pokemons;
            }
        }
    }
});

const missingPokemon = [];
pokedexFullData.pokemon_entries.forEach(({entry_number, pokemon_species}) => {
    let found = false;
    Object.values(result).forEach(region => {
        region.forEach(pokemon => {
            if (pokemon.id === entry_number) {
                found = true;
                return;
            }
        })

        if (found) {
            return;
        }
    })

    if (!found) {
        const specieInfo = getSpecieInfo(pokemon_species.url)
        const [regionId, regionName] = Object.entries(allRegions)[specieInfo.generation - 1];

        const rates = getRatesForRegion(regionId);

        missingPokemon.push({
            ...specieInfo,
            ...getVarietyForRegion(pokemon_species.url, regionId),
            "region": regionName,
            ...calcRates(rates, specieInfo.generation, specieInfo)
        });
    }
});

missingPokemon.forEach(pokemon => {
    const pokedexRegion = result[pokemon.region];
    const previousPokemon = pokedexRegion.find(({id}) => id === (pokemon.id - 1));
    if (!previousPokemon) {
        console.log("Missing " + pokemon.id + " " + pokemon.name + " on region " + pokemon.region);
    } else {
        const index = pokedexRegion.indexOf(previousPokemon) + 1;
        pokedexRegion.splice(index, 0, pokemon);
    }
});

const index = {
    "regions": Object.keys(result),
    "totalPokemon": new Set(Object.values(result).flatMap(u => u).map(({id}) => id)).size
}

fs.writeFile("./src/core/pokedex/index.json", JSON.stringify(index, null, 4), (err) => {
    if (err) {
        return console.log(err);
    }
});

Object.entries(result).forEach(([region, data]) => {
    fs.writeFile("./src/core/pokedex/pokedex."+region+".json", JSON.stringify(data, null, 4), (err) => {
        if (err) {
            return console.log(err);
        }
    });
});
