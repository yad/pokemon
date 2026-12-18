import { useState } from 'react';
import { keyframes } from '@emotion/react';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Avatar from '@mui/material/Avatar';
import Snackbar from '@mui/material/Snackbar';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { TEAM_SIZE, getPokemonByKey, getColor, encodeTeam } from '../../core';

const bounce = keyframes`
  0% { transform: translateY(0); }
  25% { transform: translateY(-5px); }
  50% { transform: translateY(0); }
  75% { transform: translateY(5px); }
  100% { transform: translateY(0); }
`;

const Team = ({ trainer, pokemons, teams, region, onChange }) => {
  const [picking, setPicking] = useState(false);
  const [filter, setFilter] = useState("");
  const [copied, setCopied] = useState(false);
  const [teamIndex, setTeamIndex] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const storedTeams = teams[region] || [];
  let teamCollections = [];
  if (Array.isArray(storedTeams[0])) {
    teamCollections = storedTeams;
  } else if (storedTeams.length) {
    teamCollections = [storedTeams];
  }
  const activeTeamIndex = Math.min(teamIndex, Math.max(0, teamCollections.length - 1));
  const team = teamCollections[activeTeamIndex] || [];
  const teamPokemon = team.map(getPokemonByKey);
  const regionalPokemon = teamPokemon.filter((pokemon) => pokemon?.region === region);
  const members = Array.from(new Map(regionalPokemon.map((pokemon) => [pokemon.baseKey, pokemon])).values());
  const memberSpecies = new Set(members.map(({ baseKey }) => baseKey));
  const available = pokemons.filter(({ baseKey, name, region: pokemonRegion }) => pokemonRegion === region &&
    !memberSpecies.has(baseKey) &&
    name.toLowerCase().includes(filter.toLowerCase()));

  const updateTeam = (nextTeam) => {
    if (teamCollections.length === 0) {
      onChange([nextTeam]);
      setTeamIndex(0);
      return;
    }
    onChange(teamCollections.map((savedTeam, index) => (
      index === activeTeamIndex ? nextTeam : savedTeam
    )));
  };

  const pick = ({ key }) => {
    updateTeam([...members.map(({ key: memberKey }) => memberKey), key]);
    setPicking(false);
    setFilter("");
  };

  const createTeam = () => {
    onChange([...teamCollections, []]);
    setTeamIndex(teamCollections.length);
  };

  const deleteTeam = () => {
    const remainingTeams = teamCollections.filter((_, index) => index !== activeTeamIndex);
    onChange(remainingTeams);
    setTeamIndex(Math.max(0, activeTeamIndex - 1));
    setConfirmDelete(false);
  };

  const share = () => {
    const url = `${window.location.origin}/battle?c=${encodeURIComponent(encodeTeam(trainer, members.map(({ key }) => key)))}`;
    if (navigator.share && (/Mobi|Android/i).test(navigator.userAgent)) {
      navigator.share({ title: "Défi Pokémon", url }).catch(() => null);
    } else {
      navigator.clipboard.writeText(url).then(() => setCopied(true));
    }
  };

  return (
    <>
      <Typography variant="h5" sx={{ my: 2 }}>Équipes — {region}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        Choisis une équipe ou crée-en une autre pour cette région.
      </Typography>
      {teamCollections.length > 0 && (
        <Tabs
          value={activeTeamIndex}
          onChange={(_, index) => setTeamIndex(index)}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          aria-label={`Équipes de ${region}`}
          sx={{ mb: 1, "& .MuiTab-root": { minWidth: 96, minHeight: 48 } }}
        >
          {teamCollections.map((_, index) => <Tab key={index} label={`Équipe ${index + 1}`} />)}
        </Tabs>
      )}
      {teamCollections.length > 0 ? (
        <>
          <Typography variant="h6" sx={{ mb: 1 }}>{members.length}/{TEAM_SIZE} Pokémon</Typography>
          <Grid container spacing={1}>
            {Array.from({ length: TEAM_SIZE }, (_, index) => {
              const pokemon = members[index];
              const color1 = pokemon && getColor(pokemon.type1);
              const color2 = pokemon && getColor(pokemon.type2 || pokemon.type1);
              return (
                <Grid key={index} size={{ xs: 6, sm: 4 }}>
                  {pokemon ? (
                    <Card sx={{
                      height: "100%",
                      color: "#FFFFFF",
                      background: `linear-gradient(0deg, ${color2} 50%, ${color1} 50%)`
                    }}>
                      <CardMedia
                        component="img"
                        image={`/${pokemon.img}`}
                        alt={pokemon.name}
                        sx={{ height: { xs: 104, sm: 128 }, objectFit: "contain", p: 1, animation: `${bounce} 2s infinite linear` }}
                      />
                      <CardContent sx={{ p: 1, textAlign: "center", "&:last-child": { pb: 1 } }}>
                        <Typography variant="body2" noWrap sx={{ fontWeight: 700, minHeight: 24 }}>
                          {pokemon.name}
                        </Typography>
                        <Button
                          fullWidth
                          color="inherit"
                          onClick={() => updateTeam(members.filter(({ baseKey }) => baseKey !== pokemon.baseKey).map(({ key }) => key))}
                          aria-label={`Retirer ${pokemon.name} de l'équipe`}
                          sx={{ minHeight: 48 }}
                        >
                          Retirer
                        </Button>
                      </CardContent>
                    </Card>
                  ) : (
                    <Button
                      fullWidth
                      variant="outlined"
                      onClick={() => setPicking(true)}
                      aria-label="Ajouter un Pokémon à l'équipe"
                      sx={{ minHeight: { xs: 168, sm: 192 }, height: "100%" }}
                    >
                      + Ajouter
                    </Button>
                  )}
                </Grid>
              );
            })}
          </Grid>
          <Grid container spacing={1} sx={{ mt: 1 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Button fullWidth variant="outlined" onClick={createTeam} sx={{ minHeight: 48 }}>
                Nouvelle équipe
              </Button>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Button fullWidth color="error" onClick={() => setConfirmDelete(true)} sx={{ minHeight: 48 }}>
                Supprimer cette équipe
              </Button>
            </Grid>
          </Grid>
          <Button fullWidth variant="contained" sx={{ mt: 1, minHeight: 48 }} disabled={members.length !== TEAM_SIZE} onClick={share}>
            Envoyer un lien d'affrontement
          </Button>
        </>
      ) : (
        <Button fullWidth variant="outlined" onClick={createTeam} sx={{ minHeight: 64 }}>
          Créer une équipe
        </Button>
      )}

      <Dialog open={picking} onClose={() => setPicking(false)} fullWidth maxWidth="sm">
        <DialogTitle>Choisir un Pokémon capturé</DialogTitle>
        <DialogContent sx={{ maxHeight: "70vh" }}>
          <TextField fullWidth autoFocus size="small" placeholder="Rechercher" value={filter} onChange={(e) => setFilter(e.target.value)} sx={{ mb: 1 }} />
          <List>
            {available.map((pokemon) => (
              <ListItemButton key={pokemon.img} onClick={() => pick(pokemon)} sx={{ minHeight: 64 }}>
                <ListItemAvatar><Avatar variant="square" src={`/${pokemon.img}`} /></ListItemAvatar>
                <ListItemText primary={pokemon.name} secondary={`#${pokemon.id}`} />
              </ListItemButton>
            ))}
            {available.length === 0 && <Typography color="text.secondary" sx={{ p: 2 }}>Aucun Pokémon disponible.</Typography>}
          </List>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmDelete} onClose={() => setConfirmDelete(false)}>
        <DialogTitle>Supprimer cette équipe ?</DialogTitle>
        <DialogContent>
          <DialogContentText>Cette action supprimera définitivement l'équipe sélectionnée.</DialogContentText>
        </DialogContent>
        <DialogActions sx={{ flexWrap: "wrap", p: 2 }}>
          <Button onClick={() => setConfirmDelete(false)} sx={{ minHeight: 48 }}>Annuler</Button>
          <Button color="error" onClick={deleteTeam} sx={{ minHeight: 48 }}>Supprimer</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={copied} autoHideDuration={2500} onClose={() => setCopied(false)} message="Lien copié !" />
    </>
  );
};

export default Team;
