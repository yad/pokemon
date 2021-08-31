import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Grid from '@material-ui/core/Grid';
import Button from '@material-ui/core/Button';
import Card from '@material-ui/core/Card';
import CardMedia from '@material-ui/core/CardMedia';

const useStyles = makeStyles(() => ({
    grid: {
        marginTop: 5,
        //     padding: "0!important",
    },
    button: {
        width: '100%',
    },
    card: {
        display: 'flex',
        flexDirection: 'row',
        width: "inherit",
        color: "#FFFFFF"
    },
    cardMedia: {
        backgroundSize: "contain",
        minWidth: 800,
        minHeight: 300,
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
        padding: "16px 0px 0px 0px"
    },
    cardHeader: {
        display: "inline",
        position: "absolute",
        top: "0px",
        left: "0px",
    },
}));

const Chen = () => {
  const classes = useStyles();

  return (
    <Grid className={classes.grid} container spacing={4}>
        <Grid item className={classes.grid} xs={12} sm={12} md={12}>
            <Button className={classes.button}>
                <Card className={classes.card}>
                    <CardMedia
                        className={classes.cardMedia}
                        image={`img/oak.png`}
                        title=""
                        alt=""
                    />
                    {/* <CardContent className={classes.cardContent}>
                        <Typography gutterBottom variant="h5" component="h2">
                        {pokemon.name}
                        </Typography>
                    </CardContent> */}
                </Card>
            </Button>
        </Grid>
    </Grid>
  );
}


export default Chen;