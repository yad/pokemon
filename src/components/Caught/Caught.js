import { makeStyles } from '@mui/styles';
import { styled } from '@mui/material/styles';
import Alert from '@mui/material/Alert';
import Fab from '@mui/material/Fab';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

import { getColor, getImageUrl, SAFARI_REGION } from "../../core";

const StyledFab = styled(Fab)({
  width: '100%',
  minHeight: 76,
  height: 'auto',
  justifyContent: 'flex-start',
  gap: 12,
  padding: '8px 14px',
  borderRadius: 16,
  color: 'white',
  backgroundColor: 'rgba(255,255,255,.14)',
  boxShadow: '0 4px 12px rgba(0,0,0,.18)',
  transition: 'transform .2s ease, background-color .2s ease',
  '&:hover': {
    transform: 'translateY(-3px)',
    backgroundColor: 'rgba(255,255,255,.24)',
  },
  '&.Mui-disabled': {
    color: 'rgba(255,255,255,.5)',
    backgroundColor: 'rgba(0,0,0,.12)',
  },
});

const renderButton = (pokeball, amount, rate, action, classes) => {
  const numericRate = Number(rate) || 0;
  const unavailable = !amount;
  const impossible = numericRate <= 0;
  const disabled = unavailable || impossible;
  let reason = 'tentative disponible';
  if (unavailable) {
    reason = 'Poké Ball indisponible';
  } else if (impossible) {
    reason = 'tentative impossible, taux de capture à zéro';
  }

  return (
    <StyledFab
      key={pokeball.type}
      color="inherit"
      aria-label={`${pokeball.name}, ${amount || 0} disponible(s), taux de capture ${numericRate} %, ${reason}`}
      disabled={disabled}
      onClick={() => action(pokeball)}
      title={impossible && !unavailable ? 'Ce Pokémon est trop supérieur en niveau pour cette Poké Ball.' : null}
    >
      <img
        src={`/img/${pokeball.type}.svg`}
        alt=""
        aria-hidden="true"
        style={{ width: 52, height: 52, flex: '0 0 auto', filter: disabled ? 'grayscale(100%)' : '' }}
      />
      <span className={classes.ballInfo}>
        <span className={classes.ballName}>{pokeball.name}</span>
        <span className={classes.ballAmount}>
          {amount ? `x ${amount} · ${numericRate} %${impossible ? ' · Impossible' : ''}` : `Indisponible · ${numericRate} %`}
        </span>
      </span>
    </StyledFab>
  );
};

const useStyles = makeStyles(() => ({
  wrapper: {
    position: "fixed",
    top: 64,
    bottom: 0,
    left: 0,
    right: 0,
    display: 'flex',
    flexDirection: 'column',
    overflowY: 'auto',
    color: 'white',
    zIndex: 1,
  },
  battlefield: {
    position: 'relative',
    flex: '1 0 44%',
    minHeight: 250,
    boxSizing: 'border-box',
    paddingTop: 84,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    '&::before': {
      content: '""',
      position: 'absolute',
      width: 'min(70vw, 440px)',
      height: 'min(70vw, 440px)',
      borderRadius: '50%',
      background: 'rgba(255,255,255,.2)',
      filter: 'blur(3px)',
    },
  },
  title: {
    position: 'absolute',
    top: 20,
    left: 16,
    right: 16,
    textAlign: 'center',
    color: '#FFFFFF',
    textShadow: '0 2px 8px rgba(0,0,0,.45)',
  },
  pokemon: {
    position: 'relative',
    zIndex: 1,
    width: 'min(42vw, 270px)',
    height: 'min(42vw, 270px)',
    objectFit: 'contain',
    filter: 'drop-shadow(0 16px 14px rgba(0,0,0,.28))',
    animation: '$float 3s ease-in-out infinite',
  },
  controls: {
    flex: '0 0 48%',
    minHeight: 300,
    boxSizing: 'border-box',
    padding: '18px 24px max(16px, env(safe-area-inset-bottom))',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 12,
    background: 'linear-gradient(160deg, #d71920, #a90008)',
    borderRadius: 0,
    boxShadow: '0 -8px 24px rgba(0,0,0,.2)',
  },
  ballGrid: {
    width: '100%',
    maxWidth: 520,
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: 12,
  },
  ballInfo: {
    minWidth: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 4,
    textTransform: 'none',
  },
  ballName: {
    fontSize: '1rem',
    fontWeight: 700,
    lineHeight: 1.2,
  },
  ballAmount: {
    fontSize: '.875rem',
    opacity: 0.85,
  },
  fleeButton: {
    width: '100%',
    maxWidth: 520,
    minHeight: 44,
    borderColor: 'rgba(255,255,255,.65)!important',
    color: 'white!important',
    '&:hover': {
      borderColor: 'white!important',
      backgroundColor: 'rgba(255,255,255,.1)!important',
    },
  },
  '@keyframes float': {
    '0%, 100%': { transform: 'translateY(0)' },
    '50%': { transform: 'translateY(-12px)' },
  },
  '@media (max-width: 600px)': {
    wrapper: {
      top: 56,
    },
    controls: {
      padding: '16px 16px max(14px, env(safe-area-inset-bottom))',
      gap: 10,
    },
    ballGrid: { gap: 8 },
    ballName: { fontSize: '.9rem' },
    ballAmount: { fontSize: '.8rem' },
  },
  '@media (prefers-reduced-motion: reduce)': {
    pokemon: { animation: 'none' },
  },
}));

const Caught = ({ pokemon, pokeballs, settings, rates, action, onFlee, error }) => {
  const color1 = getColor(pokemon.type1);
  const color2 = getColor(pokemon.type2);
  const classes = useStyles();

  return (
    <div className={classes.wrapper}>
      <section
        className={classes.battlefield}
        style={{ background: `linear-gradient(45deg, ${color2} 50%, ${color1} 50%)` }}
        aria-label={`Rencontre avec ${pokemon.name}`}
      >
        <div className={classes.title}>
          <Typography variant="overline" component="p">Un Pokémon sauvage apparaît !</Typography>
          <Typography variant="h5" component="h1" fontWeight={700}>
            {pokemon.name}{pokemon.level && pokemon.region !== SAFARI_REGION ? ` · Niv. ${pokemon.level}` : ''}
          </Typography>
        </div>
        <img className={classes.pokemon} src={getImageUrl(pokemon.img)} alt={pokemon.name} />
      </section>
      <section className={classes.controls} aria-label="Actions de capture">
        {error && <Alert severity="warning" sx={{ width: '100%', maxWidth: 520 }}>{error}</Alert>}
        <Typography variant="subtitle1" fontWeight={700}>Choisis une Poké Ball</Typography>
        <div className={classes.ballGrid}>
          {Object.entries(pokeballs).map(([type, config]) => (
            renderButton({ type, ...config }, settings[type], rates[type], ball => action(pokemon, ball), classes)
          ))}
        </div>
        <Button className={classes.fleeButton} variant="outlined" onClick={() => onFlee(pokemon)}>
          Fuir
        </Button>
      </section>
    </div>
  );
}

export default Caught;
