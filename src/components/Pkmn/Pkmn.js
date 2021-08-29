import React from 'react';
import Grid from '@material-ui/core/Grid';
import Button from '@material-ui/core/Button';
import Card from '@material-ui/core/Card';
import CardContent from '@material-ui/core/CardContent';
import CardMedia from '@material-ui/core/CardMedia';
import Typography from '@material-ui/core/Typography';
import { makeStyles } from '@material-ui/core/styles';

const colors = {
	normal: '#A8A77A',
	fire: '#EE8130',
	water: '#6390F0',
	electric: '#F7D02C',
	grass: '#7AC74C',
	ice: '#96D9D6',
	fighting: '#C22E28',
	poison: '#A33EA1',
	ground: '#E2BF65',
	flying: '#A98FF3',
	psychic: '#F95587',
	bug: '#A6B91A',
	rock: '#B6A136',
	ghost: '#735797',
	dragon: '#6F35FC',
	dark: '#705746',
	steel: '#B7B7CE',
	fairy: '#D685AD',
};

const getColor = type => colors[(type)] || '#777';

const useStyles = makeStyles((theme) => ({
  grid: {
    padding: "0!important",
  },
  button: {
    width: '100%'
  },
  card: props => {
    const color1 = getColor(props.type1);
    const color2 = getColor(props.type2);
    return {
      display: 'flex',
      flexDirection: 'row',
      height: "140px",
      width: "inherit",
      background: `linear-gradient(0deg, ${color2} 50%, ${color1} 50%)`,
      color: "#FFFFFF"
    }
  },
  cardMedia: {
    backgroundSize: "contain",
    width: 151,
    minWidth: 151,
    animation: `$bounce 2s infinite linear`,
  },
  "@keyframes bounce": {
    "0%":   { transform: "translateY(0)" },
    "25%":  { transform: "translateY(-5px)" },
    "50%":  { transform: "translateY(-0px)" },
    "75%":  { transform: "translateY(5px)" },
    "100%": { transform: "translateY(0)" },
  },
  cardContent: {
    flexGrow: 1,
  },
}));

function Pkmn({pkmn, launchPokeball}) {
  const classes = useStyles(pkmn);

  return (
    <Grid item className={classes.grid} xs={12} sm={12} md={12}>
      <Button className={classes.button} onClick={() => launchPokeball()}>
        <Card className={classes.card}>
          <CardMedia
            className={classes.cardMedia}
            image={`img/${pkmn.id.toString().padStart(3, '0')}.png`}
            title=""
            alt=""
          />
          <CardContent className={classes.cardContent}>
            <Typography gutterBottom variant="h5" component="h2">
              {pkmn.name}
            </Typography>
          </CardContent>
        </Card>
      </Button>
    </Grid>
  );
}

export default Pkmn;
