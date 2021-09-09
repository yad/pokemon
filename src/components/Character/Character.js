import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Grid from '@material-ui/core/Grid';
import Button from '@material-ui/core/Button';
import Card from '@material-ui/core/Card';
import CardMedia from '@material-ui/core/CardMedia';
import CardContent from '@material-ui/core/CardContent';
import CardActions from '@material-ui/core/CardActions';
import Typography from '@material-ui/core/Typography';

const useStyles = makeStyles(() => ({
    grid: {
        marginTop: 5,
        padding: "0!important",
    },
    button: {
        width: '100%',
    },
    card: ({options}) => ({
        display: 'flex',
        flexDirection: 'column',
        width: "100%",
        color: "#FFFFFF",
        height: options && options.length ? "80vh" : "90vh",
    }),
    cardMedia: {
        backgroundSize: "contain",
        backgroundPosition: "top",
        height: "80vh",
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
    cardActions: {
        justifyContent: "space-around"
    }
}));

const profs = {
    "default": "chen",
    "Kanto": "chen",
    "Johto": "orme",
    "Hoenn": "seko",
    "Sinnoh": "sorbier",
    "Unys": "keteleeria",
    "Kalos": "platane",
    "Alola": "euphorbe",
    "Galar": "magnolia",
}

const Character = ({character, region, message, options, action}) => {
  const classes = useStyles({options});
  let useCharacter = character;
  if (!useCharacter) {
      const prof = profs[region] || profs.default;
    useCharacter = {
        characterCode: prof,
        characterName: `Prof. ${prof}`
    };
  }

  return (
    <Grid className={classes.grid} container spacing={4}>
        <Grid item className={classes.grid} xs={12} sm={12} md={12}>
            <Button className={classes.button} onClick={action}>
                <Card className={classes.card}>
                    <CardMedia
                        className={classes.cardMedia}
                        image={`img/characters/${useCharacter.characterCode}.png`}
                        title=""
                        alt=""
                    />
                    <CardContent className={classes.cardContent}>
                        <Typography variant="h6" color="textPrimary" component="h3">
                            {useCharacter.characterName}
                        </Typography>
                        <Typography variant="body2" color="textSecondary" component="p">
                            {message}
                        </Typography>
                    </CardContent>
                </Card>
            </Button>
            <Card>
                <CardActions className={classes.cardActions}>
                    {options && options.map(({label, action: optionAction}) => (
                        <Button key={label} size="medium" color="primary" onClick={optionAction}>
                            {label}
                        </Button>
                    ))}
                </CardActions>
            </Card>
        </Grid>
    </Grid>
  );
}


export default Character;