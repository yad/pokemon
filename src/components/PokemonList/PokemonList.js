import { useState } from 'react';
import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import Pagination from '@mui/material/Pagination';
import Pokemon from '../Pokemon';

const PAGE_SIZE = 24;

// Page consultée par liste : on la retrouve au retour de la fiche d'un Pokémon.
const savedPages = new Map();

const PokemonList = ({
  displayedPokemons,
  action,
  config,
  trainerVariants = [],
  pageKey,
}) => {
  const [page, setPage] = useState(() => savedPages.get(pageKey) || 1);
  const pageCount = pageKey ? Math.max(1, Math.ceil(displayedPokemons.length / PAGE_SIZE)) : 1;
  const currentPage = Math.min(page, pageCount);
  const visiblePokemons = pageKey
    ? displayedPokemons.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
    : displayedPokemons;

  const changePage = (event, value) => {
    savedPages.set(pageKey, value);
    setPage(value);
    window.scrollTo({ top: 0 });
  };

  const pagination = pageCount > 1 && (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 1 }}>
      <Pagination count={pageCount} page={currentPage} onChange={changePage} color="primary" siblingCount={0} />
    </Box>
  );

  return (
    <>
      {pagination}
      <Grid container spacing={1} rowSpacing={0} sx={{ mt: '8px', justifyContent: 'center' }}>
        {visiblePokemons.map((pokemon) => (
          <Pokemon
            key={`${pokemon.region || ''}|${pokemon[config.key]}`}
            pokemon={pokemon}
            trainerVariants={trainerVariants}
            action={() => action && action(pokemon)}
            config={config}
          />
        ))}
      </Grid>
      {pagination}
    </>
  );
};

export default PokemonList;
