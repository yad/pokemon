import { useMemo, useState } from 'react';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import Pokemon from '../Pokemon';
import { filterAndSortPokemons, getPokedexFilterOptions } from '../../core/PokedexFilters';
import { getTypeLabel } from '../../core/Types';
import pokedexIndex from '../../core/pokedex/index.json';

const DEFAULT_FILTERS = {
  search: '',
  type: 'all',
  region: 'all',
  status: 'all',
  variant: 'all',
  sort: 'id',
};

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
  initialFilters = {},
}) => {
  const [filters, setFilters] = useState({ ...DEFAULT_FILTERS, ...initialFilters });
  const options = useMemo(() => {
    if (filterable) {
      return getPokedexFilterOptions(displayedPokemons, pokedexIndex);
    }
    return { regions: [], types: [] };
  }, [displayedPokemons, filterable]);
  const visiblePokemons = useMemo(() => (
    filterable
      ? filterAndSortPokemons(displayedPokemons, filters, trainerStatsPokedex, trainerVariants)
      : displayedPokemons
  ), [displayedPokemons, filterable, filters, trainerStatsPokedex, trainerVariants]);

  const updateFilter = (key, value) => setFilters(current => ({ ...current, [key]: value }));
  const resetFilters = () => setFilters({ ...DEFAULT_FILTERS, ...initialFilters });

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
            <FilterSelect label="Région" value={filters.region} onChange={value => updateFilter('region', value)}>
              <MenuItem value="all">Toutes les régions</MenuItem>
              {options.regions.map(region => <MenuItem key={region} value={region}>{region}</MenuItem>)}
            </FilterSelect>
            <FilterSelect label="Statut" value={filters.status} onChange={value => updateFilter('status', value)}>
              <MenuItem value="all">Tous les statuts</MenuItem>
              <MenuItem value="caught">Capturé</MenuItem>
              <MenuItem value="view">Vu</MenuItem>
              <MenuItem value="unk">Inconnu</MenuItem>
            </FilterSelect>
            <FilterSelect label="Variante" value={filters.variant} onChange={value => updateFilter('variant', value)}>
              <MenuItem value="all">Toutes les formes</MenuItem>
              <MenuItem value="base">Formes de base</MenuItem>
              <MenuItem value="variants">Avec variante</MenuItem>
              <MenuItem value="caught">Variantes capturées</MenuItem>
              <MenuItem value="missing">Variantes à capturer</MenuItem>
            </FilterSelect>
            <FilterSelect label="Trier par" value={filters.sort} onChange={value => updateFilter('sort', value)}>
              <MenuItem value="id">Numéro</MenuItem>
              <MenuItem value="name">Nom</MenuItem>
              <MenuItem value="captures">Captures (décroissant)</MenuItem>
              <MenuItem value="rarity">Rareté de capture (plus rare d’abord)</MenuItem>
            </FilterSelect>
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
