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
        textAlign: "center"
    },
    button: {
    },
    card: {
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        // width: "40%",
    },
    cardMedia: {
        backgroundSize: "contain",
        backgroundPosition: "top",
        width: "327px",
        height: "200px",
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

const ProfilesList = ({trainers, action}) => {
  const classes = useStyles();

  return (
    <Grid className={classes.grid} container spacing={4}>
      {trainers.map((trainer) => (
        <Grid item key={trainer.name} className={classes.grid} xs={12} sm={6}>
            <Button className={classes.button} onClick={() => action(trainer.name)}>
                <Card className={classes.card}>
                    <CardMedia
                        className={classes.cardMedia}
                        image={`img/characters/${trainer.name}.png`}
                        title=""
                        alt=""
                    />
                    <CardContent className={classes.cardContent}>
                        <Typography gutterBottom variant="h5" component="h2">
                            {trainer.name}
                        </Typography>
                        <Typography gutterBottom variant="subtitle1" component="h3">
                            {trainer.progress}
                        </Typography>
                    </CardContent>
                </Card>
            </Button>
        </Grid>
      ))}
    </Grid>
  );
}


export default ProfilesList;