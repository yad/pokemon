import gitInfo from 'react-git-info/macro';

import React, { useEffect } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Container from '@material-ui/core/Container';
import Menu from "./components/Menu";
import PokemonList from "./components/PokemonList";
import Pokeball from "./components/Pokeball";
import Evolve from "./components/Evolve";
import Character from "./components/Character";
import PokemonDetails from './components/PokemonDetails';
import Map from './components/Map';
import ProfilesList from './components/ProfilesList';
import Pokamera from "./components/Pokamera"
import Footer from "./components/Footer"

import { saveAs } from 'file-saver';
import { useFilePicker } from 'use-file-picker';

import {
  getConfig, getProfiles,
  getSave, saveTrainerCaught, saveTrainerPokedex, saveTrainerSettings, saveTrainerVariants, getLastSaveProfile, resetSave,
  getPokedex, getTrainerPokedex, hasAllPokemonType, shouldEvolve,
  getTrainerRegions, isRegionRadarUnlocked, isRegionCompleted, isNextRegionUnlocked, getLastUuid,
  generateEncounters, getNextUncaughtEncounters, getPokedexRarity,
  getBadgeForTypeRegion, getBadgesForRegion, getTypeLabel
} from "./core";

const routes = {
  "profiles": { "page": "profiles" },
  "encounters": { "page": "encounters" },
  "pokedex": { "page": "pokedex" },
  "rewards": { "page": "rewards" },
  "maps": { "page": "maps" },
  "pokeradar": { "page": "pokeradar" },
  "rarity": { "page": "rarity" },
  "pokamera": { "page": "pokamera" },
  "noMorePokemons": { "id": "noMorePokemons", "page": "character", "message": "Hey ! Il n'y a plus de Pokémon, reviens un peu plus tard !" },
  "default": { "page": "default" }
};

const useStyles = makeStyles(() => ({
  wrapper: ({route}) => ({
    backgroundImage: "url('img/placeholder.jpg')",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    backgroundAttachment: "fixed",
    backgroundSize: "cover",
    height: "100%",
    minHeight: "100vh",
    paddingBottom: [routes.encounters.page, routes.pokedex.page].includes(route.page) ? "86px" : "0px"
  }),
  cardGrid: {
    display: 'flex',
    paddingTop: 0
  },
}));

