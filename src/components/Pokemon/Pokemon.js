import _ from "lodash";
import React from 'react';
import Grid from '@material-ui/core/Grid';
import Avatar from '@material-ui/core/Avatar';
import Button from '@material-ui/core/Button';
import Card from '@material-ui/core/Card';
import CardContent from '@material-ui/core/CardContent';
import CardHeader from '@material-ui/core/CardHeader';
import CardMedia from '@material-ui/core/CardMedia';
import Typography from '@material-ui/core/Typography';
import CircularProgress from '@material-ui/core/CircularProgress';

import { makeStyles } from '@material-ui/core/styles';

import {getColor} from "../../core";

const useStyles = makeStyles(() => ({
  "grid": {
    padding: "0!important",
  },
  "button": {
    width: '100%'
  },
  "cardAdventure": (props) => {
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
  "circularProgressAdventure1": {
    "position": 'absolute',
    "padding": "31px",
    "color": "#FFFFFF",
    "right": "7px",
    "top": "calc(50% - 70px)",
  },
  "circularProgressAdventure2": {
    "position": 'absolute',
    "padding": "36px",
    "color": "#CC0000",
    "right": "7px",
    "top": "calc(50% - 70px)",
  },
  "circularProgressAdventure3": {
    "position": 'absolute',
    "padding": "41px",
    "color": "#30373E",
    "right": "7px",
    "top": "calc(50% - 70px)",
  },
  "cardPokedex": (props) => {
    const color1 = getColor(props.type1);
    const color2 = getColor(props.type2);
    return {
      display: 'flex',
      flexDirection: 'row',
      height: "70px",
      width: "inherit",
      background: props.status === "unk" ? "grey" : `linear-gradient(0deg, ${color2} 50%, ${color1} 50%)`,
      color: "#FFFFFF"
    }
  },
  "cardMediaAdventure": {
    backgroundSize: "contain",
    width: 151,
    minWidth: 151,
    margin: "0px",
    animation: `$bounce 2s infinite linear`,
  },
  "cardMediaPokedex": {
    backgroundSize: "contain",
    width: 64,
    minWidth: 64,
    margin: "7px",
    animation: `$bounce 2s infinite linear`,
  },
  "@keyframes bounce": {
    "0%":   { transform: "translateY(0)" },
    "25%":  { transform: "translateY(-5px)" },
    "50%":  { transform: "translateY(-0px)" },
    "75%":  { transform: "translateY(5px)" },
    "100%": { transform: "translateY(0)" },
  },
  "cardContent": {
    flexGrow: 1,
    padding: "16px 0px 0px 0px"
  },
  "cardContentMultiline": {
    flexGrow: 1,
    padding: "3px 0px 0px 0px"
  },
  "cardHeaderAdventure": {
    display: "inline",
    position: "absolute",
    top: "35px",
    right: "36px",
  },
  "cardHeaderPokedex": {
    display: "inline",
    position: "absolute",
    top: "0px",
    right: "0px",
  },
  "avatar": {
    marginRight: "-16px",
    borderRadius: "unset",
    width: "unset",
    height: "50px"
  },
}));

const Pokemon = ({pokemon, action, config}) => {
  const classes = useStyles({
    ...pokemon,
    ...config
  });

  const renderId = (id) => {
    if (id) {
      const identifier = Number.parseInt(id.toString(), 10);
      const isInteger = Number.isInteger(identifier);
      const displayId = isInteger ? `#${id}` : id;
      return (
        <Typography gutterBottom variant="subtitle1" component="h3">
          <div>{displayId}</div>
        </Typography>
      );
    }

    return null;
  }

  const renderName = ({id, name, date, rarity}) => {
    const {displayMode} = config;

    if (displayMode === "pokedex") {
      return (
        <div>
          <Typography gutterBottom variant="h5" component="h2">
            <div>{name}</div>
          </Typography>
          {renderId(id)}
        </div>
      );
    }

    if (displayMode === "pokeradar") {
      return (
        <div>
          <Typography gutterBottom variant="h5" component="h2">
            <div>{name}</div>
          </Typography>
          <Typography gutterBottom variant="subtitle1" component="h3">
            <div>{date}</div>
          </Typography>
        </div>
      );
    }

    if (displayMode === "rarity") {
      return (
        <div>
          <Typography gutterBottom variant="h5" component="h2">
            <div>{name}</div>
          </Typography>
          <Typography gutterBottom variant="subtitle1" component="h3">
            <div>{`${(rarity).toFixed(2)}%`}</div>
          </Typography>
        </div>
      );
    }

    return (
      <Typography gutterBottom variant="h5" component="h2" align="left">
        {name}
      </Typography>
    );
  };

  const renderImage = ({img}, useClass) => {
    if (img) {
      return (<CardMedia
        className={classes[useClass]}
        image={img}
        title=""
        alt=""
      />);
    }

    return null;
  };

  const renderCircularProgress = (progressPokemon, index) => {
    if (progressPokemon) {
      const { count, evolveCaughtRate, evolvePokemon } = progressPokemon.evolveInfo;

      if (evolvePokemon) {
        let value = Math.floor(count / evolveCaughtRate * 100);
        if (value > 100) {
          value = 100
        }
        return (<CircularProgress className={classes[`circularProgressAdventure${index}`]} size={140} variant="determinate" color="inherit" value={value} />);
      }
    }

    return null;
  }

  const renderAvatar = ({icon}, useClass) => {
    const src = icon || "img/pokeball.svg";
    return (<CardHeader
      className={classes[useClass]}
      avatar={
        <Avatar aria-label="recipe" src={src} className={classes.avatar}></Avatar>
      }
    />);
  };

  const renderPokemon = () => {
    const {displayMode} = config;
    const {status} = pokemon;

    const pokedexCaught = () => (
      <Button className={classes.button} onClick={() => action()}>
        <Card className={classes.cardPokedex}>
          {renderAvatar(pokemon, "cardHeaderPokedex")}
          {renderImage(pokemon, "cardMediaPokedex")}
          <CardContent className={classes.cardContentMultiline}>
            {renderName(pokemon)}
          </CardContent>
        </Card>
      </Button>
    );

    const pokedexView = () => (
      <Button className={classes.button}>
        <Card className={classes.cardPokedex}>
          {renderImage(pokemon, "cardMediaPokedex")}
          <CardContent className={classes.cardContentMultiline}>
            {renderName(pokemon)}
          </CardContent>
        </Card>
      </Button>
    );

    const pokedexUnk = () => (
      <Button className={classes.button}>
        <Card className={classes.cardPokedex}>
          {/* {renderImage(pokemon, "cardMediaPokedex")} */}
          <CardContent className={classes.cardContentMultiline}>
          </CardContent>
        </Card>
      </Button>
    );

    const adventureCaught = () => (
      <Button className={classes.button} onClick={() => action()}>
        <Card className={classes.cardAdventure}>
          {renderAvatar(pokemon, "cardHeaderAdventure")}
          {renderImage(pokemon, "cardMediaAdventure")}
          {renderCircularProgress(pokemon, pokemon.form)}
          {renderCircularProgress(_.get(pokemon, "evolveInfo.evolvePokemon"), pokemon.form + 1)}
          {renderCircularProgress(_.get(pokemon, "evolveInfo.evolvePokemon.evolveInfo.evolvePokemon"), pokemon.form + 2)}
          <CardContent className={classes.cardContent}>
            {renderName(pokemon)}
          </CardContent>
        </Card>
      </Button>
    );

    const adventureViewUnk = () => (
      <Button className={classes.button} onClick={() => action()}>
        <Card className={classes.cardAdventure}>
          {renderImage(pokemon, "cardMediaAdventure")}
          <CardContent className={classes.cardContent}>
            {renderName(pokemon)}
          </CardContent>
        </Card>
      </Button>
    );

    const pokeradarView = () => (
      <Button className={classes.button}>
        <Card className={classes.cardPokedex}>
          {renderImage(pokemon, "cardMediaPokedex")}
          <CardContent className={classes.cardContentMultiline}>
            {renderName(pokemon)}
          </CardContent>
        </Card>
      </Button>
    );

    const rarityView = () => (
      <Button className={classes.button}>
        <Card className={classes.cardPokedex}>
          {renderImage(pokemon, "cardMediaPokedex")}
          <CardContent className={classes.cardContentMultiline}>
            {renderName(pokemon)}
          </CardContent>
        </Card>
      </Button>
    );

    const render = {
      "pokedex": {
        "caught": pokedexCaught,
        "view": pokedexView,
        "unk": pokedexUnk,
      },
      "adventure": {
        "caught": adventureCaught,
        "view": adventureViewUnk,
        "unk": adventureViewUnk,
      },
      "pokeradar": {
        "view": pokeradarView
      },
      "rarity": {
        "view": rarityView
      }
    }

    return render[displayMode][status];
  };

  const {displayMode} = config;
  const md = displayMode === "adventure" ? 6 : 12;

  return (
    <Grid item className={classes.grid} xs={12} sm={12} md={md}>
      {renderPokemon()()}
    </Grid>
  );
}

export default Pokemon;
