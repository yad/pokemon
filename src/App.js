import React, { useEffect } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Container from '@material-ui/core/Container';

import Menu from "./components/Menu";
import PokemonList from "./components/PokemonList";
import Pokeball from "./components/Pokeball";

import {getConfig, getPokedex, getTrainerPokedex, generateEncounters} from "./core";

const useStyles = makeStyles(() => ({
  cardGrid: {
    display: 'flex',
    paddingTop: 0
  },
}));

const App = () => {
  const classes = useStyles();

  const {currentPokemonGeneration, maxCatchTries, catchRate} = getConfig();
  const pokedex = getPokedex(currentPokemonGeneration);
  const getEncounters = (allCatch) => generateEncounters(pokedex, allCatch);


  const [showPokeball, setShowPokeball] = React.useState(null);
  const [chance, setChance] = React.useState(0);
  const [successStatus, setSuccessStatus] = React.useState("loose");

  const [trainerCatch, setTrainerCatch] = React.useState({});
  const [displayedPokemons, setDisplayedPokemons] = React.useState(getEncounters(trainerCatch));

  const {region, catchNumber, maxCatch} = getTrainerPokedex(pokedex, trainerCatch);

  useEffect(() => {
    const interval = setInterval(() => {
      const newDisplayedPokemons = generateEncounters(pokedex, trainerCatch);
      if (JSON.stringify(displayedPokemons) !== JSON.stringify(newDisplayedPokemons)) {
        setDisplayedPokemons(newDisplayedPokemons);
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
    setDisplayedPokemons(getEncounters(trainerCatch));
    setShowPokeball(null);
  };

  const renderPokeball = () => {
    if (showPokeball) {
      return <Pokeball chance={chance} successStatus={successStatus} pokemon={showPokeball} updateCatch={updateCatch} setShowPokeball={setShowPokeball} />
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
    setShowPokeball(pokemon);
  };

  return (
    <React.Fragment>
      <div
          style={{
            backgroundImage: "url('img/placeholder.jpg')",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            backgroundAttachment: "fixed",
            backgroundSize: "100% auto"
          }}>
      <Menu region={region} catchNumber={catchNumber} maxCatch={maxCatch} />
      <main>
        <Container className={classes.cardGrid} maxWidth="md">
          <PokemonList displayedPokemons={displayedPokemons} launchPokeball={launchPokeball}></PokemonList>
        </Container>
      </main>
      {renderPokeball(showPokeball)}
      </div>
    </React.Fragment>
  );
}

export default App;
