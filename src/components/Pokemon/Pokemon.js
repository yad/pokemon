import React from 'react';
import Grid from '@material-ui/core/Grid';
import Avatar from '@material-ui/core/Avatar';
import Button from '@material-ui/core/Button';
import Card from '@material-ui/core/Card';
import CardContent from '@material-ui/core/CardContent';
import CardHeader from '@material-ui/core/CardHeader';
import CardMedia from '@material-ui/core/CardMedia';
import Typography from '@material-ui/core/Typography';
import { makeStyles } from '@material-ui/core/styles';
import { red } from '@material-ui/core/colors';

import {getColor} from "../../core";

const useStyles = makeStyles(() => ({
  grid: {
    padding: "0!important",
  },
  button: {
    width: '100%'
  },
  card: (props) => {
    const color1 = getColor(props.type1);
    const color2 = getColor(props.type2);
    return {
      display: 'flex',
      flexDirection: 'row',
      height: props.size === "xs" ? "70px" : "140px",
      width: "inherit",
      background: `linear-gradient(0deg, ${color2} 50%, ${color1} 50%)`,
      color: "#FFFFFF"
    }
  },
  "cardMedia-md": {
    backgroundSize: "contain",
    width: 151,
    minWidth: 151,
    animation: `$bounce 2s infinite linear`,
  },
  "cardMedia-xs": {
    backgroundSize: "contain",
    width: 64,
    minWidth: 64,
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
  avatar: {
    backgroundColor: red[500],
  },
}));

const Pokemon = ({pokemon, action, config}) => {
  const classes = useStyles({
    ...pokemon,
    ...config
  });

  const renderHeaderCatch = (isCatch) => {
    if (isCatch) {
      return (
        <CardHeader
          className={classes.cardHeader}
          avatar={
            <Avatar aria-label="recipe" src={"img/pokeball.svg"} className={classes.avatar}>
              R
            </Avatar>
          }
        />
      )
    }
  }

  const renderName = ({id, name}, displayId) => {
    if (displayId) {
      return (
        <Typography gutterBottom variant="h5" component="h2">
          #{id} {name}
        </Typography>
      );
    }

    return (
      <Typography gutterBottom variant="h5" component="h2">
        {name}
      </Typography>
    );
  };

  return (
    <Grid item className={classes.grid} xs={12} sm={12} md={12}>
      <Button className={classes.button} onClick={() => action()}>
        <Card className={classes.card}>
          {renderHeaderCatch(pokemon.isCatch)}
          <CardMedia
            className={classes[`cardMedia-${config.size}`]}
            image={`img/${pokemon.id.toString().padStart(3, '0')}.png`}
            title=""
            alt=""
          />
          <CardContent className={classes.cardContent}>
            {renderName(pokemon, config.displayId)}
          </CardContent>
        </Card>
      </Button>
    </Grid>
  );
}

export default Pokemon;
