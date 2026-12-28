import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import { SAFARI_REGION } from '../../core/Safari';

const Map = ({ regions = [], entries, action }) => {
  const regionEntries = entries || regions.map(region => ({
    region,
    unlocked: true,
    caughtNumber: 0,
    maxCaught: 0,
    caughtPercent: 0,
  }));

  return (
    <Grid container spacing={2} sx={{ mt: '8px', justifyContent: 'center', px: { xs: 1, sm: 2 }, pb: 2 }}>
      {regionEntries.map(entry => {
        const imageRegion = entry.region === SAFARI_REGION ? 'kanto' : entry.region.toLowerCase();
        return (
          <Grid key={entry.region} size={{ xs: 12, sm: 6 }}>
            <Button
              fullWidth
              aria-disabled={!entry.unlocked}
              onClick={() => entry.unlocked && action(entry.region)}
              aria-label={entry.unlocked
                ? `Ouvrir la région ${entry.region}`
                : `${entry.region}, région verrouillée. ${entry.lockReason || ''}`}
              sx={{ textAlign: 'left', p: 0, display: 'block' }}
            >
              <Card sx={{
                height: '100%',
                opacity: entry.unlocked ? 1 : 0.72,
                filter: entry.unlocked ? 'none' : 'grayscale(0.65)',
              }}>
                <CardMedia
                  component="img"
                  image={`img/maps/${imageRegion}.webp`}
                  alt={entry.region}
                  sx={{ objectFit: 'cover', height: 180, width: '100%' }}
                />
                <CardContent>
                  <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h5" component="h2" sx={{ textTransform: 'capitalize' }}>{entry.region}</Typography>
                    <Chip size="small" color={entry.unlocked ? 'success' : 'default'} label={entry.unlocked ? 'Débloquée' : 'Verrouillée'} />
                  </Stack>
                  <Box sx={{ mt: 1.5 }}>
                    <Stack direction="row" spacing={1} sx={{ justifyContent: 'space-between' }}>
                      <Typography variant="body2">Progression</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {entry.caughtNumber || 0}/{entry.maxCaught || 0} · {entry.caughtPercent || 0} %
                      </Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={entry.caughtPercent || 0}
                      aria-label={`Progression de ${entry.region}`}
                      sx={{ mt: 0.5, height: 6, borderRadius: 3 }}
                    />
                  </Box>
                  {!entry.unlocked && entry.lockReason && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                      {entry.lockReason}
                    </Typography>
                  )}
                  {entry.safariRegionProgress && (
                    <Stack spacing={0.5} sx={{ mt: 1.5 }}>
                      {entry.safariRegionProgress.map(region => (
                        <Typography key={region.region} variant="caption" color="text.secondary">
                          {region.region} : {region.caughtForms}/{region.maxForms} variantes ({region.caughtPercent} %)
                        </Typography>
                      ))}
                    </Stack>
                  )}
                </CardContent>
              </Card>
            </Button>
          </Grid>
        );
      })}
    </Grid>
  );
};

export default Map;
