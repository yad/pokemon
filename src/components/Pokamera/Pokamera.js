import { useState } from 'react';
import { makeStyles } from '@mui/styles';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { Scanner } from '@yudiel/react-qr-scanner';

const useStyles = makeStyles(() => ({
    grid: {
        paddingTop: "0!important",
        paddingBottom: "0!important",
    },
    button: {
        width: '100%',
    },
    card: {
        display: 'flex',
        flexDirection: 'column',
        width: "100%",
        color: "#FFFFFF",
        height: "90vh",
        background: "#CC0000",
        alignItems: "center"
    },
    cardContent: {
        flexGrow: 1,
        padding: "16px 0px 0px 0px",
    },
    typographyBody: {
        margin: "35px"
    }
}));

const Pokamera = ({onScan}) => {
  const classes = useStyles();
  const [error, setError] = useState(null);

  const handleScan = (result) => {
    if (result) {
      try {
        const {id, region, ...props} = JSON.parse(result);
        if (id && region) {
          onScan(id, region, props);
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleError = (err) => {
    setError(err?.message || 'Erreur caméra');
    console.error(err);
  };

  return (
    <Grid className={classes.grid} container spacing={1} sx={{ mt: "16px", justifyContent: "center" }}>
        <Grid className={classes.grid} size={{ xs: 12, sm: 12, md: 12 }}>
            <Button className={classes.button}>
                <Card className={classes.card}>
                  <CardContent>
                    <Typography variant="h4" component="h2">
                      Pokamera
                    </Typography>
                  </CardContent>
                  <Scanner
                    onResult={handleScan}
                    onError={handleError}
                    constraints={{ facingMode: "environment" }}
                    containerStyle={{ width: "80%", maxWidth: "450px" }}
                  />
                  <CardContent>
                    {error ? (
                      <Typography variant="body1" component="h3" className={classes.typographyBody}>
                        {error}
                      </Typography>
                    ) : (
                      <Typography variant="body1" component="h3" className={classes.typographyBody}>
                        Utilise ta caméra pour obtenir des Pokémon !
                      </Typography>
                    )}
                  </CardContent>
                </Card>
            </Button>
        </Grid>
    </Grid>
  );
};

export default Pokamera;
