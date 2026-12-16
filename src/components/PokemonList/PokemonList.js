import Grid from '@mui/material/Grid';
import Pokemon from "../Pokemon";

const PokemonList = ({displayedPokemons, action, config, trainerVariants}) => (
    <Grid container spacing={1} rowSpacing={0} sx={{ mt: "8px", justifyContent: "center" }}>
    {displayedPokemons.map((pokemon) => (
      <Pokemon key={pokemon[config.key]} pokemon={pokemon} trainerVariants={trainerVariants} action={() => action && action(pokemon)} config={config}></Pokemon>
    ))}
  </Grid>
);

export default PokemonList;
