/* eslint-disable */

const fs = require("fs");
const path = require("path");
const { prepareAssets } = require("./_images");
const assets = prepareAssets();
const pokedexData = require("../api-data/data/api/v2/pokedex/");
const pokedexFullData = require("../api-data/data/api/v2/pokedex/1");
const regionsData = require("../api-data/data/api/v2/region/");
const typesData = require("../api-data/data/api/v2/type/");
const badges = require("./Badges.json");
const { todo } = require("./_log");

const images = fs.readdirSync(path.join(assets, "img/pokemon")).map(f => "img/pokemon/" + f);

const galar = require("./Galar");
const mega = require("./Mega");
const paldea = require("./Paldea");
const pokedexTexts = require("./pokedexTexts");
const minLevels = require("./MinLevels");

const result = {};

const allRegions = {};
regionsData.results.forEach((region) => {
    const details = require(`../api-data/data${region.url}`);
    const { name } = details.names.find(({ language }) => language.name === "fr") || details.names.find(({ language }) => language.name === "en");
    allRegions[region.name] = name;
});

const allTypes = {};
typesData.results.forEach((type) => {
    const details = require(`../api-data/data${type.url}`);
    const { name } = details.names.find(({ language }) => language.name === "fr") || details.names.find(({ language }) => language.name === "en");
    allTypes[type.name] = name;
});

// Hisui n'est pas une génération : ses espèces propres (899-905) sont de génération 8
const generationRegions = Object.entries(allRegions).filter(([regionId]) => regionId !== "hisui");
const HISUI_GENERATION = 8;
const getRegionGeneration = (regionId) => regionId === "hisui" ? HISUI_GENERATION : generationRegions.findIndex(([id]) => id === regionId) + 1;
const paldeaForms = paldea.flatMap(({ variants = [] }) => variants);
const MAX_ID = 1025;
const MAX_ID_KALOS = 898;
const FIRST_PALDEA_ID = 906;

const getPokemonForm = (evolutionChain, chain, name, index = 1) => {
    if (evolutionChain.species.name === name) {
        const details = evolutionChain.evolution_details.filter(({ region }) => !region);
        const levels = Array.from(new Set((details.length ? details : evolutionChain.evolution_details).map(({ min_level }) => min_level).filter(Boolean)));
        if (levels.length > 1) {
            throw levels;
        }
        const [minLevel] = levels;
        if (minLevel === null) {
            throw levels;
        }

        return { "form": index, chain, minLevel };
    }

    for (let i = 0; i < evolutionChain.evolves_to.length; i++) {
        const pokemonForm = getPokemonForm(evolutionChain.evolves_to[i], chain, name, index + 1);
        if (pokemonForm.form !== 0) {
            return pokemonForm;
        }
    }

    return { "form": 0, chain };
}

const getDisplayTexts = (url, region) => {

    const species = require(`../api-data/data${url}`);
    const { id } = species;

    const { pokemonTexts = [] } = pokedexTexts.find(pokemon => pokemon.id === id) || {};

    const displayTexts = Array.from(new Set(pokemonTexts.filter(text => text.region === region).map(({ text }) => text)));
    if (displayTexts.length === 0) {
        // pas de texte pour cette région (ex. Hisui, espèces d'une autre région intégrées à Kalos) : repli sur les autres régions
        displayTexts.push(...new Set(pokemonTexts.map(({ text }) => text)));
    }
    if (id === 182 && displayTexts.length === 0) {
        displayTexts.push(...[
            "Ce Pokémon vit en nombre dans les tropiques. Quand il danse, ses pétales frottent les uns contre les autres et émettent un son mélodieux.",
            "Les Joliflor se réunissent parfois pour danser. On pense que c'est un rituel pour invoquer le soleil."
        ])
    }
    if (displayTexts.length === 0) {
        todo(`aucun texte de Pokédex pour #${id} en ${region}`);
    }

    return {
        "displayTexts": Object.values(displayTexts.reduce((acc, curr) => {
            acc[curr.toLowerCase()] = curr;
            return acc;
        }, {}))
    };
}

