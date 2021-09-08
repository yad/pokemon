import React, {useRef} from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Grid from '@material-ui/core/Grid';
import Button from '@material-ui/core/Button';
import Card from '@material-ui/core/Card';
import CardContent from '@material-ui/core/CardContent';
import Typography from '@material-ui/core/Typography';
import QrReader from 'modern-react-qr-reader'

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


const Pokamera = ({onScan}) => {
  const classes = useStyles();

  const [state, setState] = React.useState({
    delay: 100,
    facingMode: "environment",
    result: 'No result',
  });

  const [legacyMode, setLegacyMode] = React.useState(false);

  navigator.mediaDevices.enumerateDevices().then((devices) => {
    const videoDevices = devices.filter(device => device.kind === 'videoinput');
    if (videoDevices < 1) {
      setLegacyMode(true);
    }
  });

  const handleScan = (data) => {
    if (data) {
      const {id, region, uuids} = JSON.parse(data);
      if (id && region && uuids) {
        setState(data);
        onScan(id, region, uuids);
      }
    }
  };

  const handleError = (err) => {
    console.error(err);
  };

  const previewStyle = {
    width: "80%",
    maxWidth: "450px"
  }

  const qrReader = useRef(null);

  const openImageDialog = () => {
    if (legacyMode && qrReader && qrReader.current) {
      qrReader.current.openImageDialog();
    }
  };

  const renderHelp = () => {
    if (legacyMode) {
      return (
        <Typography variant="body1" component="h3" className={classes.typographyBody}>
          Pas de caméra ? Ce n&apos;est pas grave clique ici pour charger une image !
        </Typography>
      );
    }

    return (
      <Typography variant="body1" component="h3" className={classes.typographyBody}>
        Utilise ta caméra pour obtenir des Pokémon !
      </Typography>
    );
  }

  return (
    <Grid className={classes.grid} container spacing={4}>
        <Grid item className={classes.grid} xs={12} sm={12} md={12}>
            <Button className={classes.button} onClick={openImageDialog}>
                <Card className={classes.card}>
                  <CardContent>
                    <Typography variant="h4" component="h2">
                      Pokamera
                    </Typography>
                  </CardContent>
                  <QrReader
                    ref={qrReader}
                    delay={state.delay}
                    style={previewStyle}
                    onError={handleError}
                    onScan={handleScan}
                    facingMode={state.facingMode}
                    legacyMode={legacyMode}
                  />
                  <CardContent>
                    {renderHelp()}
                  </CardContent>
                </Card>
            </Button>
        </Grid>
    </Grid>
  );
};

export default Pokamera;
