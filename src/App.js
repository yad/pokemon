import React, { useEffect } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Container from '@material-ui/core/Container';

import Menu from "./components/Menu";
import PokemonList from "./components/PokemonList";
import Pokeball from "./components/Pokeball";
import Chen from "./components/Chen";
import PokemonDetails from './components/PokemonDetails';

import {getConfig, getPokedex, getTrainerPokedex, generateEncounters} from "./core";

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
  "noMorePokemons": {"page": "chen", "message": "Hey ! Il n'y a plus de Pokémon, reviens un peu plus tard !"},
}

const App = () => {
  const classes = useStyles();

  const {currentPokemonGeneration, maxCatchTries, catchRate} = getConfig();
  const pokedex = getPokedex(currentPokemonGeneration);
  const getEncounters = (allCatch) => generateEncounters(pokedex, allCatch);

  const [chance, setChance] = React.useState(0);
  const [successStatus, setSuccessStatus] = React.useState("loose");

  const [route, setRoute] = React.useState(routes.default);

  const [trainerCatch, setTrainerCatch] = React.useState({});
  const [displayedPokemons, setDisplayedPokemons] = React.useState(getEncounters(trainerCatch));

  const {region, catchNumber, maxCatch} = getTrainerPokedex(pokedex, trainerCatch);

  const updateDisplayedPokemons = (pokemons) => {
    setDisplayedPokemons(pokemons);
    if (pokemons.length === 0) {
      setRoute(routes.noMorePokemons);
    } else {
      setRoute(routes.default);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (route === routes.default) {
        const newDisplayedPokemons = generateEncounters(pokedex, trainerCatch);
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
    trainerCatch[uuid] = pokemon;
    setTrainerCatch(trainerCatch);
    updateDisplayedPokemons(getEncounters(trainerCatch));
    if (pokemon.id) {
      setRoute({"page": "pokemonDetails", pokemon});
    }
  };

  const launchPokeball = (pokemon) => {
    const score = Math.floor(Math.random() * 100) + 1;
    const segment = Math.floor(catchRate / maxCatchTries);

    let success = "loose";
    let tries = 3;
    for (let i = 1; i <= maxCatchTries; i++) {
      if (score <= segment * i) {
        success = "win";
        tries = i;
        break;
      }
    }

    setChance(tries);
    setSuccessStatus(success);
    setRoute({"page": "pokeball", pokemon});
  };

  const withContainer = (component) => (
    <Container className={classes.cardGrid} maxWidth="md">
      {component}
    </Container>
  );

  const render = () => {
    console.log(route.page)
    switch (route.page) {
      case "pokemonDetails": {
        const closePokemonDetails = () => updateDisplayedPokemons(displayedPokemons);
        return withContainer(<PokemonDetails pokemon={route.pokemon} onClose={closePokemonDetails}></PokemonDetails>);
      }
      case "chen": {
        return withContainer(<Chen message={route.message}></Chen>)
      }
      case "pokeball": {
        const closePokeball = () => updateDisplayedPokemons(displayedPokemons);
        return <Pokeball chance={chance} successStatus={successStatus} pokemon={route.pokemon} updateCatch={updateCatch} onClose={closePokeball} />;
      }
      default: {
        return withContainer(<PokemonList displayedPokemons={displayedPokemons} launchPokeball={launchPokeball}></PokemonList>)
      }
    }
  }

  return (
    <React.Fragment>
      <div className={classes.wrapper}>
        <Menu region={region} catchNumber={catchNumber} maxCatch={maxCatch} />
        <main>
          {render()}
        </main>
      </div>
    </React.Fragment>
  );
}

export default App;
