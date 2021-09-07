import React, {useEffect} from 'react';
import { makeStyles } from '@material-ui/core/styles';

import {getColor, getConfig} from "../../core";

const animationPokeball = (chance, successStatus) => [
  "$fall 1.25s ease-in-out 1.25s 1",
  `$shake 1.25s cubic-bezier(.36,.07,.19,.97) 2.5s ${chance}`,
  `$pokeball-${successStatus} 1.5s linear ${2.5 + (chance * 1.25)}s`
].join(", ");

const animationPokemon = (chance, successStatus) => [
  `$combat 2.5s linear`,
  `$enter-pokeball 5s linear 2.5s`,
  `$pokemon-${successStatus} ${successStatus === "loose" ? 1.25 : 10}s linear ${2.5 + (chance * 1.25)}s`,
  successStatus === "loose" ? `$combat 3s linear ${2.5 + (chance * 1.25) + 1.25}s` : null,
].filter(u => u).join(", ");

const getTimeoutDuration = (chance, successStatus) => {
  const {fastCaught} = getConfig();
  if (fastCaught) {
    return 100;
  }

  return 2500 + (chance * 1250) + 1250 + (successStatus === "win" ? 0 : 1250)
};

const useStyles = makeStyles(() => {
  const buildPokeballClasses = (chance, successStatus) => ({
    position: "relative",
    top: "-1000px",
    width: "200px",
    height: "200px",
    background: "#fff",
    border: "10px solid #000",
    borderRadius: "100%",
    overflow: "hidden",
    boxShadow: "inset -10px 10px 0 10px #ccc",
    animation: animationPokeball(chance, successStatus),
    "&::before": {
        content:'""',
        position: "absolute",
        background: "red",
        width: "100%",
        height: "50%",
    },
    "&::after": {
        content:'""',
        position: "absolute",
        top: "calc(50% - 10px)",
        width: "100%",
        height: "20px",
        background: "#000",
    }
  });

  const buildPokemonClasses = (chance, successStatus) => ({
    position: "absolute",
    top: "200px",
    left: "60%",
    height: "250px",
    width: "250px",
    animation: animationPokemon(chance, successStatus),
  });

  const pokeballClasses = [1, 2, 3].reduce((acc, chance) => {
    ["win", "loose", "escaped"].forEach(successStatus => {
      acc[`pokeball-${chance}-${successStatus}`] = buildPokeballClasses(chance, successStatus)
    });
    return acc;
  }, {});

  const pokemonClasses = [1, 2, 3].reduce((acc, chance) => {
    ["win", "loose", "escaped"].forEach(successStatus => {
      acc[`pokemon-${chance}-${successStatus}`] = buildPokemonClasses(chance, successStatus)
    });
    return acc;
  }, {});

  return {
    wrapper: ({color2, color1}) => ({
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
    ...pokeballClasses,
    ...pokemonClasses,
    button: {
      position: "absolute",
      top: "calc(50% - 30px)",
      left: "calc(50% - 30px)",
      width: "60px",
      height: "60px",
      background: "#7f8c8d",
      border: "10px solid #fff",
      borderRadius: "100%",
      zIndex: "10",
      boxShadow: "0 0 0 10px black",
      animation: "$blink .5s alternate 7",
    },
    "@keyframes blink": {
      from: { background: "#eee" },
      to: { background: "#e74c3c" },
    },
    "@keyframes fall": {
      "0%": { top: "-1000px" },
      "60%": { top: 0 },
      "80%": { top: "-20px" },
      "100%": { top: 0 },
    },
    "@keyframes shake": {
      "0%": { top: 0, transform: "translate(0, 0) rotate(0)" },
      "20%": { top: 0, transform: "translate(-10px, 0) rotate(-20deg)" },
      "30%": { top: 0, transform: "translate(10px, 0) rotate(20deg)" },
      "50%": { top: 0, transform: "translate(-10px, 0) rotate(-10deg)" },
      "60%": { top: 0, transform: "translate(10px, 0) rotate(10deg)" },
      "100%": { top: 0, transform: "translate(0, 0) rotate(0)" },
    },
    "@keyframes pokeball-loose": {
      "0%": { top: 0 },
      "100%": { top: "1000px" },
    },
    "@keyframes pokeball-escaped": {
      "0%": { top: 0 },
      "100%": { top: "1000px" },
    },
    "@keyframes pokeball-win": {
      "0%": { top: 0, transform: "rotate(0deg)" },
      "25%": { top: 0, transform: "rotate(360deg)" },
      "26%": { top: 0, transform: "rotate(0deg)" },
      "50%": { top: 0, transform: "rotate(360deg)" },
      "100%": { top: 0, transform: "rotate(360deg)" },
    },
    "@keyframes combat": {
      "0%":   { transform: "translate(-50%,-50%)" },
      "25%":  { transform: "translate(-40%,-60%)" },
      "50%":  { transform: "translate(-50%,-60%)" },
      "75%":  { transform: "translate(-60%,-60%)" },
      "100%": { transform: "translate(-50%,-50%)" },
    },
    "@keyframes enter-pokeball": {
      "0%": { transform: "translate(-50%,-50%)" },
      "10%": { transform: "translate(-50%,-50%)", "top": "50%", "left": "50%", "height": "125px", "width": "125px" },
      "100%": { transform: "translate(-50%,-50%)", "top": "50%", "left": "50%", "height": "125px", "width": "125px" },
    },
    "@keyframes pokemon-loose": {
      "0%": { transform: "translate(-50%,-50%)", "top": "50%", "left": "50%", "height": "125px", "width": "125px" },
      "10%":   { transform: "translate(-50%,-50%)", "top": "200px", "left": "60%", "height": "250px", "width": "250px" },
      "25%":  { transform: "translate(-40%,-60%)", "top": "200px", "left": "60%", "height": "250px", "width": "250px" },
      "50%":  { transform: "translate(-50%,-60%)", "top": "200px", "left": "60%", "height": "250px", "width": "250px" },
      "75%":  { transform: "translate(-60%,-60%)", "top": "200px", "left": "60%", "height": "250px", "width": "250px" },
      "100%": { transform: "translate(-50%,-50%)", "top": "200px", "left": "60%", "height": "250px", "width": "250px" },
    },
    "@keyframes pokemon-escaped": {
      "0%": { transform: "translate(-50%,-50%)", "top": "50%", "left": "50%", "height": "125px", "width": "125px" },
      "10%": { transform: "translate(-50%,-50%)", "top": "50%", "left": "50%", "height": "250px", "width": "250px" },
      "100%": { transform: "translate(-50%,-50%)", "top": "200px", "left": "1000%", "height": "250px", "width": "250px" },
    },
    "@keyframes pokemon-win": {
      "0%": { transform: "translate(-50%,-50%)", "top": "50%", "left": "50%", "height": "125px", "width": "125px" },
      "100%": { transform: "translate(-50%,-50%)", "top": "50%", "left": "50%", "height": "125px", "width": "125px" },
    },
  }
});

const Pokeball = ({chance, successStatus, pokemon, updateCaught, onClose}) => {
  const color1 = getColor(pokemon.type1);
  const color2 = getColor(pokemon.type2);
  const classes = useStyles({chance, successStatus, color1, color2});

  useEffect(() => {
    const timeout = setTimeout(() => {

      if (successStatus === "win") {
        updateCaught(pokemon.uuid, pokemon);
      } else if (successStatus === "escaped") {
        // Set escaped, revoke uuid
        updateCaught(pokemon.uuid, {"escaped": pokemon.id});
      } else {
        updateCaught(pokemon.uuid, {"retry": pokemon.id});
        onClose();
      }

    }, getTimeoutDuration(chance, successStatus));

    // returned function will be called on component unmount
    return () => {
      clearTimeout(timeout);
    }
  });

  return (
    <div className={classes.wrapper}>
      <img className={classes[`pokemon-${chance}-${successStatus}`]} src={pokemon.img}/>
      <div className={classes.center}>
          <div className={classes[`pokeball-${chance}-${successStatus}`]}>
              <div className={classes.button}></div>
          </div>
      </div>
    </div>
  );
}

export default Pokeball;