const App = () => {
  const { maxCaughtTries, caughtRate, radarMaxDisplay } = getConfig();

  const trainers = getProfiles();

  const [trainer, setTrainer] = React.useState("");
  const [trainerAllCaught, setTrainerAllCaught] = React.useState({});
  const [trainerStatsPokedex, setTrainerStatsPokedex] = React.useState({});
  const [trainerVariants, setTrainerVariants] = React.useState([]);
  const [settings, setSettings] = React.useState({
    "region": ""
  });
  const [route, setRoute] = React.useState(routes.default);
  const [displayedPokemons, setDisplayedPokemons] = React.useState([]);
  const [lastUUID, setLastUUID] = React.useState("-1");

  const [pokedexPagination, setPokedexPagination] = React.useState({
    "index": 0,
    "pagination": []
  });

  const classes = useStyles({route});

  const addRegionCaught = (newTrainerAllCaught, newTrainerStatsPokedex, region, uuid, pokemon) => {
    if (!newTrainerAllCaught[region]) {
      newTrainerAllCaught[region] = {};
    }

    if (newTrainerAllCaught[region][uuid] && newTrainerAllCaught[region][uuid].id) {
      console.error("ALREADY CAUGHT:", region, uuid, pokemon)
    } else {
      newTrainerAllCaught[region][uuid] = {
        id: pokemon.id,
        escaped: pokemon.escaped,
        retry: pokemon.retry,
      };

      const id = pokemon.id || pokemon.escaped || pokemon.retry;
      if (newTrainerStatsPokedex[id]) {
        newTrainerStatsPokedex[id].count += (pokemon.escaped || pokemon.retry) ? 0 : 1;
        newTrainerStatsPokedex[id].status = newTrainerStatsPokedex[id].count === 0 ? "view" : "caught";
      } else {
        newTrainerStatsPokedex[id] = {
          "count": (pokemon.escaped || pokemon.retry) ? 0 : 1,
          "status": (pokemon.escaped || pokemon.retry) ? "view" : "caught"
        }
      }
    }

    return { newTrainerAllCaught, newTrainerStatsPokedex };
  };

  const [openFileSelector, { filesContent, loading }] = useFilePicker({
    accept: '.json',
  });

  if (filesContent.length === 1 && !loading) {
    try {
      const data = JSON.parse(filesContent[0].content);

      if (data.caught) {
        let newTrainerAllCaught = trainerAllCaught;
        let newTrainerStatsPokedex = trainerStatsPokedex;
        Object.entries(data.caught).forEach(([region, caught]) => Object.entries(caught).forEach(([uuid, pokemon]) => {
          const result = addRegionCaught(newTrainerAllCaught, newTrainerStatsPokedex, region, uuid, pokemon);
          // eslint-disable-next-line prefer-destructuring
          newTrainerAllCaught = result.newTrainerAllCaught;
          // eslint-disable-next-line prefer-destructuring
          newTrainerStatsPokedex = result.newTrainerStatsPokedex;
        }));
        saveTrainerCaught(trainer, newTrainerAllCaught);
        saveTrainerPokedex(trainer, newTrainerStatsPokedex);
      }

      if (data.variants) {
        const newTrainerVariants = Array.from(new Set([...trainerVariants, ...data.variants]));
        saveTrainerVariants(trainer, newTrainerVariants);
      }

      document.location.reload();
    } catch (error) {
      console.log(error)
    }
  }

  const saveRegionCaught = (region, uuid, pokemon) => {
    const newSettings = {
      ...settings,
      "lastSave": Date.now()
    };

    const { newTrainerAllCaught, newTrainerStatsPokedex } = addRegionCaught(trainerAllCaught, trainerStatsPokedex, region, uuid, pokemon);
    saveTrainerSettings(trainer, newSettings);
    saveTrainerCaught(trainer, newTrainerAllCaught);
    saveTrainerPokedex(trainer, newTrainerStatsPokedex);

    let newTrainerVariants = trainerVariants;
    if (pokemon.img.includes("-")) {
      newTrainerVariants = Array.from(new Set([...newTrainerVariants, pokemon.img]))
      saveTrainerVariants(trainer, newTrainerVariants);
    }

    return { newSettings, newTrainerAllCaught, newTrainerStatsPokedex, newTrainerVariants };
  };

  const updateRegionCaught = (newSettings, newTrainerAllCaught, newTrainerStatsPokedex, newTrainerVariants) => {
    setSettings(newSettings);
    setTrainerAllCaught(newTrainerAllCaught);
    setTrainerStatsPokedex(newTrainerStatsPokedex);
    setTrainerVariants(newTrainerVariants);
  };

  const pokedex = settings.region ? getPokedex(settings.region) : [];
  const { trainerPokedex, caughtNumber, maxCaught, caughtPercent } = getTrainerPokedex(pokedex, trainerStatsPokedex);
  const regions = getTrainerRegions(trainerStatsPokedex);
  const getEncounters = (allCaught, stats, variants, currentRegion) => generateEncounters(getPokedex(currentRegion), allCaught, stats, variants, getTrainerRegions(stats), currentRegion);

  const home = (allCaught, stats, variants, region) => {
    const newDisplayedPokemons = getEncounters(allCaught, stats, variants, region);
    if (newDisplayedPokemons.length === 0) {
      setRoute(routes.noMorePokemons);
    } else {
      setDisplayedPokemons(newDisplayedPokemons);
      setRoute(routes.encounters);
    }
  };

  routes.delete = {
    "page": "character", "message": "Oh, tu es sûr(e) de vouloir recommencer ton aventure ?", "options": [
      { "label": "Non !", "action": () => home(trainerAllCaught, trainerStatsPokedex, trainerVariants, settings.region) },
      {
        "label": "Oui !",
        "action": () => {
          resetSave(trainer);
          document.location.reload();
        }
      }
    ]
  };

  routes.backup = {
    "page": "character", "message": "Veux-tu expédier une copie de tes Pokémon par courrier ?", "options": [
      { "label": "Non !", "action": () => home(trainerAllCaught, trainerStatsPokedex, trainerVariants, settings.region) },
      {
        "label": "Oui !",
        "action": () => {
          home(trainerAllCaught, trainerStatsPokedex, settings.region);
          const save = getSave(trainer);
          const blob = new Blob([JSON.stringify(save)], {type: "text/plain;charset=utf-8"});
          saveAs(blob, `${trainer}.${Date.now()}.json`);
        }
      }
    ]
  };

  routes.restore = {
    "page": "character", "message": "Veux-tu récupérer les Pokémon d'un courrier ?", "options": [
      { "label": "Non !", "action": () => home(trainerAllCaught, trainerStatsPokedex, trainerVariants, settings.region) },
      {
        "label": "Oui !",
        "action": () => openFileSelector()
      }
    ]
  };

  routes.assets = {
    "page": "character", "message": "Veux-tu vraiment supprimer le cache ? Ta sauvegarde ne sera pas supprimée.", "options": [
      { "label": "Non !", "action": () => home(trainerAllCaught, trainerStatsPokedex, trainerVariants, settings.region) },
      {
        "label": "Oui !",
        "action": () => caches.keys().
          then((keyList) => Promise.all(keyList.map((key) => caches.delete(key))).
            then(() => document.location.reload()))
      }
    ]
  };

  const commitDate = new Date(gitInfo().commit.date);
  const version = `${commitDate.toLocaleDateString([], {day: "2-digit", month: "2-digit", year: "2-digit"})} ${commitDate.toLocaleTimeString([], {timeStyle: 'short'})}`;

  const menu = [
    { label: "Aventure", img: "adventure", action: () => home(trainerAllCaught, trainerStatsPokedex, trainerVariants, settings.region) },
    { label: "Pokedex", img: "pokedex", action: () => setRoute(routes.pokedex) },
    { label: "Carte", img: "maps", action: () => setRoute(routes.maps) },
    { label: "Badges", img: "rewards", action: () => setRoute(routes.rewards) },
    { label: "Profiles", img: "profiles", action: () => setRoute(routes.profiles) },
    { label: "Pokéradar", img: "pokeradar", action: () => {
      const regionRadarUnlocked = isRegionRadarUnlocked(trainerStatsPokedex, settings.region);
      return regionRadarUnlocked.result
        ? setRoute(routes.pokeradar)
        : setRoute({
          "page": "character",
          message: `Tu n'as pas encore capturé assez de Pokémon à ${settings.region} pour accéder au Pokéradar. Cette technologie te notifie lorsqu'un Pokémon inconnu apparait !`,
          action: () => home(trainerAllCaught, trainerStatsPokedex, trainerVariants, settings.region)
        });
    }},
    { label: "Pokamera", img: "pokamera", action: () => setRoute(routes.pokamera) },
    { label: "Rareté", img: "rarity", action: () => setRoute(routes.rarity) },
    { label: "Sauvegarder", img: "backup", action: () => setRoute(routes.backup) },
    { label: "Restaurer", img: "restore", action: () => setRoute(routes.restore) },
    { label: "Réinitialiser", img: "delete", action: () => setRoute(routes.delete) },
    { label: `Ver. ${version}`, img: "assets", action: () => setRoute(routes.assets) }
  ];

  const renderMenu = () => {
    if (trainer) {
      return (<Menu trainer={trainer} region={settings.region} caughtNumber={caughtNumber} maxCaught={maxCaught} caughtPercent={caughtPercent} menu={menu} />);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (route.page === routes.encounters.page || route.id === routes.noMorePokemons.id) {
        const uuid = getLastUuid();
        if (uuid !== lastUUID) {
          setLastUUID(uuid);
          const newDisplayedPokemons = getEncounters(trainerAllCaught, trainerStatsPokedex, trainerVariants, settings.region);
          if (newDisplayedPokemons.length === 0) {
            if (route.id !== routes.noMorePokemons.id) {
              setRoute(routes.noMorePokemons);
            }
          } else {
            setDisplayedPokemons(newDisplayedPokemons);
            if (route.page !== routes.encounters.page) {
              setRoute(routes.encounters);
            }
          }
        }
      }
    }, 100);

    // returned function will be called on component unmount
    return () => {
      clearInterval(interval);
    }
  });

  const changeRegion = (region) => {
    const newSettings = {
      ...settings,
      region,
      "lastSave": Date.now()
    };
    setSettings(newSettings);
    saveTrainerSettings(trainer, newSettings);
  };

  const onCaught = (action, { type }) => {
    const champion = getBadgeForTypeRegion(type, settings.region);
    let message = `Félicitations ! Tu as capturé tous les Pokémon de type ${getTypeLabel(type)} !`;
    if (champion) {
      message += `\nmoi ${champion.characterName} te remets le ${champion.badgeLabel} !`;
    }

    setRoute({ "page": "character", "character": champion, message, action });
  };

  const evolves = (action, { pokemon, evolvePokemon }) => {
    if (evolvePokemon) {
      setRoute({ "page": "evolve", pokemon, evolvePokemon, action });
    } else {
      action(pokemon);
    }
  };

  const events = [
    {
      "condition": ({ status, type1 }, {newTrainerStatsPokedex}) => (status !== "caught") && hasAllPokemonType(pokedex, newTrainerStatsPokedex, type1),
      "action": onCaught
    },
    {
      "condition": ({ status, type1, type2 }, {newTrainerStatsPokedex}) => (status !== "caught") && (type1 !== type2) && hasAllPokemonType(pokedex, newTrainerStatsPokedex, type2),
      "action": onCaught
    },
    {
      "condition": (pokemon, {newSettings, newTrainerStatsPokedex, newTrainerVariants}) => shouldEvolve(newTrainerStatsPokedex, newTrainerVariants, pokemon, regions, newSettings.region),
      "action": evolves
    },
    {
      "condition": ({ status, region }, {newTrainerStatsPokedex}) => {
        const regionCompleted = isRegionCompleted(newTrainerStatsPokedex, region);
        return (status !== "caught") && regionCompleted && regionCompleted.isEvent && regionCompleted;
      },
      "action": (action, { "caughtNumber": count, region }) => setRoute({ "page": "character", message: `Félicitation tu as capturé les ${count} Pokemon de ${region} !`, action })
    },
    {
      "condition": ({ status, region }, {newTrainerStatsPokedex}) => {
        const nextRegionUnlocked = isNextRegionUnlocked(newTrainerStatsPokedex, region);
        return (status !== "caught") && nextRegionUnlocked && nextRegionUnlocked.isEvent && nextRegionUnlocked;
      },
      "action": (action, { "caughtNumber": count, region, nextRegion }) => {
        if (nextRegion) {
          setRoute({ "page": "character", message: `Oh tu as capturé ${count} Pokemon à ${region}, j'ai entendu qu'il y en avait encore plus à ${nextRegion} !`, action })
        } else {
          setRoute({ "page": "character", message: `Oh tu as capturé ${count} Pokemon à ${region}, félicitations !`, action })
        }
      }
    },
    // {
    //   "condition": () => ({"result": true}),
    //   "action": (action) => setRoute({ "page": "character", "message": "Debug", action })
    // },
  ];

  const updateCaught = (pokemon, {newSettings, newTrainerAllCaught, newTrainerStatsPokedex, newTrainerVariants}) => {
    updateRegionCaught(newSettings, newTrainerAllCaught, newTrainerStatsPokedex, newTrainerVariants);
    home(newTrainerAllCaught, newTrainerStatsPokedex, newTrainerVariants, newSettings.region);
    if (pokemon.id) {
      const triggerEvents = events.map(event => {
        const conditionResult = event.condition(pokemon, {newSettings, newTrainerAllCaught, newTrainerStatsPokedex, newTrainerVariants});
        return {
          ...event,
          conditionResult,
          "result": conditionResult && conditionResult.result,
        };
      }).filter(event => event.result);

      if (triggerEvents.length) {
        triggerEvents.filter(({ reward }) => reward).forEach(({ reward, conditionResult }) => {
          reward(conditionResult);
        });

        const actionsChain = [];
        triggerEvents.reverse().forEach(({ action, conditionResult }, index) => {
          const nextAction = () => action(actionsChain[index - 1] || (() => home(newTrainerAllCaught, newTrainerStatsPokedex, newTrainerVariants, newSettings.region)), conditionResult)
          actionsChain.push(nextAction);
        });
        const firstAction = actionsChain[actionsChain.length - 1];

        setRoute({ "page": "pokemonDetails", pokemon, "action": firstAction });
      } else {
        setRoute({ "page": "pokemonDetails", pokemon, "action": () => home(newTrainerAllCaught, newTrainerStatsPokedex, newTrainerVariants, newSettings.region) });
      }
    }
  };

  const launchPokeball = (pokemon, rate, retry = 0) => {
    let successStatus = "loose";
    let chance = 3;

    if (pokemon.mod === "ultimates") {
      successStatus = "win";
    } else {
      const score = Math.floor(Math.random() * 100) + 1;
      const segment = Math.floor(rate / maxCaughtTries);
      for (let i = 1; i <= maxCaughtTries; i++) {
        if (score <= segment * i) {
          successStatus = "win";
          chance = i;
          break;
        }
      }
    }

    if (successStatus === "loose") {
      const { escapeRate } = getConfig();
      const escape = Math.floor(Math.random() * 100) + 1;
      successStatus = escape < escapeRate ? "escaped" : successStatus
    }

    let savePokemon = null;
    let action = (pokemonAction, save) => updateCaught(pokemonAction, save);
    if (successStatus === "win") {
      savePokemon = pokemon;
    } else if (successStatus === "escaped") {
      // Set escaped, revoke uuid
      savePokemon = {
        "escaped": pokemon.id,
        "img": pokemon.img,
        "variants": pokemon.variants
      };
    } else {
      savePokemon = {
        "retry": pokemon.id,
        "img": pokemon.img,
        "variants": pokemon.variants
      };
      action = () => launchPokeball(pokemon, rate, retry + 1);
    }
    const save = saveRegionCaught(settings.region, pokemon.uuid, savePokemon);
    setRoute({ "page": "pokeball", pokemon, savePokemon, save, successStatus, chance, action, retry });
  };

  const onScan = (scanId, region) => {
    const scanPokemon = getPokedex(region).find(({ id }) => id === scanId);
    changeRegion(region);
    launchPokeball({
      ...scanPokemon,
      "uuid": scanId
    }, 100);
  };

  const loadTrainer = (newTrainer) => {
    setTrainer(newTrainer);

    const save = getSave(newTrainer);
    const loadTrainerCaught = save.caught || {};
    const loadTrainerSettings = save.settings || {};
    const loadTrainerVariants = save.variants || [];

    let loadTrainerPokedex = save.pokedex || {};
    if (Object.keys(loadTrainerPokedex).length === 0) {
      const convertTrainerPokedex = {};
      Object.values(loadTrainerCaught).forEach((region) => Object.values(region).forEach(({id, escaped, retry}) => {
        const useId = id || escaped || retry;
        if (convertTrainerPokedex[useId]) {
          convertTrainerPokedex[useId].count += id ? 1 : 0;
          convertTrainerPokedex[useId].status = convertTrainerPokedex[useId].count === 0 ? "view" : "caught";
        } else {
          convertTrainerPokedex[useId] = {
            "count": id ? 1 : 0,
            "status": id ? "caught" : "view"
          }
        }
        loadTrainerPokedex = convertTrainerPokedex;
      }));
    }

    setTrainerAllCaught(loadTrainerCaught);
    setTrainerStatsPokedex(loadTrainerPokedex);
    setTrainerVariants(loadTrainerVariants);
    setSettings(loadTrainerSettings);

    const region = loadTrainerSettings.region || getTrainerRegions(loadTrainerPokedex)[0];
    setSettings({
      ...loadTrainerSettings,
      region
    });

    home(loadTrainerCaught, loadTrainerPokedex, loadTrainerVariants, region);
  };

  const withContainer = (component) => (
    <Container className={classes.cardGrid} maxWidth="md">
      {component}
    </Container>
  );

  const render = () => {
    switch (route.page) {
      case "pokemonDetails": {
        const variants = route.pokemon.variants.filter(({img}) => trainerVariants.includes(img));
        return withContainer(<PokemonDetails pokemon={route.pokemon} region={settings.region} variants={variants} action={route.action}></PokemonDetails>);
      }
      case "character": {
        return withContainer(<Character region={settings.region} character={route.character} message={route.message} options={route.options} action={route.action}></Character>)
      }
      case "pokeball": {
        return (<Pokeball key={route.retry} chance={route.chance} successStatus={route.successStatus} pokemon={route.pokemon} savePokemon={route.savePokemon} save={route.save} action={route.action} />);
      }
      case "evolve": {
        const save = saveRegionCaught(settings.region, route.evolvePokemon.uuid, route.evolvePokemon);
        return (<Evolve pokemon={route.pokemon} evolvePokemon={route.evolvePokemon} updateCaught={pokemon => updateCaught(pokemon, save)} onClose={() => home(trainerAllCaught, trainerStatsPokedex, trainerVariants, settings.region)} />);
      }
      case "pokedex": {
        const {pagination} = pokedexPagination;
        const showPokemonDetails = (pokemon) => setRoute({ "page": "pokemonDetails", pokemon, "action": () => setRoute(routes.pokedex) });
        const config = { key: "id", displayMode: "pokedex" };
        return withContainer(<PokemonList displayedPokemons={pagination} action={showPokemonDetails} config={config}></PokemonList>);
      }
      case "maps": {
        const action = (region) => {
          changeRegion(region);
          home(trainerAllCaught, trainerStatsPokedex, trainerVariants, region)
        };
        return withContainer(<Map regions={regions} action={action}></Map>);
      }
      case "rewards": {
        const badges = getBadgesForRegion(pokedex, trainerStatsPokedex, settings.region);
        const config = { key: "id", displayMode: "pokedex" };
        return withContainer(<PokemonList displayedPokemons={badges} config={config}></PokemonList>);
      }
      case "encounters": {

        if (window.location.search) {
          const [, params] = window.location.search.split("=");
          const [notificationRegion, notificationUuid] = params.split("/");
          changeRegion(notificationRegion);
          const encounters = getEncounters(trainerAllCaught, trainerStatsPokedex, trainerVariants, notificationRegion);
          const pokemon = encounters.find(({uuid}) => uuid === notificationUuid);
          if (pokemon) {
            launchPokeball(pokemon, caughtRate);
            window.history.replaceState({}, '', '/');
          }
        }

        const config = { key: "uuid", displayMode: "adventure" };
        return withContainer(<PokemonList displayedPokemons={displayedPokemons} action={(pokemon) => launchPokeball(pokemon, caughtRate)} config={config}></PokemonList>);
      }
      case "pokeradar": {
        const uncaught = getNextUncaughtEncounters(pokedex, trainerStatsPokedex, radarMaxDisplay, trainerVariants, regions, settings.region);
        const config = { key: "date", displayMode: "pokeradar" };
        return withContainer(<PokemonList displayedPokemons={uncaught} config={config}></PokemonList>);
      }
      case "pokamera": {
        return withContainer(<Pokamera onScan={onScan}></Pokamera>);
      }
      case "rarity": {
        const rarities = getPokedexRarity(pokedex);
        const config = { key: "id", displayMode: "rarity" };
        return withContainer(<PokemonList displayedPokemons={rarities} config={config}></PokemonList>);
      }
      case "default": {
        const lastSaveTrainer = getLastSaveProfile();
        if (lastSaveTrainer) {
          loadTrainer(lastSaveTrainer);
          return null;
        }

        return withContainer(<ProfilesList trainers={trainers} action={loadTrainer}></ProfilesList>);
      }
      default: {
        return withContainer(<ProfilesList trainers={trainers} action={loadTrainer}></ProfilesList>);
      }
    }
  }

  const renderFooter = () => {
    if (route.page === routes.encounters.page) {
      const action = (region) => {
        changeRegion(region);
        home(trainerAllCaught, trainerStatsPokedex, trainerVariants, region);
      };
      const indexOfRegion = regions.indexOf(settings.region);
      const prevRegion = regions[indexOfRegion - 1];
      const prev = {
        "action": prevRegion && (() => action(prevRegion)),
        "text": "<"
      }
      const nextRegion = regions[indexOfRegion + 1];
      const next = {
        "action": nextRegion && (() => action(nextRegion)),
        "text": ">"
      }
      return (<Footer prev={prev} next={next} text={settings.region} />);
    }

    if (route.page === routes.pokedex.page) {
      const {index, pagination} = pokedexPagination;
      const maxPokemonPerPokedexPages = Math.floor((window.innerHeight - 64 - 64) / 82);
      const maxPages = Math.ceil(trainerPokedex.length / maxPokemonPerPokedexPages);

      if (index === 0 && pagination.length === 0) {
        const newPagination = trainerPokedex.filter((pokemon, idx) => idx >= maxPokemonPerPokedexPages * index && idx < maxPokemonPerPokedexPages * (index + 1));
        setPokedexPagination({
          index,
          "pagination": newPagination
        });
      } else {
        const prevPagination = trainerPokedex.filter((pokemon, idx) => idx >= maxPokemonPerPokedexPages * (index - 1) && idx < maxPokemonPerPokedexPages * (index));
        const prev = {
          "action": (index > 0) && (() => setPokedexPagination({
            "index": index - 1,
            "pagination": prevPagination
          })),
          "text": "<"
        }
        const nextPagination = trainerPokedex.filter((pokemon, idx) => idx >= maxPokemonPerPokedexPages * (index + 1) && idx < maxPokemonPerPokedexPages * (index + 2));
        const next = {
          "action": (index < maxPages - 1) && (() => setPokedexPagination({
            "index": index + 1,
            "pagination": nextPagination
          })),
          "text": ">"
        }
        const text = `${index + 1}/${maxPages}`;
        return (<Footer prev={prev} next={next} text={text} />);
      }
    }

    return null;
  };

  return (
    <React.Fragment>
      <div className={classes.wrapper}>
        {renderMenu()}
        <main>
          {render()}
        </main>
      </div>
      {renderFooter()}
    </React.Fragment>
  );
}

export default App;
