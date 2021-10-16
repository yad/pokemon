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
import LinearProgress from '@material-ui/core/LinearProgress';

import { makeStyles } from '@material-ui/core/styles';

import { getColor } from "../../core";

const pokemonForms = [0, 1, 2, 3];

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
  "cardMediaPokedex": {
    backgroundSize: "contain",
    width: 64,
    minWidth: 64,
    margin: "7px",
    animation: `$bounce 2s infinite linear`,
  },
  "cardMediaAdventure": {
    backgroundSize: "contain",
    width: 151,
    minWidth: 151,
    margin: "7px 7px 7px 0px",
    animation: "$bounce 2s infinite linear"
  },
  "cardMediaAdventureUncaught": {
    backgroundSize: "contain",
    width: 151,
    minWidth: 151,
    margin: "7px 7px 7px 0px",
    animation: "$bounce 2s infinite linear, $shadowUncaught 1s infinite linear"
  },
  "cardMediaAdventureUltimates": {
    backgroundSize: "contain",
    width: 151,
    minWidth: 151,
    margin: "7px 7px 7px 0px",
    animation: "$bounce 2s infinite linear, $shadowUltimates 1s infinite linear"
  },
  "@keyframes bounce": {
    "0%": { transform: "translateY(0)" },
    "25%": { transform: "translateY(-5px)" },
    "50%": { transform: "translateY(-0px)" },
    "75%": { transform: "translateY(5px)" },
    "100%": { transform: "translateY(0)" },
  },
  "@keyframes shadowUncaught": {
    "0%": { filter: "drop-shadow(0 0 10px white)" },
    "50%": { filter: "drop-shadow(0 0 0px white)" },
    "100%": { filter: "drop-shadow(0 0 10px white)" },
  },
  "@keyframes shadowUltimates": {
    "17%": { filter: "drop-shadow(0 0 10px gold)" },
    "34%": { filter: "drop-shadow(0 0 0px gold)" },
    "50%": { filter: "drop-shadow(0 0 10px gold)" },

    "67%": { filter: "drop-shadow(0 0 10px red)" },
    "84%": { filter: "drop-shadow(0 0 0px red)" },
    "100%": { filter: "drop-shadow(0 0 10px red)" },
  },
  "cardContent": {
    flexGrow: 1,
    padding: "16px 0px 0px 0px"
  },
  "cardContentMultiline": {
    flexGrow: 1,
    padding: "3px 0px 0px 0px"
  },
  ...pokemonForms.reduce((acc, index) => {
    acc[`cardHeaderPokedexAvatar${index}`] = {
      marginRight: "-16px",
      borderRadius: "unset",
      width: "unset",
      height: "50px",
    };
    return acc;
  }, {}),
  ...pokemonForms.reduce((acc, index) => {
    acc[`cardHeaderAdventureAvatar${index}`] = {
      marginRight: "-16px",
      borderRadius: "unset",
      width: "unset",
      height: "34px",
    };
    return acc;
  }, {}),
  ...pokemonForms.reduce((acc, index) => {
    acc[`cardHeaderAdventureAvatarMini${index}`] = {
      marginRight: "-16px",
      left: "5px",
      borderRadius: "unset",
      width: "unset",
      height: "24px"
    };
    return acc;
  }, {}),
  ...pokemonForms.reduce((acc, index) => {
    acc[`cardHeaderAdventureAvatarDisabled${index}`] = {
      marginRight: "-16px",
      borderRadius: "unset",
      width: "unset",
      height: "34px",
      filter: "grayscale(100%)",
      opacity: "0.6"
    };
    return acc;
  }, {}),
  ...pokemonForms.reduce((acc, index) => {
    acc[`cardHeaderAdventureAvatarMiniDisabled${index}`] = {
      marginRight: "-16px",
      left: "5px",
      borderRadius: "unset",
      width: "unset",
      height: "24px",
      filter: "grayscale(100%)",
      opacity: "0.6"
    };
    return acc;
  }, {}),
  "cardHeaderAdventure0": {
    display: "inline",
    position: "absolute",
    bottom: "0px",
    left: "140px",
  },
  "circularProgressAdventure0": {
    "position": 'absolute',
    "padding": "50px",
    "color": "#FFFFFF",
    bottom: "-37px",
    left: "103px",
  },
  "cardHeaderAdventure1": {
    display: "inline",
    position: "absolute",
    bottom: "0px",
    left: "210px",
  },
  "circularProgressAdventure1": {
    "position": 'absolute',
    "padding": "50px",
    "color": "#FFFFFF",
    bottom: "-37px",
    left: "173px",
  },
  "cardHeaderAdventure2": {
    display: "inline",
    position: "absolute",
    bottom: "0px",
    left: "280px",
  },
  "circularProgressAdventure2": {
    "position": 'absolute',
    "padding": "50px",
    "color": "#FFFFFF",
    bottom: "-37px",
    left: "243px",
  },
  "cardHeaderAdventure3": {
    display: "inline",
    position: "absolute",
    bottom: "0px",
    left: "350px",
  },
  "circularProgressAdventure3": {
    "position": 'absolute',
    "padding": "50px",
    "color": "#FFFFFF",
    bottom: "-37px",
    left: "313px",
  },
  ...pokemonForms.reduce((acc, index) => {
    acc[`cardHeaderPokedex${index}`] = {
      display: "inline",
      position: "absolute",
      top: "0px",
      right: "0px",
    };
    return acc;
  }, {}),
}));

