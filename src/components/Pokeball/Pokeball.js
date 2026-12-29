import { useEffect, useRef } from 'react';
import { makeStyles } from '@mui/styles';
import Button from '@mui/material/Button';

import { getColor, getConfig, getXpFormPokemonLevel, getImageUrl, SAFARI_REGION, canSkipPokeball } from "../../core";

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

const messages = {
  win: (name) => `Gotcha ! ${name} est capturé !`,
  loose: (name) => `Oh non, ${name} s'est libéré !`,
  escaped: (name) => `${name} s'est enfui !`,
};

const getTimeoutDuration = (chance, successStatus, canSkip) => {
  const { fastCaught } = getConfig();
  if (fastCaught && canSkip) {
    return 100;
  }

  return 2500 + (chance * 1250) + 1250 + (successStatus === "escaped" ? 1250 : 0)
};

const useStyles = makeStyles(() => {
  const buildPokeballClasses = (chance, successStatus) => ({
    position: "relative",
    top: "-1000px",
    width: "200px",
    height: "200px",
    overflow: "hidden",
    animation: animationPokeball(chance, successStatus),
  });

  const buildPokemonClasses = (chance, successStatus) => ({
    position: "absolute",
    top: "216px",
    left: "60%",
    height: "250px",
    width: "250px",
    animation: animationPokemon(chance, successStatus),
  });

  const pokeballClasses = [1, 2, 3].reduce((acc, chance) => {
    ["win", "loose", "escaped"].forEach(successStatus => {
      acc[`pokeball-${chance}-${successStatus}`] = buildPokeballClasses(chance, successStatus);
    });
    return acc;
  }, {});

  const pokemonClasses = [1, 2, 3].reduce((acc, chance) => {
    ["win", "loose", "escaped"].forEach(successStatus => {
      acc[`pokemon-${chance}-${successStatus}`] = buildPokemonClasses(chance, successStatus)
    });
    return acc;
  }, {});

  // Keep the shadow on the ground while matching the ball's fall, shake and exit.
  const groundClasses = [1, 2, 3].reduce((acc, chance) => {
    ["win", "loose", "escaped"].forEach(successStatus => {
      acc[`ground-${chance}-${successStatus}`] = {
        animation: [
          "$shadow-fall 1.25s ease-in-out 1.25s both",
          `$shadow-shake 1.25s cubic-bezier(.36,.07,.19,.97) 2.5s ${chance}`,
          successStatus === "win"
            ? `$shadow-win 1.5s linear ${2.5 + (chance * 1.25)}s forwards`
            : `$shadow-out 1.5s linear ${2.5 + (chance * 1.25)}s forwards`,
        ].join(", "),
      };
    });
    return acc;
  }, {});

  return {
    wrapper: {
      position: "fixed",
      top: "64px",
      height: "calc(100% - 64px)",
      width: "100%",
      overflow: "hidden",
    },
    center: {
      position: "absolute",
      top: "50%",
      left: "50%",
      transform: "translate(-50%,-50%)",
    },
    ...pokeballClasses,
    ...pokemonClasses,
    ring: {
      position: "absolute",
      top: "50%",
      left: "50%",
      width: "200px",
      height: "200px",
      borderRadius: "50%",
      border: "8px solid white",
      pointerEvents: "none",
      opacity: 0,
      animation: "$ring .9s ease-out forwards",
    },
    sparkle: {
      position: "absolute",
      top: "50%",
      left: "50%",
      width: "14px",
      height: "14px",
      background: "gold",
      clipPath: "polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)",
      pointerEvents: "none",
      opacity: 0,
      animation: "$sparkle 1s ease-out forwards",
    },
    message: {
      position: "absolute",
      left: "50%",
      bottom: "12%",
      width: "max-content",
      maxWidth: "90%",
      padding: "10px 22px",
      borderRadius: "999px",
      background: "rgba(0,0,0,.55)",
      color: "white",
      fontWeight: 700,
      textAlign: "center",
      opacity: 0,
      animation: "$message 1.2s ease-out both",
    },
    ground: {
      position: "absolute",
      top: "calc(50% + 88px)",
      left: "50%",
      width: "170px",
      height: "22px",
      borderRadius: "50%",
      background: "black",
      filter: "blur(6px)",
      opacity: 0,
      transform: "translateX(-50%) scale(.3)",
    },
    ...groundClasses,
    skipButton: {
      position: "absolute",
      bottom: "max(24px, env(safe-area-inset-bottom))",
      left: "50%",
      transform: "translateX(-50%)",
      zIndex: 20,
      minWidth: 120,
      minHeight: 44,
      color: "#FFFFFF",
      borderColor: "rgba(255,255,255,.8)",
      backgroundColor: "rgba(0,0,0,.45)",
      "&:hover": {
        backgroundColor: "rgba(0,0,0,.65)",
        borderColor: "#FFFFFF",
      },
    },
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
      boxShadow: "0 0 0 6px #30383A",
      animation: "$blink .5s alternate infinite",
    },
    "@keyframes blink": {
      from: { background: "#eee" },
      to: { background: "#e74c3c" },
    },
    "@keyframes fall": {
      "0%": { top: "-1000px", transform: "rotate(0deg)" },
      "60%": { top: 0, transform: "rotate(720deg)" },
      "80%": { top: "-30px", transform: "rotate(720deg)" },
      "100%": { top: 0, transform: "rotate(720deg)" },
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
      "0%": { top: 0, transform: "scale(1)", filter: "drop-shadow(0 0 0 gold)" },
      "30%": { top: 0, transform: "scale(1.15)", filter: "drop-shadow(0 0 30px gold)" },
      "60%": { top: 0, transform: "scale(1)", filter: "drop-shadow(0 0 12px gold)" },
      "100%": { top: 0, transform: "scale(1)", filter: "drop-shadow(0 0 20px gold)" },
    },
    "@keyframes combat": {
      "0%": { transform: "translate(-50%,-50%)", "top": "216px", "left": "60%", "height": "250px", "width": "250px" },
      "25%": { transform: "translate(-40%,-60%)" },
      "50%": { transform: "translate(-50%,-60%)" },
      "75%": { transform: "translate(-60%,-60%)" },
      "100%": { transform: "translate(-50%,-50%)", "top": "216px", "left": "60%", "height": "250px", "width": "250px" },
    },
    "@keyframes enter-pokeball": {
      "0%": { transform: "translate(-50%,-50%)", filter: "none" },
      "5%": { transform: "translate(-50%,-50%)", filter: "brightness(0) invert(1) drop-shadow(0 0 20px red)" },
      "10%": { transform: "translate(-50%,-50%)", "top": "50%", "left": "50%", "height": "125px", "width": "125px", filter: "brightness(0) invert(1) drop-shadow(0 0 20px red)" },
      "100%": { transform: "translate(-50%,-50%)", "top": "50%", "left": "50%", "height": "125px", "width": "125px", filter: "none" },
    },
    "@keyframes ring": {
      "0%": { transform: "translate(-50%,-50%) scale(.3)", opacity: 1 },
      "100%": { transform: "translate(-50%,-50%) scale(2.4)", opacity: 0 },
    },
    "@keyframes sparkle": {
      "0%": { transform: "translate(-50%,-50%) rotate(var(--angle)) translateY(-40px) scale(1)", opacity: 1 },
      "100%": { transform: "translate(-50%,-50%) rotate(var(--angle)) translateY(-170px) scale(0)", opacity: 0 },
    },
    "@keyframes message": {
      "0%": { opacity: 0, transform: "translate(-50%, 20px)" },
      "20%": { opacity: 1, transform: "translate(-50%, 0)" },
      "100%": { opacity: 1, transform: "translate(-50%, 0)" },
    },
    "@keyframes shadow-fall": {
      "0%": { transform: "translateX(-50%) scale(.3)", opacity: 0 },
      "60%": { transform: "translateX(-50%) scale(1)", opacity: 0.35 },
      "80%": { transform: "translateX(-50%) scale(.75)", opacity: 0.2 },
      "100%": { transform: "translateX(-50%) scale(1)", opacity: 0.35 },
    },
    "@keyframes shadow-shake": {
      "0%": { translate: "0 0" },
      "20%": { translate: "-10px 0" },
      "30%": { translate: "10px 0" },
      "50%": { translate: "-10px 0" },
      "60%": { translate: "10px 0" },
      "100%": { translate: "0 0" },
    },
    "@keyframes shadow-win": {
      "0%": { transform: "translateX(-50%) scale(1)", opacity: 0.35 },
      "30%": { transform: "translateX(-50%) scale(1.15)", opacity: 0.35 },
      "60%": { transform: "translateX(-50%) scale(1)", opacity: 0.35 },
      "100%": { transform: "translateX(-50%) scale(1)", opacity: 0.35 },
    },
    "@keyframes shadow-out": {
      "0%": { transform: "translateX(-50%) scale(1)", opacity: 0.35 },
      "100%": { transform: "translateX(-50%) scale(.3)", opacity: 0 },
    },
    "@keyframes pokemon-loose": {
      "0%": { transform: "translate(-50%,-50%)", "top": "50%", "left": "50%", "height": "125px", "width": "125px" },
      "10%": { transform: "translate(-50%,-50%)", "top": "216px", "left": "60%", "height": "250px", "width": "250px" },
      "25%": { transform: "translate(-40%,-60%)", "top": "216px", "left": "60%", "height": "250px", "width": "250px" },
      "50%": { transform: "translate(-50%,-60%)", "top": "216px", "left": "60%", "height": "250px", "width": "250px" },
      "75%": { transform: "translate(-60%,-60%)", "top": "216px", "left": "60%", "height": "250px", "width": "250px" },
      "100%": { transform: "translate(-50%,-50%)", "top": "216px", "left": "60%", "height": "250px", "width": "250px" },
    },
    "@keyframes pokemon-escaped": {
      "0%": { transform: "translate(-50%,-50%)", "top": "50%", "left": "50%", "height": "125px", "width": "125px" },
      "10%": { transform: "translate(-50%,-50%)", "top": "50%", "left": "50%", "height": "250px", "width": "250px" },
      "100%": { transform: "translate(-50%,-50%)", "top": "216px", "left": "1000%", "height": "250px", "width": "250px" },
    },
    "@keyframes pokemon-win": {
      "0%": { transform: "translate(-50%,-50%)", "top": "50%", "left": "50%", "height": "125px", "width": "125px" },
      "100%": { transform: "translate(-50%,-50%)", "top": "50%", "left": "50%", "height": "125px", "width": "125px" },
    },
    '@media (max-width: 600px)': {
      wrapper: {
        top: "56px",
        height: "calc(100% - 56px)",
      },
    }
  }
});

