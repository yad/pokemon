import { useState } from 'react';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import TextField from '@mui/material/TextField';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { capitalizeFirstLetter } from "../../core";

const ProfilesList = ({trainers, action}) => {
  const [search, setSearch] = useState("");
  const visible = trainers.filter((trainer) => trainer.name && trainer.name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <>
      <header className="profile-list-header">
        <Typography component="h1" variant="h4">
          Choisir un profil
        </Typography>
        <TextField
          size="small"
          type="search"
          label="Rechercher un profil"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          sx={{ mt: 2, mb: 1, width: "100%", maxWidth: 320 }}
        />
      </header>
      <Grid container spacing={{ xs: 2, sm: 2.5 }} sx={{ justifyContent: 'center', pb: 4 }}>
        {visible.map((trainer) => (
          <Grid key={trainer.name} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card sx={{ height: '100%', overflow: 'hidden', transition: 'transform 180ms ease, box-shadow 180ms ease', '&:hover': { transform: 'translateY(-3px)' }, '@media (prefers-reduced-motion: reduce)': { transition: 'none', '&:hover': { transform: 'none' } } }}>
              <CardActionArea
                onClick={() => action(trainer.name)}
                aria-label={`Charger le profil ${capitalizeFirstLetter(trainer.name)}`}
                sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
              >
                <CardMedia
                  component="img"
                  image={`/img/characters/${trainer.name}.webp`}
                  alt={`Personnage du profil ${capitalizeFirstLetter(trainer.name)}`}
                  sx={{ height: 210, objectFit: 'contain', p: 2, bgcolor: '#f8f9fc' }}
                />
                <CardContent sx={{ width: '100%', textAlign: 'center', py: 2 }}>
                  <Typography component="h2" variant="h6" sx={{ fontWeight: 700, textTransform: 'none' }}>
                    {capitalizeFirstLetter(trainer.name)}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {trainer.count} Pokémon capturés · {trainer.progress}
                  </Typography>
                  <LinearProgress variant="determinate" value={parseFloat(trainer.progress) || 0} aria-label="Progression du Pokédex" sx={{ mt: 1, height: 6, borderRadius: 3 }} />
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
        {visible.length === 0 && <Typography sx={{ py: 4 }}>Aucun profil trouvé.</Typography>}
      </Grid>
    </>
  );
};

export default ProfilesList;