const Pokemon = ({ pokemon, action, config, trainerVariants }) => {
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
  };

  const renderName = ({ id, name, date, rarity }) => {
    const { displayMode } = config;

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

  const renderImage = ({ img }, useClass) => {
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
  };

  const pokeballs = [
    "img/pokeball.svg",
    "img/superball.svg",
    "img/ultra-ball.svg",
    "img/mega-ball.svg"
  ];

  const renderPokeball = ({ icon, rateType, mod }, useClass, form, isMini, isDisabled) => {
    const useForm = rateType === "legendary" || rateType === "mythical" || mod === "ultimates" ? 3 : form;
    const src = icon || pokeballs[useForm];
    const cardHeaderClassName = `${useClass}${form}`;
    const avatarClassName = `${useClass}Avatar${isMini ? "Mini" : ""}${isDisabled ? "Disabled" : ""}${form}`;

    return (<CardHeader
      className={classes[cardHeaderClassName]}
      avatar={
        <Avatar aria-label="recipe" src={src} className={classes[avatarClassName]}></Avatar>
      }
    />);
  };

  const renderPokemon = () => {
    const { displayMode } = config;
    const { status } = pokemon;

    const pokedexCaught = () => (
      <Button className={classes.button} onClick={() => action()}>
        <Card className={classes.cardPokedex}>
          {renderPokeball(pokemon, "cardHeaderPokedex", pokemon.form - 1)}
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

    const renderProgress = (index) => {
      const { regionChainEvolution } = pokemon.evolveInfo;
      const forms = regionChainEvolution.filter(({ form }) => form === (index + 1));
      const isLastForm = !regionChainEvolution.some(({ form }) => form === (pokemon.form + 1));
      if (forms.length) {
        const hasAllForms = forms.every(({ evolveInfo }) => evolveInfo.count > 0);
        const isCurrentProgress = forms[0].form === pokemon.form;
        const isMini = !isCurrentProgress;
        const isDisabled = !hasAllForms;

        if (isCurrentProgress && isLastForm && pokemon.status === "caught") {
          // If you caught multi evolution form pokemon, force enable
          return (<React.Fragment key={index}>
            {renderPokeball(forms[0], "cardHeaderAdventure", index, isMini, false)}
          </React.Fragment>)
        }

        return (<React.Fragment key={index}>
          {isCurrentProgress && (!isDisabled) && renderCircularProgress(forms[0], index)}
          {renderPokeball(forms[0], "cardHeaderAdventure", index, isMini, isDisabled)}
        </React.Fragment>)
      }

      return null;
    };

    const renderVariantsProgress = () => {
      if (pokemon.availableVariants > 0) {
        const progress = Math.floor(pokemon.caughtVariants / pokemon.availableVariants * 100);
        return (<LinearProgress style={{ width: 'calc(100% - 16px - 151px)', position: "absolute", left: 151, top: -2, margin: 8, color: "white", backgroundColor: "transparent" }} variant="determinate" value={progress} />);
      }

      return null;
    };

    const adventure = () => {
      let cardMediaAdventure = "cardMediaAdventure";
      if (pokemon.status !== "caught" || pokemon.evolveInfo.regionChainEvolution.some((evolution) => evolution.status !== "caught")) {
        cardMediaAdventure = "cardMediaAdventureUncaught";
      } else if (pokemon.img.includes("-") && !trainerVariants.includes(pokemon.img)) {
        if (pokemon.mod === "ultimates") {
          cardMediaAdventure = "cardMediaAdventureUltimates"
        } else {
          cardMediaAdventure = "cardMediaAdventureUncaught";
        }
      }

      return (
        <Button className={classes.button} onClick={() => action()}>
          <Card className={classes.cardAdventure}>
            {renderImage(pokemon, cardMediaAdventure)}
            {pokemonForms.map((index) => renderProgress(index))}
            <CardContent className={classes.cardContent}>
              {renderName(pokemon)}
            </CardContent>
            {renderVariantsProgress()}
          </Card>
        </Button>
      );
    };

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
        "caught": adventure,
        "view": adventure,
        "unk": adventure,
      },
      "pokeradar": {
        "view": pokeradarView
      },
      "rarity": {
        "view": rarityView,
      }
    }

    return render[displayMode][status];
  };

  const { displayMode } = config;
  const md = displayMode === "adventure" ? 6 : 12;

  return (
    <Grid item className={classes.grid} xs={12} sm={12} md={md}>
      {renderPokemon()()}
    </Grid>
  );
}

export default Pokemon;