const getSpecieInfo = (url) => {
    const species = require(`../api-data/data${url}`);
    const { id, names = [], is_legendary, is_mythical, evolution_chain, capture_rate } = species;
    const { name } = names.find(({ language }) => language.name === "fr") || {};

    const generation = species.generation && Number.parseInt(species.generation.url.split("/")[4], 10);
    const img = `img/pokemon/${id}.png`;

    let form = 1;
    let chain = null;
    let fromBaby = 0;
    let minLevel = undefined;
    if (evolution_chain) {
        const { chain: evolutionChain } = require(`../api-data/data${evolution_chain.url}`);
        const evolutionChainId = evolution_chain.url.split("/")[4];
        if (evolutionChain.is_baby) {
            fromBaby = Number.parseInt(evolutionChain.species.url.split("/")[4], 10);
        }

        const pokemonForm = getPokemonForm(evolutionChain, evolutionChainId, species.name);

        if (id === 489 || id === 490) {
            form = 1;
            chain = id.toString();
        } else {
            form = pokemonForm.form;
            chain = pokemonForm.chain;
        }

        minLevel = pokemonForm.minLevel;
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
        ...buildStarter(810),
        ...buildStarter(906)
    ].includes(id);

    return {
        id,
        name,
        img,
        generation,
        "isLegendary": is_legendary,
        "isMythical": is_mythical,
        fromBaby,
        isStarter,
        form,
        chain,
        minLevel,
        captureRate: Math.ceil(capture_rate / 15)
    };
};

const getTypes = types => {
    const typesNames = types.map(({ type }) => type.name);

    return {
        "type1": typesNames[0],
        "type2": typesNames[1] || typesNames[0],
    }
}

const getEvolutionRequiredRegion = (url, region) => {
    const species = require(`../api-data/data${url}`);
    if (!species.evolution_chain) {
        return null;
    }

    const { chain } = require(`../api-data/data${species.evolution_chain.url}`);
    let requiredRegion = null;

    const findSpecies = (node) => {
        if (node.species.name === species.name) {
            const hasRequiredRegion = (node.evolution_details || []).some(
                ({ required_pokemon_form }) => required_pokemon_form &&
                    required_pokemon_form.name && required_pokemon_form.name.endsWith(`-${region}`)
            );
            requiredRegion = hasRequiredRegion ? region : null;
            return true;
        }

        return (node.evolves_to || []).some(findSpecies);
    };

    findSpecies(chain);
    return requiredRegion;
};

