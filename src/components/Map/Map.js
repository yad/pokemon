import { makeStyles } from '@mui/styles';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { SAFARI_REGION } from "../../core";

const useStyles = makeStyles(() => ({
    grid: {
        paddingTop: "0!important",
        paddingBottom: "0!important",
        textAlign: "center"
    },
    button: {
        width: '100%',
    },
    card: {
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
    },
    cardMedia: {
        backgroundSize: "cover",
        backgroundPosition: "center",
        width: "327px",
        height: "200px",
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
}));

const Map = ({regions, action}) => {
  const classes = useStyles();

  return (
    <Grid className={classes.grid} container spacing={1} sx={{ mt: "16px", justifyContent: "center" }}>
      {regions.map((region) => (
        <Grid key={region} className={classes.grid} size={{ xs: 12, sm: 6 }}>
            <Button className={classes.button} onClick={() => action(region)}>
                <Card className={classes.card}>
                    <CardMedia
                        component="img"
                        image={`img/maps/${region === SAFARI_REGION ? "kanto" : region.toLowerCase()}.webp`}
                        alt={region}
                        sx={{ objectFit: "cover", height: "200px", width: "100%" }}
                    />
                    <CardContent className={classes.cardContent}>
                        <Typography gutterBottom variant="h5" component="h2">
                            {region}
                        </Typography>
                    </CardContent>
                </Card>
            </Button>
        </Grid>
      ))}
    </Grid>
  );
}


export default Map;