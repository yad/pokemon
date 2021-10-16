import React from 'react';
import { makeStyles, styled } from '@material-ui/core/styles';
import AppBar from '@material-ui/core/AppBar';
import Toolbar from '@material-ui/core/Toolbar';
import Icon from '@material-ui/core/Icon';
import Fab from '@material-ui/core/Fab';

import { getColor } from "../../core";

const StyledFab = styled(Fab)({
  position: 'absolute',
  zIndex: 1,
  top: 4,
  left: 0,
  right: 0,
  margin: '0 auto',
});

const positions = ["-180px", "180px", "-180px", "180px"];
const tops = [4, 4, "180px", "180px"];

const renderButton = (pokeball, amount, action, pokemon, index) => {
  if (action) {
    return (
      <StyledFab key={index} color="inherit" aria-label="next" style={{ display: "block", left: positions[index], top: tops[index], width: 128, height: 128 }} onClick={() => amount > 0 && action(pokemon, pokeball)}>
        <Icon style={{ height: 40, color: "#CC0000" }}>
          <img style={{filter: amount > 0 ? "" : "grayscale(100%)"}} src={`img/${pokeball.type}.svg`} />
          <span style={{position: "relative", textTransform: "inherit", top: "-65px", fontSize: "1.5rem", color: "black"}}>
            {amount > 0 ? `x ${amount}` : ""}
          </span>
        </Icon>
      </StyledFab>
    );
  }

  return null;
};

const useStyles = makeStyles(() => ({
  wrapper: ({ color2, color1 }) => ({
    position: "fixed",
    top: "0px",
    background: `linear-gradient(45deg, ${color2} 50%, ${color1} 50%)`,
    height: "100%",
    width: "100%",
  }),
  center: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%,-50%)",
  },
  pokemon: {
    position: "absolute",
    top: "216px",
    left: "60%",
    height: "250px",
    width: "250px",
    animation: "$combat 3s linear infinite"
  },
  "@keyframes combat": {
    "0%": { transform: "translate(-50%,-50%)", "top": "216px", "left": "60%", "height": "250px", "width": "250px" },
    "25%": { transform: "translate(-40%,-60%)" },
    "50%": { transform: "translate(-50%,-60%)" },
    "75%": { transform: "translate(-60%,-60%)" },
    "100%": { transform: "translate(-50%,-50%)", "top": "216px", "left": "60%", "height": "250px", "width": "250px" },
  },
  grid: {
    display: 'flex',
    flexDirection: "row",
    padding: "0!important",
    textAlign: "center",
    position: "absolute",
    bottom: 0,
  },
  button: {
  },
  card: {
    width: '50px',
    display: 'flex',
    flexDirection: 'row',
    // width: "40%",
  },
  cardMedia: {
    backgroundSize: "cover",
    backgroundPosition: "center",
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

const Caught = ({ pokemon, pokeballs, settings, action }) => {
  const color1 = getColor(pokemon.type1);
  const color2 = getColor(pokemon.type2);
  const classes = useStyles({ color1, color2 });

  return (
    <div className={classes.wrapper}>
      <img className={classes.pokemon} src={pokemon.img} />
      <AppBar position="fixed" color="inherit" style={{ top: 'auto', bottom: 0, backgroundColor: "#CC0000", height: "50%" }}>
        <Toolbar>
          {Object.entries(pokeballs).map(([pokeball, config], index) => (
            renderButton({"type": pokeball, ...config}, settings[pokeball], action, pokemon, index)
          ))}
        </Toolbar>
      </AppBar>
    </div>
  );
}

export default Caught;
