import { useState } from 'react';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import TextField from '@mui/material/TextField';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Avatar from '@mui/material/Avatar';
import Snackbar from '@mui/material/Snackbar';
import { TEAM_SIZE, getPokemonByKey, encodeTeam } from '../../core';

const Team = ({ trainer, pokemons, team, onChange }) => {
  const [picking, setPicking] = useState(false);
  const [filter, setFilter] = useState("");
  const [copied, setCopied] = useState(false);

  const members = team.map(getPokemonByKey).filter(Boolean);
  const available = pokemons.filter(({ key, name }) => !team.includes(key) && name.toLowerCase().includes(filter.toLowerCase()));

  const pick = ({ key }) => {
    onChange([...team, key]);
    setPicking(false);
    setFilter("");
  };

  const share = () => {
    const url = `${window.location.origin}/battle?c=${encodeURIComponent(encodeTeam(trainer, team))}`;
    if (navigator.share && (/Mobi|Android/i).test(navigator.userAgent)) {
      navigator.share({ title: "Défi Pokémon", url }).catch(() => null);
    } else {
      navigator.clipboard.writeText(url).then(() => setCopied(true));
    }
  };

  return (
    <>
      <Typography variant="h5" sx={{ my: 2 }}>Mon équipe ({members.length}/{TEAM_SIZE})</Typography>
      <Grid container spacing={2}>
        {Array.from({ length: TEAM_SIZE }, (_, index) => {
          const pokemon = members[index];
          return (
            <Grid key={index} size={{ xs: 6, sm: 4 }}>
              <Card>
                <CardActionArea onClick={() => (pokemon ? onChange(team.filter((key) => key !== pokemon.key)) : setPicking(true))}>
                  {pokemon && <CardMedia component="img" image={`/${pokemon.img}`} alt={pokemon.name} sx={{ height: 120, objectFit: "contain", p: 1 }} />}
                  <CardContent sx={{ textAlign: "center", ...(pokemon ? {} : { py: 6 }) }}>
                    <Typography>{pokemon ? pokemon.name : "+ Ajouter"}</Typography>
                    {pokemon && <Typography variant="caption" color="text.secondary">Toucher pour retirer</Typography>}
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          );
        })}
      </Grid>
      <Button fullWidth variant="contained" sx={{ mt: 2 }} disabled={members.length !== TEAM_SIZE} onClick={share}>
        Envoyer un lien d'affrontement
      </Button>

      <Dialog open={picking} onClose={() => setPicking(false)} fullWidth maxWidth="sm">
        <DialogTitle>Choisir un Pokémon capturé</DialogTitle>
        <DialogContent>
          <TextField fullWidth autoFocus size="small" placeholder="Rechercher" value={filter} onChange={(e) => setFilter(e.target.value)} sx={{ mb: 1 }} />
          <List>
            {available.map((pokemon) => (
              <ListItemButton key={pokemon.img} onClick={() => pick(pokemon)}>
                <ListItemAvatar><Avatar variant="square" src={`/${pokemon.img}`} /></ListItemAvatar>
                <ListItemText primary={pokemon.name} secondary={`#${pokemon.id}`} />
              </ListItemButton>
            ))}
            {available.length === 0 && <Typography color="text.secondary">Aucun Pokémon disponible.</Typography>}
          </List>
        </DialogContent>
      </Dialog>

      <Snackbar open={copied} autoHideDuration={2500} onClose={() => setCopied(false)} message="Lien copié !" />
    </>
  );
};

export default Team;
