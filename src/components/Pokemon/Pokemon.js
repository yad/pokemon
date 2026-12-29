import { Fragment } from 'react';
import Grid from '@mui/material/Grid';
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';

import { makeStyles } from '@mui/styles';

import { getColor, getConfig, getImageUrl, SAFARI_REGION } from "../../core";

const pokemonForms = [0, 1, 2, 3];

const useStyles = makeStyles(() => ({
  "grid": {
    paddingTop: "0!important",
    paddingBottom: "0!important",
  },
  "button": {
    width: '100%',
    color: "inherit",
    padding: "2px 0"
  },
  "cardAdventure": {
    display: 'flex',
    flexDirection: 'row',
    height: "140px",
    width: "inherit",
    color: "#FFFFFF"
  },
  "cardPokedex": {
    display: 'flex',
    flexDirection: 'row',
    height: "66px",
    width: "inherit",
    alignItems: "center",
    color: "#FFFFFF"
  },
  "cardMediaPokedex": {
    alignSelf: "stretch",
    backgroundSize: "contain",
    width: 56,
    minWidth: 56,
    margin: "5px",
    animation: `$bounce 2s infinite linear`,
  },
  "cardMediaAdventure": {
    alignSelf: "stretch",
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
    animation: "$bounce 2s infinite linear, $shadowUltimates 0.3s infinite linear"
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
    "0%": { filter: "drop-shadow(0 0 15px white)" },
    "50%": { filter: "drop-shadow(0 0 0px white)" },
    "100%": { filter: "drop-shadow(0 0 15px white)" },
  },
  "cardContent": {
    flexGrow: 1,
    padding: "16px 0px 0px 0px"
  },
  "cardContentMultiline": {
    flexGrow: 1,
    minWidth: 0,
    textAlign: "left",
    padding: "0px 8px 0px 0px!important"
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
  const classes = useStyles();

  const color1 = getColor(pokemon.type1);
  const color2 = getColor(pokemon.type2);
  const adventureBg = `linear-gradient(0deg, ${color2} 50%, ${color1} 50%)`;
  const pokedexBg = pokemon.status === "unk" ? "grey" : adventureBg;
  const textColor = "#FFFFFF";

  const renderSubLabel = (subLabel, modifier) => {
    if (subLabel) {
      const identifier = Number.parseInt(subLabel.toString(), 10);
      const isInteger = Number.isInteger(identifier);
      let displayId = subLabel;
      if (isInteger) {
        if (modifier) {
          displayId = `#${subLabel} ${modifier}`;
        } else {
          displayId = `#${subLabel}`;
        }
      }
      return (
        <Typography variant="body2" component="h3" color="inherit" sx={{ opacity: 0.85 }}>
          {displayId}
        </Typography>
      );
    }

    return null;
  };

  const renderName = ({ id, modifier, name, date, rarity }) => {
    const { displayMode } = config;

    if (displayMode === "pokedex") {
      return (
        <div>
          <Typography variant="subtitle1" component="h2" noWrap color="inherit" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
            {name}
          </Typography>
          {renderSubLabel(id, modifier)}
        </div>
      );
    }

    if (displayMode === "pokeradar") {
      return (
        <div>
          <Typography gutterBottom variant="h5" component="h2" color="inherit">
            <div>{name} {modifier}</div>
          </Typography>
          <Typography gutterBottom variant="subtitle1" component="h3" color="inherit">
            <div>{date}</div>
          </Typography>
        </div>
      );
    }

    if (displayMode === "rarity") {
      return (
        <div>
          <Typography variant="subtitle1" component="h2" noWrap color="inherit" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
            {name}
          </Typography>
          <Typography variant="body2" component="h3" color="inherit" sx={{ opacity: 0.85 }}>
            {`${(rarity).toFixed(2)}%`}
          </Typography>
        </div>
      );
    }

    return (
      <Typography gutterBottom variant="h5" component="h2" align="left" color="inherit">
        {name}
      </Typography>
    );
  };

  const renderImage = ({ img, icon }, useClass, style) => {
    const src = img || icon;
    if (src) {
      return (<CardMedia
        className={classes[useClass]}
        image={getImageUrl(src)}
        style={{ backgroundSize: 'contain', ...style }}
        title=""
        alt=""
      />);
    }

    return null;
  };

  const renderPokeball = ({ icon, rateType, mod }, useClass, form, isMini, isDisabled) => {
    const {pokeballs} = getConfig();
    const pokeballsTypes = Object.keys(pokeballs);
    let useForm = pokeballsTypes[form];
    if (mod === "ultimates") {
      useForm = "golden-ball";
    } else if (rateType === "legendary" || rateType === "mythical") {
      useForm = pokeballsTypes.pop();
    }
    const src = icon || `img/${useForm}.svg`;
    const cardHeaderClassName = `${useClass}${form}`;
    const avatarClassName = `${useClass}Avatar${isMini ? "Mini" : ""}${isDisabled ? "Disabled" : ""}${form}`;

    return (<CardHeader
      className={classes[cardHeaderClassName]}
      avatar={
        <Avatar aria-label={pokeballs[useForm]?.name || useForm} title={pokeballs[useForm]?.name || useForm} src={getImageUrl(src)} className={classes[avatarClassName]}></Avatar>
      }
    />);
  };

  const renderPokemon = () => {
    const { displayMode } = config;
    const { status } = pokemon;

    const backpackItem = () => (
      <Button className={classes.button} color="inherit">
        <Card className={classes.cardPokedex} sx={{ background: "linear-gradient(135deg, #334155, #1e293b)", color: "#FFFFFF" }}>
          {renderImage(pokemon, "cardMediaPokedex")}
          <CardContent className={classes.cardContentMultiline}>
            <Typography variant="subtitle1" component="h2" noWrap color="inherit" sx={{ fontWeight: 700 }}>
              {pokemon.name}
            </Typography>
          </CardContent>
          <Typography variant="h5" component="span" sx={{ alignSelf: "center", pr: 2, fontWeight: 800 }}>
            {pokemon.id}
          </Typography>
        </Card>
      </Button>
    );

    // Page Badges : l'entrée a à la fois un portrait (img) et un badge (icon).
    const renderBadge = (locked) => (pokemon.img && pokemon.icon ? (
      <img
        src={getImageUrl(pokemon.icon)}
        alt={locked ? "Badge non obtenu" : pokemon.name}
        width={48}
        height={48}
        style={{ objectFit: "contain", margin: "0 8px", filter: locked ? "grayscale(100%) opacity(0.45)" : "none" }}
      />
    ) : null);

    const pokedexCaught = () => (pokemon.icon && !pokemon.img ? backpackItem() : (
      <Button className={classes.button} color="inherit" onClick={() => action()}>
        <Card className={classes.cardPokedex} sx={{ background: pokedexBg, color: textColor }}>
          {renderImage(pokemon, "cardMediaPokedex")}
          <CardContent className={classes.cardContentMultiline}>
            {renderName(pokemon)}
          </CardContent>
          {renderBadge(false)}
        </Card>
      </Button>
    ));

    const pokedexView = () => (
      <Button className={classes.button} color="inherit">
        <Card className={classes.cardPokedex} sx={{ background: pokedexBg, color: textColor }}>
          {renderImage(pokemon, "cardMediaPokedex")}
          <CardContent className={classes.cardContentMultiline}>
            {renderName(pokemon)}
          </CardContent>
        </Card>
      </Button>
    );

    const pokedexUnk = () => {
      if (pokemon.isBadge) {
        return (
          <div
            className={classes.button}
            aria-label={`${pokemon.name}, badge non obtenu, ${pokemon.typeLabel}, ${pokemon.caughtNumber || 0} sur ${pokemon.maxCaught || 0}`}
          >
            <Card className={classes.cardPokedex} sx={{ background: pokedexBg, color: textColor }}>
              {renderImage(pokemon, "cardMediaPokedex", { filter: "grayscale(100%) opacity(0.45)", animation: "none" })}
              <CardContent className={classes.cardContentMultiline}>
                <Typography variant="subtitle1" component="h2" color="inherit" sx={{ fontWeight: 700 }}>
                  {pokemon.name}
                </Typography>
                <Typography variant="body2" component="h3" color="inherit" sx={{ opacity: 0.85 }}>
                  {pokemon.typeLabel} · {pokemon.caughtNumber || 0}/{pokemon.maxCaught || 0} · {pokemon.caughtPercent || 0} %
                </Typography>
              </CardContent>
              {renderBadge(true)}
            </Card>
          </div>
        );
      }

      return (
        <Button className={classes.button} color="inherit">
          <Card className={classes.cardPokedex} sx={{ background: pokedexBg, color: textColor }}>
            <CardContent className={classes.cardContentMultiline}>
              <Typography variant="subtitle1" component="h2" color="inherit" sx={{ fontWeight: 700, pl: 2 }}>???</Typography>
            </CardContent>
            <Typography variant="h5" component="span" sx={{ pr: 2, fontWeight: 800 }}>{pokemon.id}</Typography>
            {renderBadge(true)}
          </Card>
        </Button>
      );
    };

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
          return (<Fragment key={index}>
            {renderPokeball(forms[0], "cardHeaderAdventure", index, isMini, false)}
          </Fragment>)
        }

        return (<Fragment key={index}>
          {isCurrentProgress && !isDisabled}
          {renderPokeball(forms[0], "cardHeaderAdventure", index, isMini, isDisabled)}
        </Fragment>)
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
        <Button className={classes.button} color="inherit" onClick={() => action()}>
          <Card className={classes.cardAdventure} sx={{ background: adventureBg, color: textColor }}>
            {renderImage(pokemon, cardMediaAdventure)}
            {pokemonForms.map((index) => renderProgress(index))}
            <CardContent className={classes.cardContent}>
              {renderName(pokemon)}
            </CardContent>
            <CardContent style={{position:"absolute", left: "150px", top: "35px"}}>
              {pokemon.modifier}
            </CardContent>
            {pokemon.region !== SAFARI_REGION && (
              <CardContent style={{position:"absolute", right: "0px", top: "35px"}}>
                Niv. {`${pokemon.isOverTrainerLevel ? "??" : pokemon.level}`}
              </CardContent>
            )}
          </Card>
        </Button>
      );
    };

    const pokeradarView = () => (
      <Button className={classes.button} color="inherit">
        <Card className={classes.cardPokedex} sx={{ background: pokedexBg, color: textColor }}>
          {renderImage(pokemon, "cardMediaPokedex")}
          <CardContent className={classes.cardContentMultiline}>
            {renderName(pokemon)}
          </CardContent>
        </Card>
      </Button>
    );

    const rarityView = () => (
      <Button className={classes.button} color="inherit">
        <Card className={classes.cardPokedex} sx={{ background: pokedexBg, color: textColor }}>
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
    <Grid className={classes.grid} size={{ xs: 12, sm: 12, md }}>
      {renderPokemon()()}
    </Grid>
  );
}

export default Pokemon;
