import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Container from '@material-ui/core/Container';
import Menu from "./components/Menu";
import PokemonList from "./components/PokemonList";
import Caught from "./components/Caught";
import Pokeball from "./components/Pokeball";
import Evolve from "./components/Evolve";
import Character from "./components/Character";
import PokemonDetails from './components/PokemonDetails';
import Map from './components/Map';
import ProfilesList from './components/ProfilesList';
import Pokamera from "./components/Pokamera";
import Footer from "./components/Footer";

import {
  getConfig,
  getProfiles,
  getLastSaveProfile,
  getPokedex,
  getTrainerPokedex,
  getTrainerVariants,
  getTrainerRegions,
  getLevelFromXp,
  getNextUncaughtEncounters,
  getBadgesForRegion
} from "./core";

import {
  getRoutes,
  home,
  getMenu,
  saveRegionCaught,
  updateCaught,
  changeRegion,
  launchPokeball,
  onScan,
  loadTrainer
} from "./App.fn";

import { getFooter } from "./App.Footer";
import { getSaveHandler } from './App.SaveHandler';
import { registerRefresh } from "./App.Refresh";

const useStyles = makeStyles(() => ({
  wrapper: ({ routes, route }) => ({
    backgroundImage: "url('img/placeholder.jpg')",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    backgroundAttachment: "fixed",
    backgroundSize: "cover",
    height: "100%",
    minHeight: "100vh",
    paddingBottom: [routes.encounters.page, routes.pokedex.page, routes.pokedexPlus.page, routes.rarity.page].includes(route.page) ? "86px" : "0px"
  }),
  cardGrid: {
    display: 'flex',
    paddingTop: 0
  },
}));

