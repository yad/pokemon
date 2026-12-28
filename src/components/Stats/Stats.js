import { useEffect, useMemo, useState } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { getStatsDashboard } from '../../core/Stats';
import { getTypeLabel } from '../../core/Types';
import { getImageUrl } from '../../core/Images.mjs';

const dateFormatter = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' });

const formatDuration = milliseconds => {
  const totalMinutes = Math.max(0, Math.ceil(milliseconds / 60000));
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) {
    return `${days} j ${hours} h`;
  }
  if (hours > 0) {
    return `${hours} h ${minutes} min`;
  }
  return `${minutes} min`;
};

const ProgressLine = ({ label, value, max, percent }) => (
  <Box sx={{ mt: 1 }}>
    <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between' }}>
      <Typography variant="body2">{label}</Typography>
      <Typography variant="body2" color="text.secondary">{value}/{max} · {percent} %</Typography>
    </Stack>
    <LinearProgress variant="determinate" value={percent} aria-label={`${label} : ${percent} %`} sx={{ mt: 0.5, height: 6, borderRadius: 3 }} />
  </Box>
);

const EmptyMessage = ({ children }) => (
  <Typography color="text.secondary" variant="body2" sx={{ py: 2 }}>{children}</Typography>
);

const Stats = ({ trainer, trainerStatsPokedex, trainerVariants, trainerAllCaught, settings }) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(interval);
  }, []);

  const dashboard = useMemo(() => getStatsDashboard({
    trainerStatsPokedex,
    trainerVariants,
    trainerAllCaught,
    settings,
    now,
  }), [trainerStatsPokedex, trainerVariants, trainerAllCaught, settings, now]);

  const { totalCaught, totalPokemon } = dashboard;

  return (
    <Box sx={{ py: 2, px: { xs: 1, sm: 2 } }}>
      <Typography variant="h5" component="h1" fontWeight={700} gutterBottom>
        Statistiques — {trainer}
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        {totalCaught}/{totalPokemon} espèces uniques capturées. La progression par région compte les formes régionales.
      </Typography>

      <Typography variant="h6" component="h2" gutterBottom>Progression par région</Typography>
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {dashboard.regionStats.map(region => (
          <Grid key={region.region} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Typography variant="h6" component="h3" sx={{ textTransform: 'capitalize' }}>{region.region}</Typography>
                <ProgressLine
                  label="Pokédex"
                  value={region.caughtNumber}
                  max={region.maxCaught}
                  percent={region.caughtPercent}
                />
                <Stack direction="row" spacing={0.5} useFlexGap sx={{ mt: 1.5, flexWrap: 'wrap' }}>
                  {region.types.map(type => (
                    <Chip
                      key={type.type}
                      size="small"
                      variant="outlined"
                      label={`${getTypeLabel(type.type)} ${type.caughtNumber}/${type.maxCaught}`}
                    />
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Typography variant="h6" component="h2" gutterBottom>Progression par type (espèces uniques)</Typography>
      <Grid container spacing={1} sx={{ mb: 3 }}>
        {dashboard.typeStats.map(type => (
          <Grid key={type.type} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card>
              <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
                <ProgressLine
                  label={getTypeLabel(type.type)}
                  value={type.caughtNumber}
                  max={type.maxCaught}
                  percent={type.caughtPercent}
                />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" component="h2">Captures récentes</Typography>
              {dashboard.recentCaptures.length === 0 ? (
                <EmptyMessage>Aucune capture récente enregistrée pour le moment.</EmptyMessage>
              ) : (
                <List disablePadding>
                  {dashboard.recentCaptures.map(entry => (
                    <ListItem key={`${entry.region}-${entry.uuid || entry.date}`} disableGutters>
                      {entry.img && <ListItemAvatar><Avatar variant="rounded" src={getImageUrl(entry.img)} alt="" /></ListItemAvatar>}
                      <ListItemText
                        primary={`${entry.name}${entry.modifier ? ` (${entry.modifier})` : ''}`}
                        secondary={`${entry.region} · ${dateFormatter.format(new Date(entry.date))}`}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" component="h2">Variantes rares capturées</Typography>
              {dashboard.rareVariants.length === 0 ? (
                <EmptyMessage>Aucune variante rare capturée pour le moment.</EmptyMessage>
              ) : (
                <List disablePadding>
                  {dashboard.rareVariants.map(variant => (
                    <ListItem key={`${variant.region}-${variant.img}`} disableGutters>
                      <ListItemAvatar><Avatar variant="rounded" src={getImageUrl(variant.img)} alt="" /></ListItemAvatar>
                      <ListItemText
                        primary={`${variant.name} (${variant.modifier})`}
                        secondary={`${variant.region} · ${variant.reason}`}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Typography variant="h6" component="h2" gutterBottom>Prochaine recharge des Poké Balls</Typography>
      <Card>
        <CardContent>
          <Stack spacing={1.5}>
            {dashboard.recharges.map(recharge => {
              let message = 'Prochaine recharge calculée au prochain rafraîchissement.';
              if (recharge.status === 'full') {
                message = 'Stock maximal atteint.';
              }
              if (recharge.status === 'ready') {
                message = 'Recharge disponible.';
              }
              if (recharge.status === 'waiting') {
                message = `Prochaine recharge dans ${formatDuration(recharge.nextAt - now)}.`;
              }
              return (
                <Stack key={recharge.type} direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ justifyContent: 'space-between' }}>
                  <Typography fontWeight={700}>{recharge.name} · × {recharge.quantity}</Typography>
                  <Typography color="text.secondary">{message}</Typography>
                </Stack>
              );
            })}
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Stats;
