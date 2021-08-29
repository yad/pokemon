import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Grid from '@material-ui/core/Grid';
import Pkmn from "../Pkmn";

const useStyles = makeStyles(() => ({
    grid: {
        marginTop: 5
    },
}));

const PkmnList = ({displayedPokemons, launchPokeball}) => {
  const classes = useStyles();

  return (
    <Grid className={classes.grid} container spacing={4}>
        {displayedPokemons.map((pkmn) => (
        <Pkmn key={pkmn.uuid} pkmn={pkmn} launchPokeball={() => launchPokeball(pkmn)}></Pkmn>
        ))}
    </Grid>
  );
}

export default PkmnList;
