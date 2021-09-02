import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Grid from '@material-ui/core/Grid';
import Button from '@material-ui/core/Button';
import Card from '@material-ui/core/Card';
import CardMedia from '@material-ui/core/CardMedia';
import CardContent from '@material-ui/core/CardContent';
import Typography from '@material-ui/core/Typography';

const useStyles = makeStyles(() => ({
    grid: {
        marginTop: 5,
        padding: "0!important",
    },
    button: {
        width: '100%',
    },
    card: {
        display: 'flex',
        flexDirection: 'column',
        width: "100%",
        color: "#FFFFFF",
        height: "90vh",
    },
    cardMedia: {
        backgroundSize: "auto",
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
    "Galar": "sonya",
}

const Prof = ({region, message}) => {
  const classes = useStyles();
  console.log(region)
  const name = profs[region] || profs.default;

  return (
    <Grid className={classes.grid} container spacing={4}>
        <Grid item className={classes.grid} xs={12} sm={12} md={12}>
            <Button className={classes.button}>
                <Card className={classes.card}>
                    <CardMedia
                        className={classes.cardMedia}
                        image={`img/${name}.png`}
                        title=""
                        alt=""
                    />
                    <CardContent className={classes.cardContent}>
                        <Typography variant="h6" color="textPrimary" component="h3">
                            Prof. {name}
                        </Typography>
                        <Typography variant="body2" color="textSecondary" component="p">
                            {message}
                        </Typography>
                    </CardContent>
                </Card>
            </Button>
        </Grid>
    </Grid>
  );
}


export default Prof;