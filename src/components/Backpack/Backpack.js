import { useEffect, useState } from 'react';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import LinearProgress from '@mui/material/LinearProgress';
import { getNextRecharge } from '../../core/Stats';

const LOW_STOCK_THRESHOLD = 3;

const formatCountdown = milliseconds => {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (days > 0) {
    return `${days} j ${hours} h`;
  }
  if (hours > 0) {
    return `${hours} h ${minutes} min`;
  }
  if (minutes > 0) {
    return `${minutes} min ${seconds} s`;
  }
  return `${seconds} s`;
};

const getStockInfo = quantity => {
  if (quantity === '∞' || Number(quantity) >= 100) {
    return { label: null, color: 'primary', low: false, empty: false, full: true };
  }
  const numericQuantity = Number(quantity) || 0;
  if (numericQuantity === 0) {
    return { label: 'Épuisé', color: 'error', low: true, empty: true, full: false };
  }
  if (numericQuantity <= LOW_STOCK_THRESHOLD) {
    return { label: 'Stock faible', color: 'warning', low: true, empty: false, full: false };
  }
  return { label: null, color: 'primary', low: false, empty: false, full: false };
};

const getRechargeLabel = (recharge, now, full) => {
  if (full) {
    return 'Stock maximal';
  }
  if (!recharge.nextAt) {
    return 'Prochaine recharge à planifier';
  }
  if (recharge.nextAt <= now) {
    return 'Recharge disponible';
  }
  return `Prochaine recharge dans ${formatCountdown(recharge.nextAt - now)}`;
};

const Backpack = ({ items, settings = {}, pokeballs = {} }) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <Typography component="h1" variant="h5" sx={{ pt: 2, pb: 1, px: 2, fontWeight: 700 }}>
        Sac à dos
      </Typography>
      <List sx={{ pb: 2 }}>
        {items.map(item => {
          const { type, name, quantity } = item;
          const stock = getStockInfo(quantity);
          const recharge = getNextRecharge(settings, type, pokeballs[type], now);
          const rechargeLabel = getRechargeLabel(recharge, now, stock.full);
          const secondary = [stock.label, rechargeLabel].filter(Boolean).join(' · ');
          let rechargeProgress = null;
          if (recharge.status === 'ready') {
            rechargeProgress = 100;
          } else if (recharge.status === 'waiting' && recharge.timer > 0) {
            rechargeProgress = Math.min(100, Math.max(0, ((now - (recharge.nextAt - recharge.timer)) / recharge.timer) * 100));
          }
          return (
            <ListItem
              key={type}
              divider
              aria-label={`${name}, ${quantity}, ${secondary}`}
              secondaryAction={<Chip label={`× ${quantity}`} color={stock.color} />}
            >
              <ListItemAvatar>
                <Avatar src={`/img/${type}.svg`} alt="" sx={{ bgcolor: 'transparent' }} />
              </ListItemAvatar>
              <ListItemText
                primary={name}
                secondary={(
                  <Box component="span" sx={{ display: 'block' }}>
                    <Typography component="span" variant="body2" color="text.secondary">{secondary}</Typography>
                    {rechargeProgress !== null && !stock.full && (
                      <LinearProgress
                        variant="determinate"
                        value={rechargeProgress}
                        aria-label={`Recharge de ${name} : ${Math.floor(rechargeProgress)} %`}
                        sx={{ mt: 0.75, height: 5, borderRadius: 3, '& .MuiLinearProgress-bar': { transition: 'transform 1s linear' } }}
                      />
                    )}
                  </Box>
                )}
                sx={stock.empty ? { opacity: 0.65 } : {}}
              />
            </ListItem>
          );
        })}
      </List>
    </>
  );
};

export default Backpack;
