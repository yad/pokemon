import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { keyframes } from '@emotion/react';
import Container from '@mui/material/Container';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import Chip from '@mui/material/Chip';
import Snackbar from '@mui/material/Snackbar';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { getColor, getSave, getLastSaveProfile, encodeTeam, decodeTeam, simulateBattle } from '../../core';

const slideInLeft = keyframes`from { opacity: 0; transform: translateX(-100px); } to { opacity: 1; transform: translateX(0); }`;
const slideInRight = keyframes`from { opacity: 0; transform: translateX(100px); } to { opacity: 1; transform: translateX(0); }`;
const chargePulse = keyframes`
  0% { transform: scale(1); }
  50% { transform: scale(1.15); filter: brightness(1.3) drop-shadow(0 4px 12px rgba(37, 99, 235, 0.6)); }
  100% { transform: scale(1); }`;
const hitShake = keyframes`
  0% { transform: translateX(0); }
  25% { transform: translateX(-10px); filter: brightness(0.5) sepia(1) hue-rotate(-30deg); }
  75% { transform: translateX(10px); }
  100% { transform: translateX(0); filter: none; }`;
const damageFall = keyframes`
  0% { opacity: 1; transform: translateX(-50%) translateY(0); }
  20% { opacity: 1; transform: translateX(-50%) translateY(-18px); }
  100% { opacity: 0; transform: translateX(-50%) translateY(40px); }`;
const winnerBounce = keyframes`from { transform: translateY(0) scale(1); } to { transform: translateY(-8px) scale(1.08); }`;

const CHARGE_MS = 700;
const HIT_MS = 1300;
const NEXT_MATCH_MS = 1500;

const hpColor = (hp) => {
  if (hp < 20) {
    return "error";
  }
  return hp < 50 ? "warning" : "success";
};

const HpBar = ({ hp }) => (
  <Box sx={{ width: 200 }}>
    <LinearProgress variant="determinate" value={hp} color={hpColor(hp)} sx={{ height: 14, borderRadius: 7 }} />
    <Typography variant="caption">{Math.round(hp)}/100</Typography>
  </Box>
);

const getAnimation = (charging, hit) => {
  if (charging) {
    return `${chargePulse} ${CHARGE_MS}ms ease-in-out`;
  }
  return hit ? `${hitShake} 0.4s ease-in-out` : "none";
};

const Fighter = ({ pokemon, hp, side, charging, hit, damage }) => (
  <Box sx={{ flex: 1, textAlign: "center", position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 1, animation: `${side === "left" ? slideInLeft : slideInRight} 0.6s ease-out` }}>
    <Box
      component="img"
      src={`/${pokemon.img}`}
      alt={pokemon.name}
      sx={{ width: { xs: 100, sm: 150 }, height: { xs: 100, sm: 150 }, objectFit: "contain", animation: getAnimation(charging, hit) }}
    />
    <Typography fontWeight={700}>{pokemon.name}</Typography>
    <HpBar hp={hp} />
    {charging && <Chip size="small" color="warning" label="Attaque !" sx={{ position: "absolute", top: -10 }} />}
    {hit && (
      <Chip
        label={`-${Math.round(damage.damage)} HP`}
        sx={{ position: "absolute", top: 20, left: "50%", color: "#fff", bgcolor: getColor(damage.attackType), animation: `${damageFall} ${HIT_MS}ms ease-out forwards`, zIndex: 1 }}
      />
    )}
  </Box>
);