const getVarietyForRegion = (url, region, name) => {
    const species = require(`../api-data/data${url}`);
    const { id, varieties } = species;

    const details = require(`../api-data/data/api/v2/pokemon/${id}`);
    let useTypes = details.types;
    const pastTypes = details.past_types;
    if (pastTypes.length > 0) {
        if (pastTypes.length > 1) {
            throw "pastTypes" + id
        }

        const pastTypesGenerationId = pastTypes[0].generation.url.split('/')[4];
        const generationId = getRegionGeneration(region);

        if (generationId <= pastTypesGenerationId) {
            useTypes = pastTypes[0].types;
        }
    }

    const variety = getTypes(useTypes);
    variety.variants = [];

    const evolutionRequiredRegion = getEvolutionRequiredRegion(url, region);
    if (evolutionRequiredRegion) {
        variety.evolutionRequiredRegion = evolutionRequiredRegion;
    }

    varieties
        .filter(({ is_default }) => !is_default)
        .forEach(({ pokemon }) => {
            const varietyName = pokemon.name;
            // const varietyParts = varietyName.split("-");
            // varietyParts.shift(); // remove first part
            // const varietySuffix = varietyParts.join("-");
            const variantId = pokemon.url.split('/')[4];
            const variant = require(`../api-data/data/api/v2/pokemon/${variantId}`);
            const { type1, type2 } = getTypes(variant.types);

            if (varietyName.includes("-mega")) {
                // const suffix = varietyName.includes("-mega-x") ?
                //     " X" : varietyName.includes("-mega-y") ? " Y" : "";

                // const variant = {
                //     name: `Méga-${name}${suffix}`,
                //     img: `img/pokemon/${id}-${varietySuffix}.png`,
                //     type1,
                //     type2
                // }

                // if (!variety.variants.some(({img}) => img === variant.img)) {
                //     variety.variants.push(variant);
                // }
            } else if (varietyName.includes("-alola") && region === "alola") {
                variety.img = `img/pokemon/${id}-alola.png`;
                variety.type1 = type1;
                variety.type2 = type2;
            } else if (varietyName.includes("-hisui") && region === "hisui") {
                variety.img = `img/pokemon/${id}-hisui.png`;
                variety.type1 = type1;
                variety.type2 = type2;
            } else if (varietyName.includes("-gmax")) {
                // const variant = {
                //     name: `${name} Gigamax`,
                //     img: `img/pokemon/${id}-${varietySuffix}.png`,
                //     type1,
                //     type2
                // }

                // if (!variety.variants.some(({img}) => img === variant.img)) {
                //     variety.variants.push(variant);
                // }
            } else {
                // console.log(varietyName);
            }

            if (variety.img) {
                fs.access(path.join(assets, variety.img), fs.F_OK, (err) => {
                    if (err) {
                        todo(`image absente : assets/${variety.img}`);
                    }
                })
            }

            if (variety.variants) {
                variety.variants.forEach(({ img }) => {
                    fs.access(path.join(assets, img), fs.F_OK, (err) => {
                        if (err) {
                            todo(`image absente : assets/${img}`);
                        }
                    })
                })
            }
        });

    if (region === "galar") {
        const pokemonGalar = galar.find(pokemon => pokemon.id === id)
        if (pokemonGalar) {
            variety.img = `img/pokemon/${id}-galar.png`;
            Object.assign(variety, pokemonGalar);
        }
        // else if ([3, 9, 809].includes(id)) {
        //     variety.variants = [{
        //         "name": variety.name,
        //         "img": `img/pokemon/${id}-gmax.png`,
        //         "type1": variety.type1,
        //         "type2": variety.type2,
        //     }];
        // }
    }

    if (region === "paldea") {
        const pokemonPaldea = paldea.find(pokemon => pokemon.id === id);
        if (pokemonPaldea) {
            const { img, type1, type2, variants = [] } = pokemonPaldea;
            if (img) {
                Object.assign(variety, { img, type1, type2 });
            }
            variety.variants.push(...variants.map((variant) => ({ ...variant })));
        }
    }

    images.forEach(file => {
        if (file.includes("/" + id + "-")) {
            // Darumacho : le mode Transe suit la forme (Unys ou Galar) et change de types
            if (id === 555) {
                const [zen, type1, type2] = variety.img && variety.img.includes("-galar") ?
                    ["555-galar-zen", "ice", "fire"] : ["555-zen", "fire", "psychic"];
                if (file.endsWith(`/${zen}.png`)) {
                    variety.variants.push({ "name": variety.name, "img": file, type1, type2 });
                }
                return;
            }

            if (["-mega", "-alola", "-gmax", "-galar", "-paldea", "-hisui"].some(pattern => file.includes(pattern))) {
                return;
            }

            if (!variety.variants.some(({ img }) => img === file)) {
                if (id === 493) {
                    const [type] = file.split('-')[1].split('.');
                    variety.variants.push({
                        "name": variety.name,
                        "img": file,
                        "type1": type,
                        "type2": type,
                    });
                } else {
                    variety.variants.push({
                        "name": variety.name,
                        "img": file,
                        "type1": variety.type1,
                        "type2": variety.type2,
                    });
                }

            }
        }
    });

    mega.filter(custom => custom.id === id).forEach(custom => {
        if (variety.img) {
            const [noExt] = variety.img.split(".");
            const baseImg = noExt.split("/").pop();
            if (!custom.img.includes(baseImg)) {
                return;
            }
        }

        const [, variantRegion] = custom.img.split("-");
        if (Object.keys(allRegions).includes(variantRegion) && variantRegion !== region) {
            return;
        }

        variety.variants.push({
            "modifier": custom.modifier,
            "img": custom.img,
            "type1": custom.type1,
            "type2": custom.type2,
        });
    });

    return variety;
}

