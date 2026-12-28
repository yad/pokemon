
import { useState } from 'react';
import { makeStyles } from '@mui/styles';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { Scanner } from '@yudiel/react-qr-scanner';

const useStyles = makeStyles(() => ({
    grid: {
        paddingTop: "0!important",
        paddingBottom: "0!important",
        height: "100%",
        minHeight: 0,
    },
    card: {
        display: 'flex',
        flexDirection: 'column',
        width: "100%",
        height: "100%",
        minHeight: 0,
        boxSizing: "border-box",
        color: "#FFFFFF",
        backgroundColor: "#CC0000",
        alignItems: "center",
        overflow: "hidden",
    },
    cardContent: {
        flexShrink: 0,
        padding: "12px 0!important",
        textAlign: "center",
    },
    scanner: {
        flex: "1 1 auto",
        minHeight: 0,
        width: "80%",
        maxWidth: "450px",
        overflow: "hidden",
    },
    typographyBody: {
        margin: "12px 24px",
    }
}));

const Pokamera = ({onScan}) => {
  const classes = useStyles();
  const [error, setError] = useState(null);

  const handleScan = (detectedCodes) => {
    const rawValue = detectedCodes?.[0]?.rawValue;
    if (!rawValue) {
      return;
    }

    try {
      const { id, region, ...props } = JSON.parse(rawValue);
      if (!id || !region) {
        throw new Error('Code QR incomplet');
      }
      setError(null);
      onScan(id, region, props);
    } catch (scanError) {
      setError('Code QR invalide ou Pokémon introuvable.');
      console.error(scanError);
    }
  };

  const handleError = (err) => {
    setError(err?.message || 'Erreur caméra');
    console.error(err);
  };

  return (
    <Grid
      className={classes.grid}
      container
      spacing={0}
      sx={{ justifyContent: "center", alignContent: "stretch" }}
    >
      <Grid
        className={classes.grid}
        size={{ xs: 12, sm: 12, md: 12 }}
      >
        <Card className={classes.card} elevation={0}>
          <CardContent className={classes.cardContent}>
            <Typography variant="h4" component="h2">
              Pokamera
            </Typography>
          </CardContent>

          <div className={classes.scanner}>
            <Scanner
              onScan={handleScan}
              onError={handleError}
              constraints={{ facingMode: "environment" }}
              styles={{
                container: {
                  width: "100%",
                  height: "100%",
                  maxWidth: "450px",
                },
              }}
            />
          </div>

          <CardContent className={classes.cardContent}>
            <Typography
              variant="body1"
              component="h3"
              className={classes.typographyBody}
            >
              {error || "Utilise ta caméra pour obtenir des Pokémon !"}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

export default Pokamera;