const Battle = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [copied, setCopied] = useState(false);
  const [matchIndex, setMatchIndex] = useState(0);
  const [turn, setTurn] = useState(0);
  const [hitPhase, setHitPhase] = useState(false);
  const [finished, setFinished] = useState(false);
  const [localTeamIndex, setLocalTeamIndex] = useState(0);

  const challenger = useMemo(() => decodeTeam(params.get("c")), [params]);
  const opponentParam = params.get("o");
  const opponent = useMemo(() => decodeTeam(opponentParam), [opponentParam]);

  const localProfile = useMemo(() => {
    const trainer = getLastSaveProfile();
    if (!trainer) {
      return null;
    }

    const settings = getSave(trainer).settings || {};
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
  }, []);

  const localTeam = localProfile?.teams[Math.min(localTeamIndex, localProfile.teams.length - 1)];
  const result = useMemo(
    () => challenger && opponent && simulateBattle(challenger.team, opponent.team, `${params.get("c")}${opponentParam}`),
    [challenger, opponent, params, opponentParam]
  );

  const match = result?.matches[matchIndex];

  useEffect(() => {
    if (!result || finished) {
      return null;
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
  }, [result, finished, match, matchIndex, turn, hitPhase]);

  const fight = () => setParams({ c: params.get("c"), o: encodeTeam(localProfile.trainer, localTeam.team.map(({ key }) => key)) }, { replace: true });
  const copyReplay = () => navigator.clipboard.writeText(window.location.href).then(() => setCopied(true));

  const renderBody = () => {
    if (!challenger) {
      return <Typography>Lien de combat invalide.</Typography>;
    }

    if (!result) {
      return (
        <>
          <Typography variant="h5" gutterBottom>{challenger.trainer} souhaite te défier avec {params.get("n") || "son équipe"} !</Typography>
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
                Combattre avec {localTeam.name} de {localProfile.trainer}
              </Button>
            </>
          ) : (
            <Typography>Tu n'as pas encore d'équipe régionale valide de 6 formes finales : crée-la depuis le menu « Équipe » de ton profil, puis rouvre ce lien.</Typography>
          )}
        </>
      );
    }

    if (finished) {
      const winner = result.wins1 > result.wins2 ? challenger.trainer : opponent.trainer;
      return (
        <>
          <Typography variant="h4" align="center">{result.wins1} - {result.wins2}</Typography>
          <Typography variant="h5" align="center" gutterBottom>{result.wins1 === result.wins2 ? "Égalité !" : `${winner} remporte le combat !`}</Typography>
          {result.matches.map(({ pokemon1, pokemon2, winner: matchWinner }, index) => (
            <Card key={index} sx={{ mb: 1 }}>
              <CardContent sx={{ display: "flex", alignItems: "center", justifyContent: "space-around" }}>
                {[[pokemon1, 1], [pokemon2, 2]].map(([pokemon, side]) => (
                  <Box key={side} sx={{ textAlign: "center", opacity: matchWinner === side ? 1 : 0.45 }}>
                    <Box component="img" src={`/${pokemon.img}`} alt={pokemon.name} sx={{ height: 80, animation: matchWinner === side ? `${winnerBounce} 0.6s ease-in-out infinite alternate` : "none" }} />
                    <Typography variant="body2">{pokemon.name}</Typography>
                  </Box>
                ))}
              </CardContent>
            </Card>
          ))}
          <Box sx={{ display: "flex", gap: 1, justifyContent: "center", mt: 2 }}>
            <Button variant="contained" onClick={copyReplay}>Partager le replay</Button>
            <Button variant="outlined" onClick={() => navigate("/")}>Retour</Button>
          </Box>
        </>
      );
    }

    const current = match.turns[turn];
    const previous = match.turns[turn - 1];
    const hp1 = (hitPhase ? current : previous)?.hp1 ?? 100;
    const hp2 = (hitPhase ? current : previous)?.hp2 ?? 100;
    const attacker = current?.attacker;
    return (
      <>
        <Typography align="center" color="text.secondary">Combat {matchIndex + 1}/{result.matches.length}</Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 3 }}>
          <Fighter pokemon={match.pokemon1} hp={current ? hp1 : match.hp1} side="left" charging={!hitPhase && attacker === 1} hit={hitPhase && attacker === 2} damage={current} />
          <Typography variant="h5" color="primary">VS</Typography>
          <Fighter pokemon={match.pokemon2} hp={current ? hp2 : match.hp2} side="right" charging={!hitPhase && attacker === 2} hit={hitPhase && attacker === 1} damage={current} />
        </Box>
        <Typography align="center" sx={{ mt: 2 }}>{challenger.trainer} vs {opponent.trainer}</Typography>
      </>
    );
  };

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      {renderBody()}
      <Snackbar open={copied} autoHideDuration={2500} onClose={() => setCopied(false)} message="Lien copié !" />
    </Container>
  );
};

export default Battle;