const App = () => {
  const { radarMaxDisplay } = getConfig();

  const trainers = getProfiles();

  const [trainer, setTrainer] = React.useState("");
  const [trainerAllCaught, setTrainerAllCaught] = React.useState({});
  const [trainerStatsPokedex, setTrainerStatsPokedex] = React.useState({});
  const [trainerVariants, setTrainerVariants] = React.useState([]);
  const [settings, setSettings] = React.useState({
    "region": ""
  });
  const [route, setRoute] = React.useState("");
  const [displayedPokemons, setDisplayedPokemons] = React.useState([]);
  const [lastUUID, setLastUUID] = React.useState("-1");

  const paginationDefaults = {
    "index": 0,
    "pagination": []
  };
  const [listPagination, setListPagination] = React.useState(paginationDefaults);
  const resetListPagination = () => setListPagination(paginationDefaults);

  const { setters, states } = (() => {
    const pokedex = settings.region ? getPokedex(settings.region) : [];
    const regions = getTrainerRegions(trainerStatsPokedex);
    const { trainerPokedex, caughtNumber, maxCaught, caughtPercent } = getTrainerPokedex(pokedex, trainerStatsPokedex);

    const trainerRegionXp = (settings.levels && settings.levels[settings.region]) || 0;
    const {level, levelXp, previousXp} = getLevelFromXp(trainerRegionXp);

    const { variantsNumber, maxVariants, variantsPercent } = getTrainerVariants(trainerPokedex, trainerVariants, regions, level);

    return {

      "setters": {
        setTrainer,
        setTrainerAllCaught,
        setTrainerStatsPokedex,
        setTrainerVariants,
        setSettings,
        setRoute,
        setDisplayedPokemons,
        setLastUUID,
        setListPagination,
        resetListPagination
      },

      "states": {
        trainer,
        trainerAllCaught,
        trainerStatsPokedex,
        trainerVariants,
        settings,
        route,
        displayedPokemons,
        lastUUID,
        listPagination,

        pokedex,
        regions,

        trainerPokedex,
        trainerRegionXp,
        level,
        levelXp,
        previousXp,

        caughtNumber,
        maxCaught,
        caughtPercent,

        variantsNumber,
        maxVariants,
        variantsPercent
      }
    };

  })();

  const { openFileSelector } = getSaveHandler(states);
  const routes = getRoutes(setters, states, openFileSelector);
  const classes = useStyles({ routes, route });

  registerRefresh(setters, states, routes);

  const withContainer = (component) => (
    <Container className={classes.cardGrid} maxWidth="md">
      {component}
    </Container>
  );

  const renderMenu = () => {
    if (trainer) {
      const menu = getMenu(routes, setters, states);
      return (<Menu trainer={trainer} region={settings.region} {...states} menu={menu} />);
    }
  };

  const render = () => {
    switch (route.page) {
      case "pokemonDetails": {
        const variants = route.pokemon.variants.filter(({ img }) => trainerVariants.includes(img));
        return withContainer(<PokemonDetails pokemon={route.pokemon} region={settings.region} variants={variants} action={route.action}></PokemonDetails>);
      }
      case "character": {
        return withContainer(<Character region={settings.region} character={route.character} message={route.message} options={route.options} action={route.action}></Character>)
      }
      case "caught": {
        const config = getConfig();
        let usePokeballs = config.pokeballs;
        let useSettings = settings;

        if (route.pokemon.mod === "ultimates") {
          usePokeballs = {"golden-ball": config["golden-ball"]};
          useSettings = {"golden-ball": "∞"}
        }
        return (<Caught pokemon={route.pokemon} pokeballs={usePokeballs} settings={useSettings} action={route.action} />);
      }
      case "pokeball": {
        return (<Pokeball chance={route.chance} successStatus={route.successStatus} pokeball={route.pokeball} pokemon={route.pokemon} savePokemon={route.savePokemon} save={route.save} action={route.action} />);
      }
      case "evolve": {
        const save = saveRegionCaught(route.evolvePokemon.uuid, route.evolvePokemon, states);
        const trainerRegionXp = (settings.levels && settings.levels[settings.region]) || 0;
        const {level} = getLevelFromXp(trainerRegionXp);
        return (<Evolve
          pokemon={route.pokemon}
          evolvePokemon={route.evolvePokemon}
          updateCaught={pokemon => updateCaught(pokemon, setters, save, states, routes)}
          onClose={() => home(setters, routes, [trainerAllCaught, trainerStatsPokedex, trainerVariants, settings.region, states.variantsPercent, level])}
        />);
      }
      case "pokedex": {
        const { pagination } = listPagination;
        const showPokemonDetails = (pokemon) => setRoute({ "page": "pokemonDetails", pokemon, "action": () => setRoute(routes.pokedex) });
        const config = { key: "img", displayMode: "pokedex" };
        return withContainer(<PokemonList displayedPokemons={pagination} trainerVariants={trainerVariants} action={showPokemonDetails} config={config}></PokemonList>);
      }
      case "pokedexPlus": {
        const { pagination } = listPagination;
        const showPokemonDetails = (pokemon) => setRoute({ "page": "pokemonDetails", pokemon, "action": () => setRoute(routes.pokedexPlus) });
        const config = { key: "img", displayMode: "pokedex" };
        return withContainer(<PokemonList displayedPokemons={pagination} trainerVariants={trainerVariants} action={showPokemonDetails} config={config}></PokemonList>);
      }
      case "backpack": {
        const { pokeballs } = getConfig();

        const items = Object.entries(pokeballs).
          map(([pokeball, {name}]) => ({
            "id": `x ${settings[pokeball]}`,
            "icon": `/img/${pokeball}.svg`,
            name,
            "status": "caught"
          }));
        const config = { key: "name", displayMode: "pokedex" };
        return withContainer(<PokemonList displayedPokemons={items} trainerVariants={trainerVariants} config={config}></PokemonList>);
      }
      case "maps": {
        const action = (region) => {
          changeRegion(trainer, setSettings, settings, region);
          const trainerRegionXp = (settings.levels && settings.levels[region]) || 0;
          const {level} = getLevelFromXp(trainerRegionXp);
          home(setters, routes, [trainerAllCaught, trainerStatsPokedex, trainerVariants, region, states.variantsPercent, level]);
        };
        return withContainer(<Map regions={states.regions} action={action}></Map>);
      }
      case "rewards": {
        const badges = getBadgesForRegion(states.pokedex, trainerStatsPokedex, settings.region);
        const config = { key: "id", displayMode: "pokedex" };
        return withContainer(<PokemonList displayedPokemons={badges} trainerVariants={trainerVariants} config={config}></PokemonList>);
      }
      case "encounters": {
        const config = { key: "uuid", displayMode: "adventure" };
        const action = (pokemon, pokeball) => launchPokeball(pokemon, pokeball, setters, states, routes);
        const enterCombat = (pokemon) => setRoute({ "page": "caught", pokemon, action });
        return withContainer(<PokemonList displayedPokemons={displayedPokemons} trainerVariants={trainerVariants} action={(pokemon) => enterCombat(pokemon, action)} config={config}></PokemonList>);
      }
      case "pokeradar": {
        const trainerRegionXp = (settings.levels && settings.levels[settings.region]) || 0;
        const {level} = getLevelFromXp(trainerRegionXp);
        const uncaught = getNextUncaughtEncounters(states.pokedex, trainerStatsPokedex, radarMaxDisplay, trainerVariants, states.regions, settings.region, states.variantsPercent, level);
        const config = { key: "date", displayMode: "pokeradar" };
        return withContainer(<PokemonList displayedPokemons={uncaught} trainerVariants={trainerVariants} config={config}></PokemonList>);
      }
      case "pokamera": {
        const scanner = (scanId, region, props) => onScan(setters, states, scanId, region, props, routes);
        return withContainer(<Pokamera onScan={scanner}></Pokamera>);
      }
      case "rarity": {
        const { pagination } = listPagination;
        const config = { key: "id", displayMode: "rarity" };
        return withContainer(<PokemonList displayedPokemons={pagination} trainerVariants={trainerVariants} config={config}></PokemonList>);
      }
      case "profiles": {
        const loadProfile = (profileName) => loadTrainer(profileName, setters, routes);
        return withContainer(<ProfilesList trainers={trainers} action={loadProfile}></ProfilesList>);
      }
      default: {
        const lastSaveTrainer = getLastSaveProfile();
        const loadProfile = (profileName) => loadTrainer(profileName, setters, routes);

        if (lastSaveTrainer) {
          loadProfile(lastSaveTrainer);
          return null;
        }

        return withContainer(<ProfilesList trainers={trainers} action={loadProfile}></ProfilesList>);
      }
    }
  }

  const renderFooter = () => {
    const footer = getFooter(setters, states, routes);
    return footer && (<Footer first={footer.first} prev={footer.prev} text={footer.text} next={footer.next} last={footer.last}></Footer>);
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
