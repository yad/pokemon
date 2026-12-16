import { makeStyles } from '@mui/styles';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import { getColor } from "../../core";
import QrCode from "../QrCode"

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
        height: "87vh",
    },
    cardQrCode: {
        display: 'flex',
        flexDirection: 'column',
        width: "100%",
        color: "#FFFFFF",
        height: "87vh",
        alignItems: "center",
    },
    cardMedia: {
        backgroundSize: "contain",
        backgroundPosition: "top",
        margin: "16px",
        height: "60vh",
        animation: "$bounce 2s infinite linear"
    },
    cardMediaUltimates: {
        backgroundSize: "contain",
        backgroundPosition: "top",
        margin: "16px",
        height: "60vh",
        animation: "$bounce 2s infinite linear, $shadow 2s infinite linear"
    },
    qrcode: {
        position: "relative",
        flexGrow: 1,
        padding: "16px 0px 0px 0px",
        width: "50%",
        height: "50%",
    },
    "@keyframes bounce": {
        "0%": { transform: "translateY(0)" },
        "25%": { transform: "translateY(-5px)" },
        "50%": { transform: "translateY(-0px)" },
        "75%": { transform: "translateY(5px)" },
        "100%": { transform: "translateY(0)" },
    },
    "@keyframes shadow": {
        "0%": { filter: "drop-shadow(0 0 30px white)" },
        "50%": { filter: "drop-shadow(0 0 10px white)" },
        "100%": { filter: "drop-shadow(0 0 30px white)" },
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

const PokemonDetails = ({ pokemon, region, action }) => {
    const classes = useStyles();
    const color1 = getColor(pokemon.type1);
    const color2 = getColor(pokemon.type2);
    const cardBg = `linear-gradient(45deg, ${color2} 50%, ${color1} 50%)`;
    const cardQrBg = `linear-gradient(135deg, ${color2} 50%, ${color1} 50%)`;

    const value = JSON.stringify({
        id: pokemon.id,
        img: pokemon.img,
        region
    });

    const [displayText, ...displayTexts] = pokemon.displayTexts;

    return (
        <Grid className={classes.grid} container spacing={1} sx={{ mt: "16px", justifyContent: "center" }}>
            <Grid className={classes.grid} size={{ xs: 12, sm: 12, md: 12 }}>
                <Button className={classes.button} onClick={action}>
                    <Card className={classes.card} sx={{ background: cardBg, color: "#FFFFFF" }}>
                        <CardMedia
                            className={classes[`cardMedia${pokemon.mod === "ultimates" ? "Ultimates" : ""}`]}
                            image={pokemon.img}
                            title=""
                            alt=""
                            style={{ backgroundSize: "contain" }}
                        />
                        <CardContent className={classes.cardContent}>
                            <Typography variant="h4" component="h2" color="inherit">
                                {pokemon.name}
                            </Typography>
                            <Typography variant="h5" component="h3" color="inherit">
                                {pokemon.modifier}
                            </Typography>
                            <Typography variant="body1" component="h3" className={classes.typographyBody} color="inherit">
                                {displayText}
                            </Typography>
                        </CardContent>
                    </Card>
                </Button>
                <Button className={classes.button} onClick={action}>
                    <Card className={classes.card} sx={{ background: cardBg, color: "#FFFFFF" }}>
                        <CardContent className={classes.cardContent}>
                            {displayTexts.map((text, index) => (
                                <Typography key={index} variant="body1" component="h3" className={classes.typographyBody} color="inherit">
                                    {text}
                                </Typography>
                            ))}
                        </CardContent>
                    </Card>
                </Button>
                <Button className={classes.button} onClick={action}>
                    <Card className={classes.cardQrCode} sx={{ background: cardQrBg, color: "#FFFFFF" }}>
                        <CardContent>
                            <Typography variant="h4" component="h2" color="inherit">
                                Code Pokamera
                            </Typography>
                        </CardContent>
                        <QrCode className={classes.qrcode} text={value}></QrCode>
                        <CardContent>
                            <Typography variant="body1" component="h3" className={classes.typographyBody} color="inherit">
                                Partage ce Pokémon à un(e) ami(e), il lui suffit de passer ce code au Pokamera !
                            </Typography>
                        </CardContent>
                    </Card>
                </Button>
            </Grid>
        </Grid>
    );
}


export default PokemonDetails;