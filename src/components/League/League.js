import { useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import Footer from '../Footer';
import {
  decodeTeam,
  getImageUrl,
  getLeagueChallenge,
  isLeagueChallengeValid,
  capitalizeFirstLetter,
  getSave,
  getLastSaveProfile,
  hasSaveProfile,
  getLeagueProgress,
} from '../../core';

const getResultColor = result => {
  if (result === 'win') {
    return 'success';
  }
  if (result === 'draw') {
    return 'warning';
  }
  return 'error';
};

const getResultLabel = result => {
  if (result === 'win') {
    return 'Victoire';
  }
  if (result === 'draw') {
    return 'Égalité';
  }
  return 'Défaite';
};

const getStartLabel = (isComplete, unlockedIndex) => {
  if (isComplete) {
    return 'Rejouer la Ligue';
  }
  if (unlockedIndex > 0) {
    return 'Continuer le défi de la Ligue';
  }
  return 'Commencer le défi de la Ligue';
};

const OpponentCard = ({ opponent, index, valid, unlocked, result, onStart }) => (
  <Card sx={{ display: 'flex', mb: 1.5, minHeight: 116, opacity: unlocked ? 1 : 0.65 }}>
    <CardMedia
      component="img"
      image={getImageUrl(`/img/characters/${opponent.character}.webp`)}
      alt={capitalizeFirstLetter(opponent.name)}
      sx={{ width: 104, flexShrink: 0, objectFit: 'contain', p: 1, bgcolor: 'rgba(0, 0, 0, 0.06)' }}
    />
    <CardContent sx={{ flex: 1, minWidth: 0, '&:last-child': { pb: 1.5 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 0.5 }}>
        <Typography variant="h6" component="h2">
          {capitalizeFirstLetter(opponent.name)}
          {opponent.teamLabel && ` — ${opponent.teamLabel}`}
        </Typography>
        <Chip size="small" label={opponent.role} />
        {result && (
          <Chip
            size="small"
            color={getResultColor(result)}
            label={getResultLabel(result)}
          />
        )}
        {!unlocked && <Chip size="small" label="Verrouillé" />}
      </Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        {opponent.team.map(({ name }) => name).join(' · ')}
        {opponent.missing.length > 0 && ` · Manquant : ${opponent.missing.join(', ')}`}
      </Typography>
      <Button size="small" variant="outlined" disabled={!valid || !unlocked} onClick={() => onStart(index)}>
        {unlocked ? `Affronter ${capitalizeFirstLetter(opponent.name)}` : 'Adversaire verrouillé'}
      </Button>
    </CardContent>
  </Card>
);

const League = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const region = params.get('region') || '';
  const challengerParam = params.get('c');
  const challenger = useMemo(() => decodeTeam(challengerParam), [challengerParam]);
  const challenge = useMemo(() => getLeagueChallenge(region), [region]);
  const valid = isLeagueChallengeValid(challenge);
  const teamName = params.get('n') || 'Équipe du dresseur';
  const localTrainer = useMemo(() => getLastSaveProfile(), []);
  const progressTrainer = challenger?.trainer && hasSaveProfile(challenger.trainer) ? challenger.trainer : localTrainer;
  const localSave = useMemo(() => (
    hasSaveProfile(progressTrainer) ? getSave(progressTrainer) : null
  ), [progressTrainer]);
  const progress = useMemo(() => getLeagueProgress(
    localSave?.settings || {},
    region,
    challengerParam || 'default',
  ), [localSave, region, challengerParam]);
  const unlockedIndex = challenge?.length
    ? Math.min(progress.unlockedIndex, challenge.length - 1)
    : 0;
  const isComplete = Boolean(challenge?.length && progress.unlockedIndex >= challenge.length);

  const start = (index = unlockedIndex) => {
    if (!valid || index > unlockedIndex || index < 0 || index >= challenge.length) {
      return;
    }
    const battleParams = new URLSearchParams({
      c: challengerParam,
      n: teamName,
      ligue: region,
      ligueIndex: String(index),
    });
    navigate(`/battle?${battleParams}`);
  };

  const renderMessage = (message) => (
    <Box sx={{ textAlign: 'center', py: 4 }}>
      <Typography variant="h5" gutterBottom>{message}</Typography>
      <Button variant="outlined" onClick={() => navigate('/')}>Retour à l'accueil</Button>
    </Box>
  );

  const renderContent = () => {
    if (!challenger) {
      return renderMessage('Lien de combat invalide.');
    }
    if (!challenge) {
      return renderMessage(`La Ligue de ${region || 'cette région'} n'est pas disponible.`);
    }
    return (
      <>
        <Typography variant="h4" component="h1" gutterBottom>Ligue Pokémon — {region}</Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          {capitalizeFirstLetter(challenger.trainer)} · {teamName} · {challenge.length} adversaire{challenge.length > 1 ? 's' : ''}
        </Typography>
        {!valid && (
          <Typography color="error" sx={{ mb: 2 }}>
            Certaines équipes contiennent des Pokémon absents du Pokédex régional et ne peuvent pas être utilisées dans le pokebattle.
          </Typography>
        )}
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Règle de progression : chaque adversaire doit être vaincu pour débloquer le suivant. En cas de défaite ou d’égalité, rejoue le même adversaire.
        </Typography>
        <Button
          fullWidth
          variant="contained"
          size="large"
          disabled={!valid}
          onClick={() => start(isComplete ? 0 : unlockedIndex)}
          sx={{ mb: 2, minHeight: 52 }}
        >
          {getStartLabel(isComplete, unlockedIndex)}
        </Button>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Les adversaires sont affrontés dans l’ordre. Les résultats sont conservés sur ce profil et cet appareil.
        </Typography>
        {challenge.map((opponent, index) => (
          <OpponentCard
            key={`${opponent.character}-${index}`}
            opponent={opponent}
            index={index}
            valid={valid}
            unlocked={index <= unlockedIndex || isComplete}
            result={progress.results[index]}
            onStart={start}
          />
        ))}
      </>
    );
  };

  return (
    <div className="app-shell">
      <AppBar position="fixed" sx={{ backgroundColor: '#CC0000' }}>
        <Toolbar>
          <Button color="inherit" onClick={() => navigate(-1)} sx={{ mr: 'auto' }}>Retour</Button>
          <Typography fontWeight={800}>Ligue Pokémon</Typography>
        </Toolbar>
      </AppBar>
      <Container maxWidth="md" component="main" sx={{ pt: '88px', pb: '72px' }}>
        {renderContent()}
      </Container>
      <Footer mode="status" text={challenger && challenge ? `Ligue ${capitalizeFirstLetter(region)} · ${capitalizeFirstLetter(challenger.trainer)}` : 'Ligue Pokémon'} textTransform="none" />
    </div>
  );
};

export default League;