const Pokeball = ({ chance, successStatus, pokeball, pokemon, savePokemon, save, action, canSkip }) => {
  const color1 = getColor(pokemon.type1);
  const color2 = getColor(pokemon.type2);
  const classes = useStyles();
  const fastSkip = canSkip ?? canSkipPokeball(pokemon);
  const latestAction = useRef(action);
  const latestSavePokemon = useRef(savePokemon);
  const latestSave = useRef(save);
  const completed = useRef(false);
  const finishRef = useRef(null);

  useEffect(() => {
    latestAction.current = action;
    latestSavePokemon.current = savePokemon;
    latestSave.current = save;
  });

  useEffect(() => {
    completed.current = false;
  }, [pokemon.uuid, save, successStatus]);

  finishRef.current = () => {
    if (completed.current) {
      return;
    }
    completed.current = true;
    latestAction.current(latestSavePokemon.current, latestSave.current);
  };

  const finish = event => {
    event?.stopPropagation();
    if (!fastSkip) {
      return;
    }
    finishRef.current();
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      finishRef.current();
    }, getTimeoutDuration(chance, successStatus, fastSkip));

    return () => {
      clearTimeout(timeout);
    };
  }, [chance, successStatus, fastSkip, pokemon.uuid, save, savePokemon]);

  const endDelay = `${2.5 + (chance * 1.25)}s`;
  const gainedXp = successStatus === "win" && pokemon.level && pokemon.mod !== "ultimates" && pokemon.region !== SAFARI_REGION ? getXpFormPokemonLevel(pokemon.level, pokemon.form) : 0;

  return (
    <div
      className={classes.wrapper}
      style={{ background: `linear-gradient(45deg, ${color2} 50%, ${color1} 50%)` }}
      onClick={finish}
    >
      <div className={`${classes.ground} ${classes[`ground-${chance}-${successStatus}`]}`} />
      <img className={classes[`pokemon-${chance}-${successStatus}`]} src={getImageUrl(pokemon.img)} alt="" />
      <div className={classes.center}>
        <div className={classes.ring} style={{ animationDelay: endDelay, borderColor: successStatus === "win" ? "gold" : "white" }} />
        {successStatus === "win" && [0, 1, 2, 3, 4, 5, 6, 7].map(i => (
          <span key={i} className={classes.sparkle} style={{ "--angle": `${i * 45}deg`, animationDelay: endDelay }} />
        ))}
        <div className={classes[`pokeball-${chance}-${successStatus}`]}>
          <img src={`/img/${pokeball.type}.svg`} alt="" style={{ position: "absolute", top: 0, left: 0, width: "200px", height: "200px" }} />
          <div className={classes.button}></div>
        </div>
      </div>
      <div className={classes.message} style={{ animationDelay: endDelay }} role="status">
        {messages[successStatus](pokemon.name)}
        {gainedXp > 0 && <div style={{ fontSize: "0.85em", color: "gold" }}>+{gainedXp} XP</div>}
      </div>
      {fastSkip && <Button
        type="button"
        variant="outlined"
        className={classes.skipButton}
        onClick={finish}
        aria-label="Passer l’animation de capture"
      >
        Passer
      </Button>}
    </div>
  );
}

export default Pokeball;
