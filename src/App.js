import React from 'react';
import Grid from '@material-ui/core/Grid';
import { makeStyles } from '@material-ui/core/styles';
import Container from '@material-ui/core/Container';

import Menu from "./components/Menu";
import Pkmn from "./components/Pkmn";
import Pokeball from "./components/Pokeball";

import {getEncounters, getColor} from "./core";

const useStyles = makeStyles(() => ({
  cardGrid: {
    display: 'flex',
    paddingTop: 0
  },
  grid: {
    marginTop: 5
  }
}));

const App = () => {
  const classes = useStyles();

  const [showPokeball, setShowPokeball] = React.useState(null);
  const [chance, setChance] = React.useState(0);
  const [successStatus, setSuccessStatus] = React.useState("loose");
  const [allCatch, setAllCatch] = React.useState({});

  const pokemons = getEncounters(allCatch);

  const renderPokeball = () => {
    if (showPokeball) {
      setTimeout(() => {
        setShowPokeball(null);
        if (successStatus === "win") {
          setAllCatch({...allCatch, [showPokeball.id]: true});
        }
      }, (1.25 * chance * 1000) + 1000);
      return <Pokeball chance={chance} successStatus={successStatus} color1={getColor(showPokeball.type1)} color2={getColor(showPokeball.type2)} />
    }
  };

  const launchPokeball = (pkmn) => {
    const maxTries = 3;
    const catchRate = 80;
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
  };

  return (
    <React.Fragment>
      <Menu/>
      <main>
        <Container className={classes.cardGrid} maxWidth="md">
          <Grid className={classes.grid} container spacing={4}>
            {pokemons.filter(pkmn => pkmn.id < 10).map((pkmn) => (
              <Pkmn key={pkmn.id} pkmn={pkmn} launchPokeball={() => launchPokeball(pkmn)}></Pkmn>
            ))}
          </Grid>
        </Container>
      </main>
      {renderPokeball(showPokeball)}
    </React.Fragment>
  );
}

export default App;
