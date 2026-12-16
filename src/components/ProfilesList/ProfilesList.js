import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';

const ProfilesList = ({trainers, action}) => (
    <>
      <header className="profile-list-header">
        <Typography variant="overline" color="primary" sx={{ fontWeight: 800, letterSpacing: '0.14em' }}>
          PokéApp
        </Typography>
        <Typography component="h1" variant="h4">
          Choisir un profil
        </Typography>
        <Typography color="text.secondary">
          Reprends ton aventure et retrouve ta progression.
        </Typography>
      </header>
      <Grid container spacing={{ xs: 2, sm: 2.5 }} sx={{ justifyContent: 'center', pb: 4 }}>
        {trainers.filter((trainer) => trainer.name).map((trainer) => (
          <Grid key={trainer.name} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card sx={{ height: '100%', overflow: 'hidden', transition: 'transform 180ms ease, box-shadow 180ms ease', '&:hover': { transform: 'translateY(-3px)' }, '@media (prefers-reduced-motion: reduce)': { transition: 'none', '&:hover': { transform: 'none' } } }}>
              <CardActionArea
                onClick={() => action(trainer.name)}
                aria-label={`Charger le profil ${trainer.name}`}
                sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}
              >
                <CardMedia
                  component="img"
                  image={`/img/characters/${trainer.name}.png`}
                  alt={`Personnage du profil ${trainer.name}`}
                  sx={{ height: 210, objectFit: 'contain', p: 2, bgcolor: '#f8f9fc' }}
                />
                <CardContent sx={{ width: '100%', textAlign: 'center', py: 2 }}>
                  <Typography component="h2" variant="h6" sx={{ fontWeight: 700, textTransform: 'capitalize' }}>
                    {trainer.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {trainer.progress}
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
    </>
);


export default ProfilesList;