import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Grid from '@material-ui/core/Grid';
import Button from '@material-ui/core/Button';
import Card from '@material-ui/core/Card';
import CardMedia from '@material-ui/core/CardMedia';
import CardContent from '@material-ui/core/CardContent';
import Typography from '@material-ui/core/Typography';
import {getColor} from "../../core";

const useStyles = makeStyles(() => ({
    grid: {
        marginTop: 5,
        padding: "0!important",
    },
    button: {
        width: '100%',
    },
    card: props => {
        const color1 = getColor(props.type1);
        const color2 = getColor(props.type2);
        return {
            display: 'flex',
            flexDirection: 'column',
            width: "100%",
            color: "#FFFFFF",
            height: "90vh",
            background: `linear-gradient(45deg, ${color2} 50%, ${color1} 50%)`,
        }
    },
    cardMedia: {
        backgroundSize: "contain",
        backgroundPosition: "top",
        height: "60vh",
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
        padding: "16px 0px 0px 0px",
    },
    cardHeader: {
        display: "inline",
        position: "absolute",
        top: "0px",
        left: "0px",
    },
    typographyBody: {
        margin: "35px"
    }
}));

const PokemonDetails = ({pokemon, action}) => {
  const classes = useStyles(pokemon);

  return (
    <Grid className={classes.grid} container spacing={4}>
        <Grid item className={classes.grid} xs={12} sm={12} md={12}>
            <Button className={classes.button} onClick={action}>
                <Card className={classes.card}>
                    <CardMedia
                        className={classes.cardMedia}
                        image={`img/pokemon/${pokemon.id.toString().padStart(3, '0')}.png`}
                        title=""
                        alt=""
                    />
                    <CardContent className={classes.cardContent}>
                        <Typography variant="h4" component="h2">
                            {pokemon.name}
                        </Typography>
                        <Typography variant="body1" component="h3" className={classes.typographyBody}>
                            {pokemon.displayText}
                        </Typography>
                    </CardContent>
                </Card>
            </Button>
        </Grid>
    </Grid>
  );
}


export default PokemonDetails;