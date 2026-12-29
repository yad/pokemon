import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { keyframes } from '@emotion/react';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Avatar from '@mui/material/Avatar';
import Snackbar from '@mui/material/Snackbar';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { TEAM_SIZE, getPokemonByKey, getColor, encodeTeam, getImageUrl, getLeagueChallenge, isLeagueChallengeValid, copyText } from '../../core';

const bounce = keyframes`
  0% { transform: translateY(0); }
  25% { transform: translateY(-5px); }
  50% { transform: translateY(0); }
  75% { transform: translateY(5px); }
  100% { transform: translateY(0); }
`;

const normalizeTeamName = (name) => {
  const trimmedName = name.trim().replace(/\s+/g, " ");
  return trimmedName.toLowerCase();
};

const hasTeamName = (teamCollections, name, excludedIndex = -1) => {
  const normalizedName = normalizeTeamName(name);
  return Boolean(normalizedName) && teamCollections.some((team, index) => (
    index !== excludedIndex && normalizeTeamName(team.name || "") === normalizedName
  ));
};

const Team = ({ trainer, pokemons, teams, region, onChange }) => {
  const navigate = useNavigate();
  const [picking, setPicking] = useState(false);
  const [filter, setFilter] = useState("");
  const [copyMessage, setCopyMessage] = useState("");
  const [teamIndex, setTeamIndex] = useState(0);
  const [teamNameDraft, setTeamNameDraft] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pokemonToRemove, setPokemonToRemove] = useState(null);

  const storedTeams = teams[region] || [];
  let teamCollections = [];
  if (Array.isArray(storedTeams[0])) {
    teamCollections = storedTeams.map((members, index) => ({ name: `Équipe ${index + 1}`, members }));
  } else if (storedTeams[0] && Array.isArray(storedTeams[0].members)) {
    teamCollections = storedTeams;
  } else if (storedTeams.length) {
    teamCollections = [{ name: "Équipe 1", members: storedTeams }];
  }
  const activeTeamIndex = Math.min(teamIndex, Math.max(0, teamCollections.length - 1));
  const team = teamCollections[activeTeamIndex]?.members || [];
  const activeTeam = teamCollections[activeTeamIndex];
  const teamName = teamNameDraft?.teamIndex === activeTeamIndex ? teamNameDraft.value : activeTeam?.name || "";
  const normalizedTeamName = normalizeTeamName(teamName);
  const duplicateTeamName = hasTeamName(teamCollections, teamName, activeTeamIndex);
  let teamNameError = "";
  if (!normalizedTeamName) {
    teamNameError = "Le nom de l'équipe est obligatoire.";
  } else if (duplicateTeamName) {
    teamNameError = "Ce nom est déjà utilisé par une autre équipe.";
  }
  const teamPokemon = team.map((key) => getPokemonByKey(key, region));
  const regionalPokemon = teamPokemon.filter((pokemon) => pokemon?.region === region);
  const members = Array.from(new Map(regionalPokemon.map((pokemon) => [pokemon.baseKey, pokemon])).values());
  const leagueChallenge = getLeagueChallenge(region);
  const leagueValid = isLeagueChallengeValid(leagueChallenge);
  const battleReady = members.length === TEAM_SIZE && !teamNameError;
  const memberSpecies = new Set(members.map(({ baseKey }) => baseKey));
  const available = pokemons.filter(({ baseKey, name, region: pokemonRegion }) => pokemonRegion === region &&
    !memberSpecies.has(baseKey) &&
    name.toLowerCase().includes(filter.toLowerCase()));

  const updateTeam = (nextTeam) => {
    if (teamCollections.length === 0) {
      onChange([{ name: "Équipe 1", members: nextTeam }]);
      setTeamIndex(0);
      return;
    }
    onChange(teamCollections.map((savedTeam, index) => (
      index === activeTeamIndex ? { ...savedTeam, members: nextTeam } : savedTeam
    )));
  };

  const updateTeamName = (name) => {
    onChange(teamCollections.map((savedTeam, index) => (
      index === activeTeamIndex ? { ...savedTeam, name } : savedTeam
    )));
  };

  const changeTeamName = (name) => {
    setTeamNameDraft({ teamIndex: activeTeamIndex, value: name });
    const normalizedName = normalizeTeamName(name);
    if (normalizedName && !hasTeamName(teamCollections, name, activeTeamIndex)) {
      updateTeamName(name);
    }
  };

  const movePokemon = (index, direction) => {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= members.length) {
      return;
    }

    const reorderedMembers = [...members];

    [reorderedMembers[index], reorderedMembers[targetIndex]] = [
      reorderedMembers[targetIndex],
      reorderedMembers[index]
    ];

    updateTeam(reorderedMembers.map(({ key }) => key));
  };

  const pick = ({ key }) => {
    updateTeam([...members.map(({ key: memberKey }) => memberKey), key]);
    setPicking(false);
    setFilter("");
  };

  const createTeam = () => {
    let nameIndex = teamCollections.length + 1;
    while (hasTeamName(teamCollections, `Équipe ${nameIndex}`)) {
      nameIndex += 1;
    }
    onChange([...teamCollections, { name: `Équipe ${nameIndex}`, members: [] }]);
    setTeamNameDraft(null);
    setTeamIndex(teamCollections.length);
  };

  const deleteTeam = () => {
    const remainingTeams = teamCollections.filter((_, index) => index !== activeTeamIndex);
    onChange(remainingTeams);
    setTeamNameDraft(null);
    setTeamIndex(Math.max(0, activeTeamIndex - 1));
    setConfirmDelete(false);
  };

  const share = async () => {
    const params = new URLSearchParams({
      c: encodeTeam(trainer, members.map(({ key }) => key)),
      n: teamName.trim()
    });
    const url = `${window.location.origin}/battle?${params}`;
    setCopyMessage("");
    if (navigator.share && (/Mobi|Android/i).test(navigator.userAgent)) {
      navigator.share({ title: "Défi Pokémon", url }).catch(() => null);
      return;
    }
    try {
      await copyText(url);
      setCopyMessage("Lien copié !");
    } catch {
      setCopyMessage("Impossible de copier le lien.");
    }
  };

  const challengeLeague = () => {
    if (!battleReady || !leagueValid) {
      return;
    }
    const params = new URLSearchParams({
      region,
      c: encodeTeam(trainer, members.map(({ key }) => key)),
      n: teamName.trim(),
    });
    navigate(`/ligue?${params}`);
  };

  return (
    <>
      <Typography variant="h5" sx={{ my: 2 }}>Équipes — {region}</Typography>
      {teamCollections.length > 0 && (
        <Tabs
          value={activeTeamIndex}
          onChange={(_, index) => {
            setTeamNameDraft(null);
            setTeamIndex(index);
          }}
          variant="scrollable"
          scrollButtons="auto"
          allowScrollButtonsMobile
          aria-label={`Équipes de ${region}`}
          sx={{ mb: 1, "& .MuiTab-root": { minWidth: 96, minHeight: 48 } }}
        >
          {teamCollections.map((savedTeam, index) => <Tab key={index} label={savedTeam.name || `Équipe ${index + 1}`} />)}
        </Tabs>
      )}
      {teamCollections.length > 0 ? (
        <>
          <Typography variant="h6" sx={{ mb: 1 }}>{members.length}/{TEAM_SIZE} Pokémon</Typography>
          <TextField
            fullWidth
            size="small"
            label="Nom de l'équipe"
            value={teamName}
            error={Boolean(teamNameError)}
            helperText={teamNameError}
            onChange={(event) => changeTeamName(event.target.value)}
            onBlur={() => {
              if (!teamNameError) {
                updateTeamName(teamName.trim());
              }
              setTeamNameDraft(null);
            }}
            sx={{ mb: 1 }}
          />
          <Grid container spacing={1}>
            {Array.from({ length: TEAM_SIZE }, (_, index) => {
              const pokemon = members[index];
              const color1 = pokemon && getColor(pokemon.type1);
              const color2 = pokemon && getColor(pokemon.type2 || pokemon.type1);
              return (
                <Grid key={index} size={{ xs: 12, md: 6 }}>
                  {pokemon ? (
                    <Card sx={{
                      display: "flex",
                      minHeight: 140,
                      color: "#FFFFFF",
                      background: `linear-gradient(0deg, ${color2} 50%, ${color1} 50%)`
                    }}>
                      <CardMedia
                        component="img"
                        image={getImageUrl(`/${pokemon.img}`)}
                        alt={pokemon.name}
                        sx={{ width: { xs: 112, sm: 140 }, height: 140, flexShrink: 0, objectFit: "contain", p: 1, animation: `${bounce} 2s infinite linear` }}
                      />
                      <CardContent sx={{
                        display: "flex",
                        flex: 1,
                        minWidth: 0,
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        p: 1,
                        "&:last-child": { pb: 1 }
                      }}>
                        <Typography
                          variant="h5"
                          component="h2"
                          sx={{
                            fontWeight: 400,
                            lineHeight: 1.3,
                            textAlign: "left",
                            flex: 1,
                            minWidth: 0,
                            overflowWrap: "anywhere"
                          }}
                        >
                          {pokemon.name}{pokemon.modifier ? ` ${pokemon.modifier}` : ""}
                        </Typography>
                        <Box sx={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          ml: 1,
                          flexShrink: 0
                        }}>
                          <IconButton
                            color="inherit"
                            onClick={() => movePokemon(index, -1)}
                            disabled={index === 0}
                            aria-label={`Déplacer ${pokemon.name} vers le haut`}
                            sx={{ width: 40, height: 40 }}
                          >
                            <Box
                              component="img"
                              src="/img/up.svg"
                              alt=""
                              sx={{ width: 24, height: 24 }}
                            />
                          </IconButton>

                          <IconButton
                            color="inherit"
                            onClick={() => movePokemon(index, 1)}
                            disabled={index === members.length - 1}
                            aria-label={`Déplacer ${pokemon.name} vers le bas`}
                            sx={{ width: 40, height: 40 }}
                          >
                            <Box
                              component="img"
                              src="/img/down.svg"
                              alt=""
                              sx={{ width: 24, height: 24 }}
                            />
                          </IconButton>

                          <IconButton
                            color="inherit"
                            onClick={() => setPokemonToRemove(pokemon)}
                            aria-label={`Retirer ${pokemon.name} de l'équipe`}
                            sx={{ width: 40, height: 40 }}
                          >
                            <Box
                              component="img"
                              src="/img/delete.svg"
                              alt=""
                              sx={{ width: 24, height: 24 }}
                            />
                          </IconButton>
                        </Box>
                      </CardContent>
                    </Card>
                  ) : (
                    <Button
                      fullWidth
                      variant="outlined"
                      onClick={() => setPicking(true)}
                      aria-label="Ajouter un Pokémon à l'équipe"
                      sx={{ minHeight: 140, height: "100%" }}
                    >
                      + Ajouter
                    </Button>
                  )}
                </Grid>
              );
            })}
          </Grid>
          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 1, flexWrap: "wrap" }}>
            {leagueChallenge && (
              <Tooltip title={leagueValid ? "Affronter le Conseil 4 et l’adversaire final de la Ligue" : "Les équipes de la Ligue sont incomplètes"}>
                <span>
                  <Button
                    variant="contained"
                    color="secondary"
                    disabled={!battleReady || !leagueValid}
                    onClick={challengeLeague}
                    sx={{ minHeight: 40, whiteSpace: "nowrap" }}
                  >
                    Défier la Ligue
                  </Button>
                </span>
              </Tooltip>
            )}
            <Tooltip title="Envoyer un lien d'affrontement">
              <span>
                <IconButton
                  color="primary"
                  aria-label="Envoyer un lien d'affrontement"
                  disabled={!battleReady}
                  onClick={share}
                  sx={{ "&.Mui-disabled img": { filter: "grayscale(1)", opacity: 0.4 } }}
                >
                  <Box component="img" src="/img/share.svg" alt="" aria-hidden="true" sx={{ width: 24, height: 24 }} />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title="Supprimer cette équipe">
              <IconButton color="error" aria-label="Supprimer cette équipe" onClick={() => setConfirmDelete(true)}>
                <Box component="img" src="/img/delete.svg" alt="" aria-hidden="true" sx={{ width: 24, height: 24 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Nouvelle équipe">
              <IconButton color="primary" aria-label="Nouvelle équipe" onClick={createTeam}>
                <Box component="img" src="/img/new.svg" alt="" aria-hidden="true" sx={{ width: 24, height: 24 }} />
              </IconButton>
            </Tooltip>
          </Box>
        </>
      ) : (
        <Button fullWidth variant="outlined" onClick={createTeam} sx={{ minHeight: 64 }}>
          Créer une équipe
        </Button>
      )}

      <Dialog open={picking} onClose={() => setPicking(false)} fullWidth maxWidth="sm">
        <DialogTitle>Choisir un Pokémon capturé</DialogTitle>
        <DialogContent sx={{ maxHeight: "70vh" }}>
          <TextField fullWidth autoFocus size="small" placeholder="Rechercher" value={filter} onChange={(e) => setFilter(e.target.value)} sx={{ mb: 1 }} />
          <List>
            {available.map((pokemon) => (
              <ListItemButton key={pokemon.img} onClick={() => pick(pokemon)} sx={{ minHeight: 64 }}>
                <ListItemAvatar><Avatar variant="square" src={getImageUrl(`/${pokemon.img}`)} /></ListItemAvatar>
                <ListItemText primary={pokemon.name} secondary={`#${pokemon.id}`} />
              </ListItemButton>
            ))}
            {available.length === 0 && <Typography color="text.secondary" sx={{ p: 2 }}>Aucun Pokémon disponible.</Typography>}
          </List>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmDelete} onClose={() => setConfirmDelete(false)}>
        <DialogTitle>Supprimer cette équipe ?</DialogTitle>
        <DialogContent>
          <DialogContentText>Cette action supprimera définitivement l'équipe sélectionnée.</DialogContentText>
        </DialogContent>
        <DialogActions sx={{ flexWrap: "wrap", p: 2 }}>
          <Button onClick={() => setConfirmDelete(false)} sx={{ minHeight: 48 }}>Annuler</Button>
          <Button color="error" onClick={deleteTeam} sx={{ minHeight: 48 }}>Supprimer</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={pokemonToRemove !== null}
        onClose={() => setPokemonToRemove(null)}
      >
        <DialogTitle>Retirer ce Pokémon ?</DialogTitle>

        <DialogContent>
          Voulez-vous vraiment retirer{" "}
          <strong>{pokemonToRemove?.name}</strong> de votre équipe ?
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setPokemonToRemove(null)}>
            Annuler
          </Button>

          <Button
            color="error"
            onClick={() => {
              updateTeam(members.filter((member) => member.key !== pokemonToRemove.key).map((member) => member.key));
              setPokemonToRemove(null);
            }}
          >
            Confirmer
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(copyMessage)}
        autoHideDuration={2500}
        onClose={() => setCopyMessage("")}
        message={copyMessage}
      />
    </>
  );
};

export default Team;
