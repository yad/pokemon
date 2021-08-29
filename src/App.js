import React from 'react';
import Grid from '@material-ui/core/Grid';
import { makeStyles } from '@material-ui/core/styles';
import Container from '@material-ui/core/Container';

import Menu from "./components/Menu";
import Pkmn from "./components/Pkmn";
import Pokeball from "./components/Pokeball";

import getPokedex from "./core";

const useStyles = makeStyles((theme) => ({
  cardGrid: {
    display: 'flex',
    paddingTop: 0
  },
  grid: {
    marginTop: 5
  }
}));

const pokemons = getPokedex();

function App() {
  const classes = useStyles();

  const [showPokeball, setShowPokeball] = React.useState(false);
  const [chance, setChance] = React.useState(0);
  const [successStatus, setSuccessStatus] = React.useState("loose");

  const renderPokeball = () => {
    if (showPokeball) {
      setTimeout(() => setShowPokeball(false), (1.25 * chance * 1000) + 1000);
      return <Pokeball chance={chance} successStatus={successStatus} />
    }
  };

  const launchPokeball = () => {
    const maxTries = 3;
    const difficulty = 2;

    let score = 0;
    for (let i = 1; i <= maxTries; i++) {
      score += (1 / (Math.pow(difficulty, i)))
    }
    score *= 100;

    const success = Math.floor(Math.random() * 100) <= score ? "win" : "loose";

    const tries = Math.floor(Math.random() * maxTries) + 1;
    setChance(tries);
    setSuccessStatus(success);
    setShowPokeball(true);
  };

  return (
    <React.Fragment>
      <Menu/>
      <main>
        <Container className={classes.cardGrid} maxWidth="md">
          <Grid className={classes.grid} container spacing={4}>
            {pokemons.filter(pkmn => pkmn.id < 10).map((pkmn) => (
              <Pkmn key={pkmn.id} pkmn={pkmn} launchPokeball={launchPokeball}></Pkmn>
            ))}
          </Grid>
        </Container>
      </main>
      {renderPokeball(showPokeball)}
    </React.Fragment>
  );
}

export default App;