const calcRates = (generationId, pokemon) => {
    const { isLegendary, isMythical, fromBaby, isStarter, generation, form, captureRate, img } = pokemon;

    let useMaxRate = generation === generationId;
    if (img.includes("galar") || img.includes("alola") || img.includes("paldea") || img.includes("hisui")) {
        useMaxRate = true;
    }

    if (isMythical) {
        return {
            rate: useMaxRate ? 1 : 0,
            rateType: "mythical"
        }
    }

    if (isLegendary) {
        return {
            rate: useMaxRate ? 2 : 0,
            rateType: "legendary"
        }
    }

    if (fromBaby) {
        const rates = [-1, 30, 45, 15, 7];
        return {
            rate: rates[form],
            rateType: "baby"
        }
    }

    if (isStarter) {
        const rates = [-1, 30, 15, 5, 3];
        return {
            rate: useMaxRate ? rates[form] : 0,
            rateType: "starter"
        }
    }

    const rates = [-1, 8, 7, 3, 1];
    const rate = rates[form] * captureRate;
    return {
        rate: useMaxRate ? rate : Math.ceil(rate / 3),
        rateType: "common"
    }
}

pokedexData.results.forEach((pokedex) => {
    const details = require(`../api-data/data${pokedex.url}`);
    if (!details.version_groups.find(version => ["heartgold-soulsilver", "omega-ruby-alpha-sapphire", "lets-go", "diamond-pearl", "black-white", "champions"].includes(version.name))) {
        if (details.region) {
            const regionId = details.region.name;
            const regionName = allRegions[regionId];

            const isZA = details.version_groups.some(({ name }) => name === "legends-za");
            // Z-A complète Kalos ; Paldea réunit les Pokédex paldea, kitakami et blueberry
            const isAddition = isZA || regionId === "paldea";
            const existingIds = isAddition ? (result[regionName] || []).map(({ id }) => id) : [];
            const maxId = isZA ? MAX_ID_KALOS : MAX_ID;
            const pokemons = details.pokemon_entries.filter(({ entry_number, pokemon_species }) => {
                const id = Number.parseInt(pokemon_species.url.split("/")[4], 10);
                if (id > maxId || existingIds.includes(id)) {
                    return false;
                }
                // les légendaires d'une autre génération auraient un taux nul (ils restent dans leur région d'origine)
                const { isLegendary, isMythical, generation } = getSpecieInfo(pokemon_species.url);
                return !(isAddition || regionId === "hisui") || !(isLegendary || isMythical) || generation === getRegionGeneration(regionId);
            }).map(({ pokemon_species }) => {
                const pokemon = getSpecieInfo(pokemon_species.url);
                return {
                    ...pokemon,
                    ...getVarietyForRegion(pokemon_species.url, regionId, pokemon.name),
                    ...getDisplayTexts(pokemon_species.url, regionName),
                    "region": regionName
                };
            });

            if (!result[regionName]) {
                result[regionName] = pokemons;
            } else if (isAddition || regionName === "Kalos") {
                const existingIds = result[regionName].map(({ id }) => id);
                const newIds = pokemons.map(({ id }) => id);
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
pokedexFullData.pokemon_entries.forEach(({ entry_number, pokemon_species }) => {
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

    if (!found && entry_number <= MAX_ID) {
        const specieInfo = getSpecieInfo(pokemon_species.url)
        const [regionId, regionName] = generationRegions[specieInfo.generation - 1];

        const pokemon = {
            ...specieInfo,
            ...getVarietyForRegion(pokemon_species.url, regionId, specieInfo.name),
            ...getDisplayTexts(pokemon_species.url, regionName),
            "region": regionName
        };
        missingPokemon.push(pokemon);
    }
});

[
    {
        region: "Kalos",
        pokemonIds: [
            252, 253, 254,
            255, 256, 257,
            258, 259, 260,
            322, 323,
            361, 362,
            374, 375, 376,
            380, 381,
            382, 383, 384,
            427, 428
        ]
    },
    {
        region: "Galar",
        pokemonIds: [
            144, 145, 146,
            79, 80, 199
        ]
    },
    {
        region: "Galar",
        pokemonIds: [
            1, 2, 3,
            7, 8, 9,
            808, 809
        ]
    }
].forEach(({ region, pokemonIds }) => pokemonIds.forEach((id) => {
    const pokemonSpeciesUrl = "/api/v2/pokemon-species/" + id + "/";
    const specieInfo = getSpecieInfo(pokemonSpeciesUrl);
    const [regionId, regionName] = Object.entries(allRegions).find((infoRegion) => infoRegion[1] === region);

    const pokemon = {
        ...specieInfo,
        ...getVarietyForRegion(pokemonSpeciesUrl, regionId, specieInfo.name),
        ...getDisplayTexts(pokemonSpeciesUrl, regionName),
        "region": regionName
    };
    missingPokemon.push(pokemon);
}));

missingPokemon.forEach(pokemon => {
    const pokedexRegion = result[pokemon.region];
    const previousPokemon = pokedexRegion.find(({ id }) => id === (pokemon.id - 1));
    if (!previousPokemon) {
        const nextPokemon = pokedexRegion.find(({ id }) => id === (pokemon.id + 1));
        if (!nextPokemon) {
            if (pokemon.rate > 0) {
                todo(`#${pokemon.id} ${pokemon.name} absent du Pokédex ${pokemon.region}`);
            }
            pokedexRegion.push(pokemon);
        }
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
        if (!chain.map(({ form }) => form).includes(1)) {
            chain.forEach((evolution) => {
                evolution.form -= 1;
            })
        }
    });

    Object.values(chains).forEach((chain) => {
        if (!chain.map(({ form }) => form).includes(1)) {
            todo(`chaîne d'évolution sans forme 1 : ${chain.map(({ id, name }) => `#${id} ${name}`).join(", ")}`);
        }
    });
});

images.forEach(file => {
    let found = false;
    Object.values(result).forEach((data) => {
        Object.values(data).forEach((pokemon) => {
            if (pokemon.img === file || pokemon.variants.map(({ img }) => img).includes(file)) {
                found = true;
                return;
            }
        });

        if (found) {
            return;
        }
    });

    if (!found) {
        if (!["-gmax", "-mega", "-cap"].some(pattern => file.includes(pattern))) {
            todo(`image non utilisée par un Pokédex : assets/${file}`);
        }
    }
});

let longestPokemonName = "";
const missingPokemonMinLevel = [];
Object.entries(result).forEach(([region, data]) => {
    const generationId = getRegionGeneration(Object.keys(allRegions).find((id) => allRegions[id] === region));
    Object.values(data).forEach((pokemon) => {
        if (pokemon.name.length > longestPokemonName.length) {
            longestPokemonName = pokemon.name;
        }

        if ([413, 423, 586].includes(pokemon.id)) {
            const parentsImages = {
                "img/pokemon/413.png": "img/pokemon/412.png",
                "img/pokemon/413-sandy.png": "img/pokemon/412-sandy.png",
                "img/pokemon/413-trash.png": "img/pokemon/412-trash.png",

                "img/pokemon/423.png": "img/pokemon/422.png",
                "img/pokemon/423-west.png": "img/pokemon/422-west.png",

                "img/pokemon/586.png": "img/pokemon/585.png",
                "img/pokemon/586-autumn.png": "img/pokemon/585-autumn.png",
                "img/pokemon/586-summer.png": "img/pokemon/585-summer.png",
                "img/pokemon/586-winter.png": "img/pokemon/585-winter.png",
            };

            pokemon.parentImg = parentsImages[pokemon.img];
            if (!pokemon.parentImg) {
                throw pokemon.img;
            }

            pokemon.variants.filter(variant => !variant.img.includes("-mega")).forEach(variant => {
                variant.parentImg = parentsImages[variant.img];
                if (!variant.parentImg) {
                    throw variant.img;
                }
            })
        }

        const babyId = pokemon.fromBaby;
        if (babyId && !data.some(({ id }) => id === babyId)) {
            pokemon.form += 1;
        }
        let generation = Math.max(...data.filter(({ chain }) => pokemon.chain === chain).map(({ generation }) => generation));
        if (pokemon.id === 808 || pokemon.id === 809) {
            generation += 1;
        }
        Object.assign(pokemon, calcRates(generationId, {
            ...pokemon,
            generation
        }));
        if (babyId && !data.some(({ id }) => id === babyId)) {
            pokemon.form -= 1;
        }

        if (!pokemon.minLevel) {
            const { location_area_encounters } = require(`../api-data/data/api/v2/pokemon/${pokemon.id}`);
            const encounters = require(`../api-data/data${location_area_encounters}`);
            const levels = Array.from(new Set(
                encounters.flatMap(({ version_details }) =>
                    version_details.flatMap(({ encounter_details }) =>
                        encounter_details.map(({ min_level }) => min_level)))
            ));

            let minLevel;
            if (levels.length > 0) {
                minLevel = Math.min(...levels)
            } else {
                if (!pokemon.isMythical && !pokemon.isLegendary) {
                    if (!pokemon.fromBaby) {
                        if (pokemon.form === 3) {
                            minLevel = 36;
                        } else if (pokemon.form === 2) {
                            minLevel = 24;
                        }
                    } else {
                        if (pokemon.form === 3) {
                            minLevel = 32;
                        } else if (pokemon.form === 2) {
                            minLevel = 28;
                        }
                    }
                }
            }

            if (minLevel === 0) {
                todo(`niveau minimum nul pour ${pokemon.name}`);
            }

            pokemon.minLevel = minLevel;
        }

        const confLevels = minLevels.find(({ id }) => pokemon.id === id);
        if (confLevels) {
            pokemon.minLevel = confLevels.minLevel;
        }

        // Écarlate/Violet n'a pas de données de rencontre dans PokeAPI
        if (!pokemon.minLevel && pokemon.id >= FIRST_PALDEA_ID && pokemon.form === 1) {
            pokemon.minLevel = 5;
        }

        if (!pokemon.minLevel) {
            if (!missingPokemonMinLevel.find(({ id }) => pokemon.id === id)) {
                missingPokemonMinLevel.push({
                    id: pokemon.id,
                    name: pokemon.name,
                    minLevel: 999
                })
            }
        }
    });
});

const skins = new Set();
Object.values(result).forEach((data) => {
    Object.values(data).forEach((pokemon) => {
        pokemon.variants.forEach(variant => skins.add(variant.img));
        let minLevels = data.filter(({ chain, form }) => pokemon.chain === chain && (pokemon.form + 1) === form)
            .map(({ minLevel }) => minLevel).filter(Boolean);
        pokemon.maxLevel = minLevels.length === 0 ? 100 : Math.min(...minLevels);

        if (pokemon.maxLevel < pokemon.minLevel) {
            data.filter(({ chain, form, minLevel }) => pokemon.chain === chain && (pokemon.form + 1) === form && minLevel < pokemon.minLevel)
                .filter(mustFix => !missingPokemonMinLevel.find(({ id }) => mustFix.id === id))
                .forEach(({ id, name }) => missingPokemonMinLevel.push({ id, name, minLevel: 999 }));
        }
    })
});

missingPokemonMinLevel.forEach(({ id, name }) => todo(`niveau minimum à définir pour #${id} ${name} (tools/MinLevels.json)`));
console.log("Nom le plus long :", longestPokemonName);

// Ordre de progression (sortie des jeux) ; Safari est ajouté en dernier à l'exécution (Regions.js)
const regionsOrder = ["Kanto", "Johto", "Hoenn", "Sinnoh", "Unys", "Kalos", "Alola", "Galar", "Hisui", "Paldea"];
const unorderedRegions = Object.keys(result).filter(region => !regionsOrder.includes(region));
if (unorderedRegions.length) {
    throw new Error("Région absente de regionsOrder : " + unorderedRegions.join(", "));
}

const index = {
    "regions": regionsOrder.filter(region => result[region]),
    "types": allTypes,
    badges,
    "totalPokemon": new Set(Object.values(result).flatMap(u => u).map(({ id }) => id)).size,
    "totalSkins": skins.size
};

fs.writeFile("./src/core/pokedex/index.json", JSON.stringify(index, null, 4), (err) => {
    if (err) {
        return console.log(err);
    }
});

Object.entries(result).forEach(([region, data]) => {
    fs.writeFile("./src/core/pokedex/pokedex." + region + ".json", JSON.stringify(data.filter(({ rate }) => rate > 0), null, 4), (err) => {
        if (err) {
            return console.log(err);
        }
    });
});
