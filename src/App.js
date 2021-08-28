import React from 'react';
import Grid from '@material-ui/core/Grid';
import { makeStyles } from '@material-ui/core/styles';
import Container from '@material-ui/core/Container';

import Menu from "./components/Menu";
import Pkmn from "./components/Pkmn";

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

const cards = getPokedex();

function App() {
  const classes = useStyles();

  return (
    <React.Fragment>
      <Menu/>
      <main>
        <Container className={classes.cardGrid} maxWidth="md">
          <Grid className={classes.grid} container spacing={4}>
            {cards.filter(card => card.id < 10).map((card) => (
              <Pkmn key={card.id} card={card}></Pkmn>
            ))}
          </Grid>
        </Container>
      </main>
    </React.Fragment>
  );
}

export default App;
