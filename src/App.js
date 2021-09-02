import React, { useEffect } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Container from '@material-ui/core/Container';

import Menu from "./components/Menu";
import PokemonList from "./components/PokemonList";
import Pokeball from "./components/Pokeball";
import Prof from "./components/Prof";
import PokemonDetails from './components/PokemonDetails';
import Map from './components/Map';

import {getConfig, getPokedex, getTrainerPokedex, generateEncounters, getTrainerRegions} from "./core";

const useStyles = makeStyles(() => ({
  wrapper: {
    backgroundImage: "url('img/placeholder.jpg')",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    backgroundAttachment: "fixed",
    backgroundSize: "cover",
    height: "100%",
    minHeight: "100vh"
  },
  cardGrid: {
    display: 'flex',
    paddingTop: 0
  },
}));

const routes = {
  "default": {"page": "encounters"},
  "pokedex": {"page": "pokedex"},
  "map": {"page": "map"},
  "noMorePokemons": {"page": "prof", "message": "Hey ! Il n'y a plus de Pokémon, reviens un peu plus tard !"},
}

const App = () => {
  const classes = useStyles();

  const {maxCatchTries, catchRate} = getConfig();

  const [trainerCatch, setTrainerCatch] = React.useState({});
  const regions = getTrainerRegions(trainerCatch);
  const [region, setRegion] = React.useState(regions[0]);
  if (!trainerCatch[region]) {
    trainerCatch[region] = {}
  }
  const pokedex = getPokedex(region);
  const [route, setRoute] = React.useState(routes.default);

  const getEncounters = (allCatch) => generateEncounters(pokedex, allCatch);

  const [displayedPokemons, setDisplayedPokemons] = React.useState(getEncounters(trainerCatch[region]));

  const {trainerPokedex, catchNumber, maxCatch} = getTrainerPokedex(pokedex, trainerCatch[region]);

  const updateDisplayedPokemons = (pokemons) => {
    setDisplayedPokemons(pokemons);
    if (pokemons.length === 0) {
      setRoute(routes.noMorePokemons);
    } else {
      setRoute(routes.default);
    }
  };

  const home = () => updateDisplayedPokemons(displayedPokemons);

  useEffect(() => {
    const interval = setInterval(() => {
      if (route === routes.default || route === routes.noMorePokemons) {
        const newDisplayedPokemons = generateEncounters(pokedex, trainerCatch[region]);
        if (JSON.stringify(displayedPokemons) !== JSON.stringify(newDisplayedPokemons)) {
          updateDisplayedPokemons(newDisplayedPokemons);
        }
      }
    }, 500);

    // returned function will be called on component unmount
    return () => {
      clearInterval(interval);
    }
  });

  const updateCatch = (uuid, pokemon) => {
    trainerCatch[region][uuid] = pokemon;
    setTrainerCatch(trainerCatch);
    const update = () => updateDisplayedPokemons(getEncounters(trainerCatch[region]));
    update();
    if (pokemon.id) {
      setRoute({"page": "pokemonDetails", pokemon, "action": update});
    }
  };

  const launchPokeball = (pokemon) => {
    const score = Math.floor(Math.random() * 100) + 1;
    const segment = Math.floor(catchRate / maxCatchTries);

    let successStatus = "loose";
    let chance = 3;
    for (let i = 1; i <= maxCatchTries; i++) {
      if (score <= segment * i) {
        successStatus = "win";
        chance = i;
        break;
      }
    }

    setRoute({"page": "pokeball", pokemon, successStatus, chance});
  };

  const changeRegion = (newRegion) => {
    setRegion(newRegion);
    updateDisplayedPokemons(getEncounters(trainerCatch[newRegion] || {}));
  };

  const withContainer = (component) => (
    <Container className={classes.cardGrid} maxWidth="md">
      {component}
    </Container>
  );

  const render = () => {
    switch (route.page) {
      case "pokemonDetails": {
        return withContainer(<PokemonDetails pokemon={route.pokemon} action={route.action}></PokemonDetails>);
      }
      case "prof": {
        return withContainer(<Prof region={region} message={route.message}></Prof>)
      }
      case "pokeball": {
        return <Pokeball chance={route.chance} successStatus={route.successStatus} pokemon={route.pokemon} updateCatch={updateCatch} onClose={home} />;
      }
      case "pokedex": {
        const config = {key: "id", displayMode: "pokedex"};
        const showPokemonDetails = (pokemon) => setRoute({"page": "pokemonDetails", pokemon, "action": () => setRoute(routes.pokedex)});
        return withContainer(<PokemonList displayedPokemons={trainerPokedex} action={showPokemonDetails} config={config}></PokemonList>)
      }
      case "map": {
        return withContainer(<Map regions={regions} action={changeRegion}></Map>)
      }
      default: {
        const config = {key: "uuid", displayMode: "aventure"};
        return withContainer(<PokemonList displayedPokemons={displayedPokemons} action={launchPokeball} config={config}></PokemonList>)
      }
    }
  }

  const menu = [
    { label: "Aventure", action: () => updateDisplayedPokemons(displayedPokemons) },
    { label: "Pokedex", action: () => setRoute(routes.pokedex) },
    { label: "Carte", action: () => setRoute(routes.map) }
  ];

  return (
    <React.Fragment>
      <div className={classes.wrapper}>
        <Menu region={region} catchNumber={catchNumber} maxCatch={maxCatch} menu={menu} />
        <main>
          {render()}
        </main>
      </div>
    </React.Fragment>
  );
}

export default App;
