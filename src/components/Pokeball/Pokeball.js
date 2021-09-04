import React, {useEffect} from 'react';
import { makeStyles } from '@material-ui/core/styles';

import {getConfig, getColor} from "../../core";

const useStyles = makeStyles(() => {
  const buildPokeballClass = (chance, successStatus) => {
    const animationSuccess = `, $${successStatus} 1s linear ${chance * 1.25}s`;
    return {
      position: "relative",
      width: "400px",
      height: "400px",
      background: "#fff",
      border: "20px solid #000",
      borderRadius: "100%",
      overflow: "hidden",
      boxShadow: "inset -10px 10px 0 10px #ccc",
      animation: `$fall .25s ease-in-out, $shake 1.25s cubic-bezier(.36,.07,.19,.97) ${chance}${animationSuccess}`,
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
          top: "calc(50% - 20px)",
          width: "100%",
          height: "40px",
          background: "#000",
      }
    }
  };

  const chances = [1, 2, 3].reduce((acc, chance) => {
    ["win", "loose"].forEach(successStatus => {
      acc[`pokeball-${chance}-${successStatus}`] = buildPokeballClass(chance, successStatus)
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
    ...chances,
    button: {
      position: "absolute",
      top: "calc(50% - 60px)",
      left: "calc(50% - 60px)",
      width: "120px",
      height: "120px",
      background: "#7f8c8d",
      border: "20px solid #fff",
      borderRadius: "100%",
      zIndex: "10",
      boxShadow: "0 0 0 10px black",
      animation: "$blink .5s alternate 7",
    },
    "@keyframes blink": {
      from: { background: "#eee" },
      to: { background: "#e74c3c" },
    },
    "@keyframes shake": {
      "0%": { transform: "translate(0, 0) rotate(0)" },
      "20%": { transform: "translate(-10px, 0) rotate(-20deg)" },
      "30%": { transform: "translate(10px, 0) rotate(20deg)" },
      "50%": { transform: "translate(-10px, 0) rotate(-10deg)" },
      "60%": { transform: "translate(10px, 0) rotate(10deg)" },
      "100%": { transform: "translate(0, 0) rotate(0)" },
    },
    "@keyframes fall": {
      "0%": { top: "-200px" },
      "60%": { top: 0 },
      "80%": { top: "-20px" },
      "100%": { top: 0 },
    },
    "@keyframes loose": {
      "0%": { top: 0 },
      "100%": { top: "1000px" },
    },
    "@keyframes win": {
      "0%": { transform: "rotate(0deg)" },
      "50%": { transform: "rotate(360deg)" },
      "51%": { transform: "rotate(0deg)" },
      "100%": { transform: "rotate(360deg)" },
    },
  }
});

const Pokeball = ({chance, successStatus, pokemon, updateCatch, onClose}) => {

  const color1 = getColor(pokemon.type1);
  const color2 = getColor(pokemon.type2);
  const classes = useStyles({chance, successStatus, color1, color2});

  const {escapeRate} = getConfig();

  useEffect(() => {
    const timeout = setTimeout(() => {

      if (successStatus === "win") {
        updateCatch(pokemon.uuid, pokemon);
      } else {
        const escape = Math.floor(Math.random() * 100) + 1;
        if (escape < escapeRate) {
          // Set escaped, revoke uuid
          updateCatch(pokemon.uuid, {"escaped": pokemon.id});
        } else {
          updateCatch(pokemon.uuid, {"retry": pokemon.id});
          onClose();
        }
      }

    }, (1.25 * chance * 1000) + 1000);

    // returned function will be called on component unmount
    return () => {
      clearTimeout(timeout);
    }
  });

  return (
    <div className={classes.wrapper}>
      <div className={classes.center}>
          <div className={classes[`pokeball-${chance}-${successStatus}`]}>
              <div className={classes.button}></div>
          </div>
      </div>
    </div>
  );
}

export default Pokeball;
