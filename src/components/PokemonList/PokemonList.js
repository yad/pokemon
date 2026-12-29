import { useMemo, useState } from 'react';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Pokemon from '../Pokemon';
import { filterPokemons, getPokedexFilterOptions } from '../../core/PokedexFilters';
import { getTypeLabel } from '../../core/Types';
import pokedexIndex from '../../core/pokedex/index.json';

const DEFAULT_FILTERS = {
  search: '',
  type: 'all',
  status: 'all',
};

const STATUS_OPTIONS = [
  { value: 'all', label: 'Tous' },
  { value: 'caught', label: 'Capturés' },
  { value: 'view', label: 'Vus' },
  { value: 'unk', label: 'Inconnus' },
];

const FilterSelect = ({ label, value, onChange, children, sx }) => (
  <TextField
    select
    size="small"
    label={label}
    value={value}
    onChange={event => onChange(event.target.value)}
    sx={{ minWidth: { xs: '100%', sm: 150 }, flex: 1, ...sx }}
  >
    {children}
  </TextField>
);

const PokemonList = ({
  displayedPokemons,
  action,
  config,
  trainerVariants = [],
  trainerStatsPokedex = {},
  filterable = false,
}) => {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const options = useMemo(() => {
    if (filterable) {
      return getPokedexFilterOptions(displayedPokemons, pokedexIndex);
    }
    return { types: [] };
  }, [displayedPokemons, filterable]);
  const visiblePokemons = useMemo(() => (
    filterable
      ? filterPokemons(displayedPokemons, filters, trainerStatsPokedex)
      : displayedPokemons
  ), [displayedPokemons, filterable, filters, trainerStatsPokedex]);

  const updateFilter = (key, value) => setFilters(current => ({ ...current, [key]: value }));
  const resetFilters = () => setFilters(DEFAULT_FILTERS);

  return (
    <>
      {filterable && (
        <Box sx={{ px: 2, pt: 2 }}>
          <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
            <TextField
              size="small"
              label="Rechercher un Pokémon"
              placeholder="Nom, numéro ou variante"
              value={filters.search}
              onChange={event => updateFilter('search', event.target.value)}
              sx={{ minWidth: { xs: '100%', sm: 220 }, flex: 2 }}
            />
            <FilterSelect label="Type" value={filters.type} onChange={value => updateFilter('type', value)}>
              <MenuItem value="all">Tous les types</MenuItem>
              {options.types.map(type => <MenuItem key={type} value={type}>{getTypeLabel(type)}</MenuItem>)}
            </FilterSelect>
            <ToggleButtonGroup
              exclusive
              size="small"
              color="primary"
              aria-label="Statut"
              value={filters.status}
              onChange={(event, value) => value && updateFilter('status', value)}
              sx={{ width: { xs: '100%', sm: 'auto' }, '& .MuiToggleButton-root': { flex: 1, px: 1.5 } }}
            >
              {STATUS_OPTIONS.map(({ value, label }) => <ToggleButton key={value} value={value}>{label}</ToggleButton>)}
            </ToggleButtonGroup>
            <Button onClick={resetFilters} sx={{ minHeight: 40 }}>Réinitialiser</Button>
          </Stack>
          <Typography variant="body2" color="text.secondary" sx={{ py: 1 }}>
            {visiblePokemons.length} / {displayedPokemons.length} Pokémon affichés
          </Typography>
        </Box>
      )}
      <Grid container spacing={1} rowSpacing={0} sx={{ mt: filterable ? 0 : '8px', justifyContent: 'center' }}>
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
      {filterable && visiblePokemons.length === 0 && (
        <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
          Aucun Pokémon ne correspond à ces filtres.
        </Typography>
      )}
    </>
  );
};

export default PokemonList;
