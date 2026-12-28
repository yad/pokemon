import { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { keyframes } from '@emotion/react';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import Chip from '@mui/material/Chip';
import Snackbar from '@mui/material/Snackbar';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Footer from '../Footer';
import { getColor, getTypeLabel, getSave, getLastSaveProfile, encodeTeam, decodeTeam, simulateBattle, getImageUrl, getLeagueChallenge, isLeagueChallengeValid, capitalizeFirstLetter, getBattleSides, TEAM_SIZE, copyText, getMatchupPreview, hasSaveProfile, getLeagueProgress, recordLeagueResult, saveTrainerSettings } from '../../core';

const slideInLeft = keyframes`from { opacity: 0; transform: translateX(-100px); } to { opacity: 1; transform: translateX(0); }`;
const slideInRight = keyframes`from { opacity: 0; transform: translateX(100px); } to { opacity: 1; transform: translateX(0); }`;
const chargePulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.15); filter: drop-shadow(0 0 14px var(--type-color)); }
  100% { transform: scale(1); }`;
const hitShake = keyframes`
  0% { transform: translateX(0); opacity: 1; }
  25% { transform: translateX(-10px); opacity: 0.4; }
  75% { transform: translateX(10px); opacity: 0.4; }
  100% { transform: translateX(0); opacity: 1; }`;
const damageFall = keyframes`
  0% { opacity: 1; transform: translateX(-50%) translateY(0); }
  20% { opacity: 1; transform: translateX(-50%) translateY(-18px); }
  100% { opacity: 0; transform: translateX(-50%) translateY(40px); }`;
const winnerBounce = keyframes`from { transform: translateY(0) scale(1); } to { transform: translateY(-8px) scale(1.08); }`;

const CHARGE_MS = 700;
const HIT_MS = 1300;
const NEXT_MATCH_MS = 1500;

const hpColor = (hp) => {
  if (hp <= 20) {
    return "#ef4444";
  }
  return hp <= 50 ? "#facc15" : "#22c55e";
};

const HpBar = ({ hp }) => (
  <Box sx={{ width: 200 }}>
    <LinearProgress
      variant="determinate"
      value={hp}
      sx={{
        height: 16,
        borderRadius: 8,
        bgcolor: "#1f2937",
        border: "3px solid #fff",
        boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.45)",
        "& .MuiLinearProgress-bar": { bgcolor: hpColor(hp), borderRadius: 8, transition: "transform 0.8s ease-out, background-color 0.8s" },
      }}
    />
  </Box>
);

const getAnimation = (charging, hit) => {
  if (charging) {
    return `${chargePulse} ${CHARGE_MS}ms ease-in-out`;
  }
  return hit ? `${hitShake} 0.4s ease-in-out` : "none";
};

const TypeChips = ({ pokemon }) => (
  <Box sx={{ display: "flex", gap: 0.5, justifyContent: "center" }}>
    {[...new Set([pokemon.type1, pokemon.type2])].filter(Boolean).map((type) => (
      <Chip key={type} size="small" label={getTypeLabel(type)} sx={{ color: "#fff", bgcolor: getColor(type), border: "2px solid #fff", boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.45)", fontWeight: 700, textShadow: "0 1px 2px rgba(0, 0, 0, 0.6)" }} />
    ))}
  </Box>
);

const CenterBall = ({ size }) => (
  <Box sx={{ position: "absolute", top: "50%", left: "50%", width: 34, height: 34, transform: `translate(-50%, -50%) scale(${size / 34})`, borderRadius: "50%", border: "3px solid #111", background: "linear-gradient(#ef4444 50%, #fff 50%)", boxShadow: "0 0 0 3px #fff", zIndex: 2, "&::before": { content: '""', position: "absolute", top: "50%", left: 0, right: 0, height: 3, transform: "translateY(-50%)", bgcolor: "#111" }, "&::after": { content: '""', position: "absolute", top: "50%", left: "50%", width: 11, height: 11, transform: "translate(-50%, -50%)", borderRadius: "50%", bgcolor: "#fff", border: "3px solid #111", boxSizing: "border-box" } }} />
);

const getTypeBackground = ({ type1, type2 }) => `linear-gradient(45deg, ${getColor(type2 || type1)} 50%, ${getColor(type1)} 50%)`;

const getBarStatus = (index, matchIndex, winner, side) => {
  if (index === matchIndex) {
    return "current";
  }
  if (index > matchIndex) {
    return "waiting";
  }
  if (winner === null) {
    return "draw";
  }
  return winner === side ? "won" : "lost";
};

const TeamBar = ({ trainer, sideNumber, position, matches, matchIndex }) => {
  const score = matches.slice(0, matchIndex).filter(({ winner }) => winner === sideNumber).length;
  return (
    <Box sx={{ position: "absolute", left: 0, right: 0, top: position === "top" ? 0 : "auto", bottom: position === "bottom" ? 0 : "auto", height: 34, px: 1, display: "flex", alignItems: "center", gap: 1, bgcolor: "rgba(0, 0, 0, 0.55)", borderTop: position === "bottom" ? "3px solid #fff" : "none", borderBottom: position === "top" ? "3px solid #fff" : "none", zIndex: 3 }}>
      <Typography noWrap fontWeight={800} sx={{ flexGrow: 1, minWidth: 0, textAlign: "left" }}>{capitalizeFirstLetter(trainer)}</Typography>
      <Box sx={{ display: "flex", gap: 0.25 }}>
        {matches.map((match, index) => {
          const status = getBarStatus(index, matchIndex, match.winner, sideNumber);
          const member = sideNumber === 1 ? match.pokemon1 : match.pokemon2;
          return (
            <Box
              key={member.key}
              component="img"
              src={getImageUrl(`/${member.img}`)}
              alt=""
              sx={{ width: 22, height: 22, objectFit: "contain", borderRadius: "50%", bgcolor: "rgba(255, 255, 255, 0.25)", border: status === "current" ? "2px solid #fff" : "2px solid transparent", opacity: status === "lost" ? 0.35 : 1, filter: status === "lost" ? "grayscale(1)" : "none", boxSizing: "border-box" }}
            />
          );
        })}
      </Box>
      <Typography fontWeight={800} sx={{ minWidth: 16 }}>{score}</Typography>
    </Box>
  );
};

const Fighter = ({ pokemon, hp, sideNumber, position, charging, hit, damage, bar }) => (
  <Box sx={{ gridArea: position, position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1, minHeight: 0, color: "#fff", textAlign: "center", background: getTypeBackground(pokemon), pt: position === "top" ? "38px" : 0.5, pb: position === "bottom" ? "38px" : 0.5, animation: `${sideNumber === 1 ? slideInLeft : slideInRight} 0.6s ease-out` }}>
    {bar}
    <Box sx={{ position: "relative", "&::after": { content: '""', position: "absolute", left: "50%", bottom: 0, width: "120%", height: 22, transform: "translateX(-50%)", borderRadius: "50%", bgcolor: "rgba(0, 0, 0, 0.3)", border: "3px solid #fff", zIndex: 0 } }}>
      <Box
        component="img"
        src={getImageUrl(`/${pokemon.img}`)}
        alt={pokemon.name}
        sx={{ "--type-color": getColor(pokemon.type1), position: "relative", zIndex: 1, display: "block", width: { xs: 96, sm: 150 }, height: { xs: 96, sm: 150 }, objectFit: "contain", animation: getAnimation(charging, hit) }}
      />
      {charging && <Chip size="small" color="warning" label="Attaque !" sx={{ position: "absolute", top: "30%", [sideNumber === 1 ? "left" : "right"]: "100%", mx: 1, zIndex: 2, border: "2px solid #fff", fontWeight: 700, boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.45)" }} />}
    </Box>
    <Typography fontWeight={700} sx={{ textShadow: "0 1px 3px rgba(0, 0, 0, 0.6)" }}>{pokemon.name}</Typography>
    <TypeChips pokemon={pokemon} />
    <HpBar hp={hp} />
    {hit && (
      <Chip
        label={`-${Math.round(damage.damage)} HP`}
        sx={{ position: "absolute", top: 20, left: "50%", color: "#fff", bgcolor: getColor(damage.attackType), border: "3px solid #fff", boxShadow: "0 0 0 1px rgba(0, 0, 0, 0.45), 0 4px 10px rgba(0, 0, 0, 0.4)", fontWeight: 800, textShadow: "0 1px 2px rgba(0, 0, 0, 0.6)", animation: `${damageFall} ${HIT_MS}ms ease-out forwards`, zIndex: 1 }}
      />
    )}
  </Box>
);

const BattleArena = ({ challenger, opponent, result, matchIndex, turn, hitPhase, sides }) => {
  const match = result.matches[matchIndex];
  const current = match.turns[turn];
  const previous = match.turns[turn - 1];
  const hp1 = (hitPhase ? current : previous)?.hp1 ?? 100;
  const hp2 = (hitPhase ? current : previous)?.hp2 ?? 100;
  const attacker = current?.attacker;
  const hpBySide = {
    1: current ? hp1 : match.hp1,
    2: current ? hp2 : match.hp2,
  };

  const renderFighter = (side, position) => {
    const isChallenger = side === "challenger";
    const sideNumber = isChallenger ? 1 : 2;
    const trainer = isChallenger ? challenger.trainer : opponent.trainer;
    const pokemon = isChallenger ? match.pokemon1 : match.pokemon2;
    const hp = hpBySide[sideNumber];
    return (
      <Fighter
        key={side}
        pokemon={pokemon}
        bar={<TeamBar trainer={trainer} sideNumber={sideNumber} position={position} matches={result.matches} matchIndex={matchIndex} />}
        hp={hp}
        sideNumber={sideNumber}
        position={position}
        charging={!hitPhase && attacker === sideNumber}
        hit={hitPhase && attacker === 3 - sideNumber}
        damage={current}
      />
    );
  };

  return (
    <Box sx={{ position: "relative", overflow: "hidden", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gridTemplateRows: "repeat(2, minmax(0, 1fr))", gridTemplateAreas: '"top" "bottom"', height: { xs: "min(580px, calc(100dvh - 152px))", sm: "min(680px, calc(100dvh - 152px))" }, minHeight: { xs: 480, sm: 600 }, borderRadius: 1, border: "4px solid #fff", boxShadow: 3 }}>
      {renderFighter(sides.top, "top")}
      {renderFighter(sides.bottom, "bottom")}
      <Box sx={{ position: "absolute", top: "50%", left: 0, right: 0, height: 4, bgcolor: "#fff" }} />
      <CenterBall size={34} />
    </Box>
  );
};

const ResultMatch = ({ pokemon1, pokemon2, winner }) => (
  <Box sx={{ position: "relative", overflow: "hidden", display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", mb: 1, borderRadius: 1, border: "4px solid #fff", boxShadow: 3 }}>
    {[[pokemon1, 1], [pokemon2, 2]].map(([pokemon, side]) => (
      <Box key={side} sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.5, py: 1, color: "#fff", textAlign: "center", background: getTypeBackground(pokemon), opacity: winner === side ? 1 : 0.5, filter: winner === side ? "none" : "grayscale(0.6)" }}>
        <Box sx={{ position: "relative", "&::after": { content: '""', position: "absolute", left: "50%", bottom: 0, width: "120%", height: 14, transform: "translateX(-50%)", borderRadius: "50%", bgcolor: "rgba(0, 0, 0, 0.3)", border: "2px solid #fff", zIndex: 0 } }}>
          <Box component="img" src={getImageUrl(`/${pokemon.img}`)} alt={pokemon.name} sx={{ position: "relative", zIndex: 1, display: "block", width: 64, height: 64, objectFit: "contain", animation: winner === side ? `${winnerBounce} 0.6s ease-in-out infinite alternate` : "none" }} />
        </Box>
        <Typography variant="body2" fontWeight={700} noWrap sx={{ maxWidth: "100%", px: 0.5, textShadow: "0 1px 3px rgba(0, 0, 0, 0.6)" }}>{pokemon.name}</Typography>
        <TypeChips pokemon={pokemon} />
      </Box>
    ))}
    <CenterBall size={24} />
  </Box>
);

const BattlePreview = ({ result, leagueRegion, leagueIndex, onStart }) => (
  <Box>
    <Typography variant="h5" component="h1" fontWeight={800} gutterBottom>
      Aperçu des matchups
    </Typography>
    {leagueRegion && (
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        Ligue · adversaire {leagueIndex + 1}. Une victoire est requise pour débloquer le suivant.
      </Typography>
    )}
    {result.matches.map((match, index) => {
      const preview = getMatchupPreview(match.pokemon1, match.pokemon2);
      let issue = match.pokemon2.name;
      if (match.draw) {
        issue = 'Égalité';
      } else if (match.winner === 1) {
        issue = match.pokemon1.name;
      }
      return (
        <Box key={index} sx={{ mb: 1.5, p: 1.5, border: '1px solid #e8ebf1', borderRadius: 2 }}>
          <Typography fontWeight={800} gutterBottom>
            {match.pokemon1.name} vs {match.pokemon2.name}
          </Typography>
          <Typography variant="body2">
            {match.pokemon1.name} : {getTypeLabel(preview.pokemon1Attack.attackType)} × {preview.pokemon1Attack.multiplier}
          </Typography>
          <Typography variant="body2">
            {match.pokemon2.name} : {getTypeLabel(preview.pokemon2Attack.attackType)} × {preview.pokemon2Attack.multiplier}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Issue simulée : {issue}
          </Typography>
        </Box>
      );
    })}
    <Button variant="contained" size="large" fullWidth onClick={onStart} sx={{ minHeight: 52 }}>
      Commencer le combat
    </Button>
  </Box>
);

const BattleResult = ({ challenger, opponent, result, leagueRegion, league, leagueIndex, onCopyReplay, onHome, onNextOpponent, onLeagueOverview }) => {
  const winner = result.wins1 > result.wins2 ? challenger.trainer : opponent.trainer;
  const won = result.wins1 > result.wins2;
  const nextOpponent = leagueRegion && won ? league?.[leagueIndex + 1] : null;
  const isFinalOpponent = Boolean(leagueRegion && leagueIndex === league.length - 1);
  return (
    <>
      {leagueRegion && (
        <Typography align="center" fontWeight={800} sx={{ mb: 1 }}>
          Ligue {leagueRegion} · adversaire {leagueIndex + 1}/{league.length} — {capitalizeFirstLetter(opponent.name)}
        </Typography>
      )}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, px: 1.5, py: 1, mb: 1, borderRadius: 1, border: "4px solid #fff", boxShadow: 3, bgcolor: "rgba(0, 0, 0, 0.55)", color: "#fff", textAlign: "center" }}>
        <Typography noWrap fontWeight={800} sx={{ flex: 1, minWidth: 0 }}>{capitalizeFirstLetter(challenger.trainer)}</Typography>
        <Typography variant="h4" fontWeight={800}>{result.wins1} - {result.wins2}</Typography>
        <Typography noWrap fontWeight={800} sx={{ flex: 1, minWidth: 0 }}>{capitalizeFirstLetter(opponent.trainer)}</Typography>
      </Box>
      <Typography variant="h6" align="center" sx={{ mb: 1, fontWeight: 800 }}>
        {result.wins1 === result.wins2 ? "Égalité !" : `${capitalizeFirstLetter(winner)} remporte le combat !`}
      </Typography>
      {result.matches.map(({ pokemon1, pokemon2, winner: matchWinner }, index) => (
        <ResultMatch key={index} pokemon1={pokemon1} pokemon2={pokemon2} winner={matchWinner} />
      ))}
      {leagueRegion && isFinalOpponent && won && (
        <Typography align="center" variant="h6" color="success.main" sx={{ mt: 2, fontWeight: 800 }}>
          Ligue {leagueRegion} terminée !
        </Typography>
      )}
      {leagueRegion && !won && (
        <Typography align="center" color="text.secondary" sx={{ mt: 2 }}>
          Victoire requise pour débloquer le suivant. Rejoue cet adversaire.
        </Typography>
      )}
      <Box sx={{ display: "flex", gap: 1, justifyContent: "center", mt: 2, flexWrap: "wrap" }}>
        {nextOpponent && (
          <Button variant="contained" color="secondary" onClick={() => onNextOpponent(leagueIndex + 1)}>
            Affronter {capitalizeFirstLetter(nextOpponent.name)}
          </Button>
        )}
        {leagueRegion && !won && (
          <Button variant="contained" color="secondary" onClick={() => onNextOpponent(leagueIndex)}>
            Rejouer cet adversaire
          </Button>
        )}
        {leagueRegion && (!nextOpponent || !won) && (
          <Button variant="contained" color="secondary" onClick={onLeagueOverview}>Revoir la Ligue</Button>
        )}
        <Button variant="contained" onClick={onCopyReplay}>Partager le replay</Button>
        <Button variant="outlined" onClick={onHome}>Retour</Button>
      </Box>
    </>
  );
};

const Battle = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [copyMessage, setCopyMessage] = useState("");
  const [matchIndex, setMatchIndex] = useState(0);
  const [turn, setTurn] = useState(0);
  const [hitPhase, setHitPhase] = useState(false);
  const [finished, setFinished] = useState(false);
  const [started, setStarted] = useState(false);
  const [localTeamIndex, setLocalTeamIndex] = useState(0);
  const recordedResult = useRef(false);

  const challengerParam = params.get("c");
  const challenger = useMemo(() => decodeTeam(challengerParam), [challengerParam]);
  const opponentParam = params.get("o");
  const leagueRegion = params.get("ligue");
  const leagueIndex = Math.max(0, Number.parseInt(params.get("ligueIndex") || "0", 10) || 0);
  const league = useMemo(() => {
    if (leagueRegion) {
      return getLeagueChallenge(leagueRegion);
    }
    return null;
  }, [leagueRegion]);
  const leagueValid = !leagueRegion || isLeagueChallengeValid(league);
  const leagueOpponent = league?.[leagueIndex] || null;
  const opponent = useMemo(() => {
    if (leagueRegion) {
      return leagueOpponent ? { ...leagueOpponent, trainer: leagueOpponent.name } : null;
    }
    return decodeTeam(opponentParam);
  }, [leagueRegion, leagueOpponent, opponentParam]);
  const localTrainer = useMemo(() => getLastSaveProfile(), []);
  const localSave = useMemo(() => (
    hasSaveProfile(localTrainer) ? getSave(localTrainer) : null
  ), [localTrainer]);
  const leagueProgress = useMemo(() => {
    if (!leagueRegion) {
      return { unlockedIndex: 0, results: {} };
    }
    const progressSave = challenger?.trainer && hasSaveProfile(challenger.trainer)
      ? getSave(challenger.trainer)
      : localSave;
    return getLeagueProgress(progressSave?.settings || {}, leagueRegion, challengerParam || 'default');
  }, [localSave, leagueRegion, challengerParam, challenger]);
  const leagueLocked = Boolean(leagueRegion && league && leagueIndex > leagueProgress.unlockedIndex);
  const invalidLeague = Boolean(leagueRegion && (!league || !leagueOpponent || !leagueValid || leagueLocked));

  const localProfile = useMemo(() => {
    const trainer = localTrainer;
    if (!trainer) {
      return null;
    }

    const settings = localSave?.settings || {};
    const storedTeams = settings.teams?.[settings.region] || [];
    let teamEntries = [];
    if (Array.isArray(storedTeams[0])) {
      teamEntries = storedTeams.map((members, index) => ({ name: `Équipe ${index + 1}`, members }));
    } else if (storedTeams[0] && Array.isArray(storedTeams[0].members)) {
      teamEntries = storedTeams;
    } else if (storedTeams.length) {
      teamEntries = [{ name: "Équipe 1", members: storedTeams }];
    }
    const decodedTeams = teamEntries.map(({ name, members }, index) => {
      const team = decodeTeam(encodeTeam(trainer, members));
      return team ? { ...team, name: name || `Équipe ${index + 1}` } : null;
    });
    const teams = decodedTeams.filter((team) => team?.region === settings.region);
    if (Array.isArray(settings.team) && teams.length === 0) {
      const legacyTeam = decodeTeam(encodeTeam(trainer, settings.team));
      if (legacyTeam?.region === settings.region) {
        teams.push({ ...legacyTeam, name: "Équipe 1" });
      }
    }
    return teams.length ? { trainer, teams, region: settings.region } : null;
  }, [localTrainer, localSave]);

  const battleSides = getBattleSides({
    isLeague: Boolean(leagueRegion),
    opponentTrainer: opponent?.trainer,
    localTrainer,
  });
  const localTeam = localProfile?.teams[Math.min(localTeamIndex, localProfile.teams.length - 1)];
  const result = useMemo(() => {
    if (!challenger || !opponent || opponent.team.length !== TEAM_SIZE || !leagueValid || invalidLeague) {
      return null;
    }
    const seed = leagueRegion
      ? `ligue:${leagueRegion}:${leagueIndex}:${challengerParam}`
      : `${challengerParam}${opponentParam}`;
    return simulateBattle(challenger.team, opponent.team, seed);
  }, [challenger, opponent, challengerParam, opponentParam, leagueRegion, leagueIndex, leagueValid, invalidLeague]);

  const match = result?.matches[matchIndex];

  useEffect(() => {
    setMatchIndex(0);
    setTurn(0);
    setHitPhase(false);
    setFinished(false);
    setStarted(false);
    recordedResult.current = false;
  }, [challengerParam, opponentParam, leagueRegion, leagueIndex]);

  useEffect(() => {
    if (!result || !match || finished || !started) {
      return;
    }
    if (turn >= match.turns.length) {
      const timeout = setTimeout(() => {
        if (matchIndex + 1 >= result.matches.length) {
          setFinished(true);
        } else {
          setMatchIndex(matchIndex + 1);
          setTurn(0);
        }
      }, NEXT_MATCH_MS);
      return () => clearTimeout(timeout);
    }
    const timeout = setTimeout(() => {
      if (hitPhase) {
        setTurn(turn + 1);
      }
      setHitPhase(!hitPhase);
    }, hitPhase ? HIT_MS : CHARGE_MS);
    return () => clearTimeout(timeout);
  }, [result, finished, started, match, matchIndex, turn, hitPhase]);

  useEffect(() => {
    if (!finished || !result || !leagueRegion || recordedResult.current || !challenger) {
      return;
    }
    recordedResult.current = true;
    if (!hasSaveProfile(challenger.trainer)) {
      return;
    }
    const save = getSave(challenger.trainer);
    const nextSettings = recordLeagueResult(save.settings || {}, {
      region: leagueRegion,
      teamKey: challengerParam || 'default',
      index: leagueIndex,
      won: result.wins1 > result.wins2,
      draw: result.wins1 === result.wins2,
      opponentCount: league.length,
    });
    saveTrainerSettings(challenger.trainer, nextSettings);
  }, [finished, result, leagueRegion, leagueIndex, challenger, challengerParam]);

  const fight = () => {
    setStarted(false);
    setParams({ c: params.get("c"), o: encodeTeam(localProfile.trainer, localTeam.team.map(({ key }) => key)) }, { replace: true });
  };
  const copyReplay = async () => {
    setCopyMessage("");
    try {
      await copyText(window.location.href);
      setCopyMessage("Lien copié !");
    } catch {
      setCopyMessage("Impossible de copier le lien.");
    }
  };
  const goToLeagueOpponent = (index) => {
    setMatchIndex(0);
    setTurn(0);
    setHitPhase(false);
    setFinished(false);
    setStarted(false);
    recordedResult.current = false;
    const leagueParams = new URLSearchParams({
      c: challengerParam,
      n: params.get("n") || "",
      ligue: leagueRegion,
      ligueIndex: String(index),
    });
    navigate(`/battle?${leagueParams}`);
  };
  const goToLeagueOverview = () => {
    const leagueParams = new URLSearchParams({
      region: leagueRegion,
      c: challengerParam,
      n: params.get("n") || "",
    });
    navigate(`/ligue?${leagueParams}`);
  };

  const renderBody = () => {
    if (!challenger) {
      return <Typography>Lien de combat invalide.</Typography>;
    }

    if (invalidLeague) {
      return (
        <Typography>
          {leagueLocked
            ? 'Cet adversaire est encore verrouillé. Vaincs d’abord les adversaires précédents.'
            : 'Adversaire de la Ligue invalide ou Pokémon absent du Pokédex régional.'}
        </Typography>
      );
    }

    if (!result) {
      return (
        <>
          <Typography variant="h5" gutterBottom>{capitalizeFirstLetter(challenger.trainer)} souhaite te défier avec {params.get("n") || "son équipe"} !</Typography>
          {localProfile ? (
            <>
              {localProfile.teams.length > 1 && (
                <Tabs
                  value={Math.min(localTeamIndex, localProfile.teams.length - 1)}
                  onChange={(_, index) => setLocalTeamIndex(index)}
                  variant="scrollable"
                  scrollButtons="auto"
                  allowScrollButtonsMobile
                  aria-label={`Équipes de ${localProfile.region}`}
                  sx={{ mb: 1, "& .MuiTab-root": { minWidth: 96, minHeight: 48 } }}
                >
                  {localProfile.teams.map((team, index) => <Tab key={index} label={team.name} />)}
                </Tabs>
              )}
              <Button variant="contained" size="large" onClick={fight}>
                Combattre avec {localTeam.name} de {capitalizeFirstLetter(localProfile.trainer)}
              </Button>
            </>
          ) : (
            <Typography>Tu n'as pas encore d'équipe régionale valide de 6 formes finales : crée-la depuis le menu « Équipes » de ton profil, puis rouvre ce lien.</Typography>
          )}
        </>
      );
    }

    if (finished) {
      return (
        <BattleResult
          challenger={challenger}
          opponent={opponent}
          result={result}
          leagueRegion={leagueRegion}
          league={league}
          leagueIndex={leagueIndex}
          onCopyReplay={copyReplay}
          onHome={() => navigate("/")}
          onNextOpponent={goToLeagueOpponent}
          onLeagueOverview={goToLeagueOverview}
        />
      );
    }

    if (!started) {
      return (
        <BattlePreview
          result={result}
          leagueRegion={leagueRegion}
          leagueIndex={leagueIndex}
          onStart={() => setStarted(true)}
        />
      );
    }

    return (
      <BattleArena
        challenger={challenger}
        opponent={opponent}
        result={result}
        matchIndex={matchIndex}
        turn={turn}
        hitPhase={hitPhase}
        sides={battleSides}
      />
    );
  };

  return (
    <div className="app-shell">
      <AppBar position="fixed" sx={{ backgroundColor: "#CC0000" }}>
        <Toolbar>
          <Button color="inherit" onClick={() => navigate("/")} sx={{ mr: "auto" }}>Accueil</Button>
          {result && !finished && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }} aria-label={`Combat ${matchIndex + 1} sur ${result.matches.length}`}>
              {result.matches.map((_, index) => (
                <Box
                  key={index}
                  component="img"
                  src="/img/pokeball.svg"
                  alt=""
                  sx={{ width: 22, height: 22, filter: index < matchIndex ? "grayscale(1)" : "none", opacity: index < matchIndex ? 0.4 : 1, transition: "filter 0.4s, opacity 0.4s" }}
                />
              ))}
              <Typography fontWeight={700} sx={{ ml: 0.5 }}>{matchIndex + 1}/{result.matches.length}</Typography>
            </Box>
          )}
        </Toolbar>
      </AppBar>
      <Container maxWidth="md" component="main" sx={{ pt: "72px", pb: "72px" }}>
        {renderBody()}
      </Container>
      <Footer mode="status" text={challenger && opponent ? `${capitalizeFirstLetter(challenger.trainer)} vs ${capitalizeFirstLetter(opponent.trainer)}` : "Combat"} textTransform="none" />
      <Snackbar
        open={Boolean(copyMessage)}
        autoHideDuration={2500}
        onClose={() => setCopyMessage("")}
        message={copyMessage}
      />
    </div>
  );
};

export default Battle;
