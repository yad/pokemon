import { useEffect, useRef } from 'react';
import { makeStyles } from '@mui/styles';

import {getColor, getImageUrl} from "../../core";

const useStyles = makeStyles(() => ({
  wrapper: ({color2, color1}) => ({
    position: "fixed",
    top: "0px",
    background: `linear-gradient(45deg, ${color2} 50%, ${color1} 50%)`,
    height: "100%",
    width: "100%",
  }),
  "pokemon": {
    position: "absolute",
    top: "50%",
    left: "50%",
    height: "60vh",
    padding: "16px",
    animation: `$combat 2.5s linear, $hide 2.5s linear`,
    backgroundSize: "contain",
    backgroundPosition: "top",
  },
  "evolvePokemon": {
    position: "absolute",
    top: "50%",
    left: "50%",
    height: "60vh",
    padding: "16px",
    animation: `$combat 2.5s linear, $show 2.5s linear`,
    backgroundSize: "contain",
    backgroundPosition: "top",
  },
  "@keyframes combat": {
    "0%":   { transform: "translate(-50%,-50%)" },
    "25%":  { transform: "translate(-40%,-60%)" },
    "50%":  { transform: "translate(-50%,-60%)" },
    "75%":  { transform: "translate(-60%,-60%)" },
    "100%": { transform: "translate(-50%,-50%)" },
  },
  "@keyframes show": {
    "0%": { opacity: 0, "height": "0vh" },
    "100%": { opacity: 1, "height": "60vh" }
  },
  "@keyframes hide": {
    "0%": { opacity: 1, "height": "60vh" },
    "100%": { opacity: 0, "height": "0vh" }
  },
  "@keyframes pokemon-win": {
    "0%": { transform: "translate(-50%,-50%)", "top": "50%", "left": "50%", "height": "125px", "width": "125px" },
    "100%": { transform: "translate(-50%,-50%)", "top": "50%", "left": "50%", "height": "125px", "width": "125px" },
  },
}));

const Evolve = ({pokemon, evolvePokemon, updateCaught}) => {
  const color1 = getColor(pokemon.type1);
  const color2 = getColor(pokemon.type2);
  const classes = useStyles({color1, color2});

  const latestUpdateCaught = useRef(updateCaught);

  useEffect(() => {
    latestUpdateCaught.current = updateCaught;
  });

  useEffect(() => {
    const timeout = setTimeout(() => {
      latestUpdateCaught.current(evolvePokemon);
    }, 2200);

    return () => clearTimeout(timeout);
  }, [evolvePokemon]);

  return (
    <div className={classes.wrapper}>
      <img className={classes.pokemon} src={getImageUrl(pokemon.img)} alt={pokemon.name}/>
      <img className={classes.evolvePokemon} src={getImageUrl(evolvePokemon.img)} alt={evolvePokemon.name}/>
    </div>
  );
}

export default Evolve;
