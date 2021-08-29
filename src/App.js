import React, { useEffect } from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Container from '@material-ui/core/Container';

import Menu from "./components/Menu";
import PkmnList from "./components/PkmnList";
import Pokeball from "./components/Pokeball";

import {getEncounters, getColor} from "./core";

const useStyles = makeStyles(() => ({
  cardGrid: {
    display: 'flex',
    paddingTop: 0
  },
}));

const App = () => {
  const classes = useStyles();

  const [showPokeball, setShowPokeball] = React.useState(null);
  const [chance, setChance] = React.useState(0);
  const [successStatus, setSuccessStatus] = React.useState("loose");

  const [allCatch, setAllCatch] = React.useState({});
  const [displayedPokemons, setDisplayedPokemons] = React.useState(getEncounters(allCatch));

  useEffect(() => {
    const interval = setInterval(() => {
      const newDisplayedPokemons = getEncounters(allCatch);
      if (JSON.stringify(displayedPokemons) !== JSON.stringify(newDisplayedPokemons)) {
        setDisplayedPokemons(newDisplayedPokemons);
      }
    }, 500);

    // returned function will be called on component unmount
    return () => {
      clearInterval(interval);
    }
  });

  const renderPokeball = () => {
    if (showPokeball) {
      setTimeout(() => {
        setShowPokeball(null);
      }, (1.25 * chance * 1000) + 1000);
      return <Pokeball chance={chance} successStatus={successStatus} color1={getColor(showPokeball.type1)} color2={getColor(showPokeball.type2)} />
    }
  };

  const launchPokeball = (pkmn) => {
    const maxTries = 1;
    const catchRate = 100;
    const score = Math.floor(Math.random() * 100) + 1;
    const segment = Math.floor(catchRate / maxTries);

    let success = "loose";
    let tries = 3;
    for (let i = 1; i <= maxTries; i++) {
      if (score <= segment * i) {
        success = "win";
        tries = i;
        break;
      }
    }

    setChance(tries);
    setSuccessStatus(success);
    setShowPokeball(pkmn);

    // const newAllCatch = {
    //   ...allCatch,
    //   [pkmn.uuid]: (success === "win") ? {"id": success.id} : {}
    // };
    allCatch[pkmn.uuid] = (success === "win") ? {"id": success.id} : {}
    setAllCatch(allCatch);
    setDisplayedPokemons(getEncounters(allCatch));
  };

  return (
    <React.Fragment>
      <Menu/>
      <main>
        <Container className={classes.cardGrid} maxWidth="md">
          <PkmnList displayedPokemons={displayedPokemons} launchPokeball={launchPokeball}></PkmnList>
        </Container>
      </main>
      {renderPokeball(showPokeball)}
    </React.Fragment>
  );
}

export default App;
