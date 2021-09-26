/* eslint-disable */

const fs = require("fs");
const pokedexData = require("../api-data/data/api/v2/pokedex/");
const pokedexFullData = require("../api-data/data/api/v2/pokedex/1");
const regionsData = require("../api-data/data/api/v2/region/");
const typesData = require("../api-data/data/api/v2/type/");
const badges = require("./Badges.json");

const result = {};

const allRegions = {};
regionsData.results.forEach((region) => {
    const details = require(`../api-data/data${region.url}`);
    const {name} = details.names.find(({language}) => language.name === "fr") || details.names.find(({language}) => language.name === "en");
    allRegions[region.name] = name;
});

const allTypes = {};
typesData.results.forEach((type) => {
    const details = require(`../api-data/data${type.url}`);
    const {name} = details.names.find(({language}) => language.name === "fr") || details.names.find(({language}) => language.name === "en");
    allTypes[type.name] = name;
});

const getPokemonForm = (evolutionChain, chain, name, index = 1) => {
    if (evolutionChain.species.name === name) {
        return {"form": index, chain};
    }

    for (let i = 0; i < evolutionChain.evolves_to.length; i++) {
        const pokemonForm = getPokemonForm(evolutionChain.evolves_to[i], chain, name, index + 1);
        if (pokemonForm.form !== 0) {
            return pokemonForm;
        }
    }

    return {"form": 0, chain};
}

const getSpecieInfo = (url) => {
    const species = require(`../api-data/data${url}`);
    const {id, names = [], flavor_text_entries = [], is_legendary, is_mythical, evolution_chain, capture_rate} = species;
    const {name} = names.find(({language}) => language.name === "fr") || {};
    const displayText = (flavor_text_entries.find((flavor_text_entry) => flavor_text_entry.language.name === "fr") || {}).flavor_text;

    const generation = species.generation && Number.parseInt(species.generation.url.split("/")[4], 10);
    const img = `img/pokemon/${id.toString().padStart(3, '0')}.png`;

    let form = 1;
    let chain = null;
    let isBaby = false;
    if (evolution_chain) {
        const {chain: evolutionChain} = require(`../api-data/data${evolution_chain.url}`);
        const evolutionChainId = evolution_chain.url.split("/")[4];
        isBaby = evolutionChain.is_baby;

        const pokemonForm = getPokemonForm(evolutionChain, evolutionChainId, species.name);
        form = pokemonForm.form;
        chain = pokemonForm.chain;
    }

    const buildStarter = (first) => [
        first++, first++, first++,
        first++, first++, first++,
        first++, first++, first++
    ]

    const isStarter = [
        ...buildStarter(1),
        ...buildStarter(152),
        ...buildStarter(252),
        ...buildStarter(387),
        ...buildStarter(495),
        ...buildStarter(650),
        ...buildStarter(722),
        ...buildStarter(810)
    ].includes(id);

    return {
        id,
        name,
        img,
        generation,
        displayText,
        "isLegendary": is_legendary,
        "isMythical": is_mythical,
        isBaby,
        isStarter,
        form,
        chain,
        captureRate: Math.ceil(capture_rate / 15)
    };
};

const getTypes = types => {
    const typesNames = types.map(({type}) => type.name);

    return {
        "type1": typesNames[0],
        "type2": typesNames[1] || typesNames[0],
    }
}

const getVarietyForRegion = (url, region) => {
    const species = require(`../api-data/data${url}`);
    const {id, varieties} = species;

    const details = require(`../api-data/data/api/v2/pokemon/${id}`);
    let useTypes = details.types;
    const pastTypes = details.past_types;
    if (pastTypes.length > 0) {
        if (pastTypes.length > 1) {
            throw "pastTypes" + id
        }

        const pastTypesGenerationId = pastTypes[0].generation.url.split('/')[4];
        const generationId = Object.keys(allRegions).indexOf(region) + 1;


        if(generationId <= pastTypesGenerationId) {
            useTypes = pastTypes[0].types;
        }
    }

    // TODO :
    // multiple variety / région (dracaufeu méga)
    // textes selon la région
    // getStatus
    // créer une méta idVariant ?
    const variety = getTypes(useTypes);

    varieties
        .filter(({is_default}) => !is_default)
        .forEach(({pokemon}) => {
            const varietyName = pokemon.name;
            const variantId = pokemon.url.split('/')[4];
            const variant = require(`../api-data/data/api/v2/pokemon/${variantId}`);
            const {type1, type2} = getTypes(variant.types);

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

const calcRates = (generationId, pokemon) => {
    const {id, name, isLegendary, isMythical, isBaby, isStarter, generation, form, captureRate} = pokemon;

    if (isMythical) {
        return {
            rate: generation === generationId ? 1 : 0,
            rateType: "mythical"
        }
    }

    if (isLegendary) {
        return {
            rate: generation === generationId ? 2 : 0,
            rateType: "legendary"
        }
    }

    if (isBaby) {
        const rates = [-1, 30, 45, 15, 7];
        return {
            rate: rates[form],
            rateType: "baby"
        }
    }

    if (isStarter) {
        const rates = [-1, 30, 15, 5, 3];
        return {
            rate: generation === generationId ? rates[form] : 0,
            rateType: "starter"
        }
    }

    const rates = [-1, 8, 7, 3, 1];
    const rate = rates[form] * captureRate;
    // TODO add region variant 100% rate
    return {
        rate: generation === generationId ? rate : Math.ceil(rate / 3),
        rateType: "common"
    }
}

pokedexData.results.forEach((pokedex) => {
    const details = require(`../api-data/data${pokedex.url}`);
    if (!details.version_groups.find(version => ["heartgold-soulsilver", "omega-ruby-alpha-sapphire", "lets-go", "diamond-pearl", "black-white"].includes(version.name))) {
        if (details.region) {
            const regionId = details.region.name;
            const regionName = allRegions[regionId];

            const generationId = Object.values(allRegions).indexOf(regionName) + 1;

            const pokemons = details.pokemon_entries.map(({pokemon_species}) => {
                const pokemon = getSpecieInfo(pokemon_species.url);
                return {
                    ...pokemon,
                    ...getVarietyForRegion(pokemon_species.url, regionId),
                    "region": regionName,
                    ...calcRates(generationId, pokemon)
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

        missingPokemon.push({
            ...specieInfo,
            ...getVarietyForRegion(pokemon_species.url, regionId),
            "region": regionName,
            ...calcRates(specieInfo.generation, specieInfo)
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

Object.values(result).forEach((data) => {
    const chains = Object.values(data).reduce((acc, pokemon) => {
        if (!acc[pokemon.chain]) {
            acc[pokemon.chain] = []
        }
        acc[pokemon.chain].push(pokemon);
        return acc;
    }, {});

    Object.values(chains).forEach((chain) => {
        if (!chain.map(({form}) => form).includes(1)) {
            chain.forEach((evolution) => {
                evolution.form -= 1;
            })
        }
    });

    Object.values(chains).forEach((chain) => {
        if (!chain.map(({form}) => form).includes(1)) {
            console.log("Missing evolution form info", chain);
        }
    });
});

const index = {
    "regions": Object.keys(result),
    "types": allTypes,
    badges,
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
