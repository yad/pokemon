import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Grid from '@material-ui/core/Grid';
import Button from '@material-ui/core/Button';
import Card from '@material-ui/core/Card';
import CardContent from '@material-ui/core/CardContent';
import Typography from '@material-ui/core/Typography';
import QrReader from 'react-qr-scanner'

const useStyles = makeStyles(() => ({
    grid: {
        marginTop: 5,
        padding: "0!important",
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
    cardHeader: {
        display: "inline",
        position: "absolute",
        top: "0px",
        left: "0px",
    },
    typographyBody: {
        margin: "35px"
    }
}));


const Pokamera = () => {
  const classes = useStyles();

  const [state, setState] = React.useState({
    delay: 100,
    facingMode: "environment",
    result: 'No result',
  });

  const handleScan = (data) => {
    if (data) {
      const {text} = data;
      if (text) {
        setState({
          result: text
        });
      }
    }
  }
  const handleError = (err) => {
    console.error(err);
  };

  const previewStyle = {
    height: 240,
    width: "80%",
    maxWidth: "450px"
  }

  return (
    <Grid className={classes.grid} container spacing={4}>
        <Grid item className={classes.grid} xs={12} sm={12} md={12}>
            <Button className={classes.button}>
                <Card className={classes.card}>
                  <CardContent>
                    <Typography variant="h4" component="h2">
                      Pokamera
                    </Typography>
                  </CardContent>
                  <QrReader
                    delay={state.delay}
                    style={previewStyle}
                    onError={handleError}
                    onScan={handleScan}
                    facingMode={state.facingMode}
                  />
                  <p>{state.result}</p>
                  <CardContent>
                    <Typography variant="body1" component="h3" className={classes.typographyBody}>
                      Utilise la caméra de ton téléphone pour obtenir des Pokémon !
                    </Typography>
                  </CardContent>
                </Card>
            </Button>
        </Grid>
    </Grid>
  );
};

export default Pokamera;
