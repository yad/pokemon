import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Grid from '@material-ui/core/Grid';
import Pokemon from "../Pokemon";

const useStyles = makeStyles(() => ({
    grid: {
        marginTop: 5
    },
}));

const PokemonList = ({displayedPokemons, action, config, trainerVariants}) => {
  const classes = useStyles();

  return (
    <Grid className={classes.grid} container spacing={4}>
      {displayedPokemons.map((pokemon) => (
        <Pokemon key={pokemon[config.key]} pokemon={pokemon} trainerVariants={trainerVariants} action={() => action && action(pokemon)} config={config}></Pokemon>
      ))}
    </Grid>
  );
}

export default PokemonList;
