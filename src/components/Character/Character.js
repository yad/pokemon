import { makeStyles } from '@mui/styles';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Typography from '@mui/material/Typography';
import { getColor } from "../../core";

const useStyles = makeStyles(() => ({
    grid: {
        paddingTop: "0!important",
        paddingBottom: "0!important",
    },
    button: {
        width: '100%',
    },
    card: {
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        minHeight: 0,
        color: "#FFFFFF",
        overflow: "hidden",
    },
    cardMedia: {
        backgroundSize: "contain",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        margin: "8px 16px",
        flex: "1 1 0",
        minHeight: 0,
        animation: `$bounce 2s infinite linear`,
    },
    cardContent: {
        flex: "0 0 auto",
        padding: "8px 0px 12px 0px",
    },
    "@keyframes bounce": {
        "0%": { transform: "translateY(0)" },
        "25%": { transform: "translateY(-5px)" },
        "50%": { transform: "translateY(-0px)" },
        "75%": { transform: "translateY(5px)" },
        "100%": { transform: "translateY(0)" },
    },
    cardHeader: {
        display: "inline",
        position: "absolute",
        top: "0px",
        left: "0px",
    },
    cardActions: {
        justifyContent: "space-around",
        color: "#FFFFFF",
    }
}));

const profs = {
    "default": "chen",
    "Kanto": "chen",
    "Johto": "orme",
    "Hoenn": "seko",
    "Sinnoh": "sorbier",
    "Unys": "keteleeria",
    "Kalos": "platane",
    "Alola": "euphorbe",
    "Galar": "magnolia",
    "Hisui": "laventon",
    "Paldea": "turo",
}

const Character = ({ character, region, message, options, action }) => {
    let useCharacter = character;
    if (!useCharacter) {
        const prof = profs[region] || profs.default;
        useCharacter = {
            characterCode: prof,
            characterName: `Prof. ${prof.charAt(0).toUpperCase()}${prof.slice(1)}`
        };
    }

    const classes = useStyles();
    const color1 = getColor(useCharacter.characterType);
    const color2 = getColor(useCharacter.characterType);
    const cardBg = `linear-gradient(135deg, ${color2} 50%, ${color1} 50%)`;
    const cardHeight = "100%";

    const renderOptions = () => {
        if (options) {
            return (<Card>
                <CardActions className={classes.cardActions} style={{ background: cardBg }}>
                    {options && options.map(({ label, action: optionAction }) => (
                        <Button key={label} size="medium" color="primary" style={{ color: "#FFFFFF" }} onClick={optionAction}>
                            {label}
                        </Button>
                    ))}
                </CardActions>
            </Card>);
        }

        return null;
    }


    return (
        <Grid className={classes.grid} container spacing={1} sx={{ mt: "16px", justifyContent: "center" }}>
            <Grid className={classes.grid} size={{ xs: 12, sm: 12, md: 12 }}>
                <Button className={classes.button} onClick={action}>
                    <Card className={classes.card} sx={{ background: cardBg, height: cardHeight }}>
                        <CardMedia
                            className={classes.cardMedia}
                            image={`img/characters/${useCharacter.characterCode}.webp`}
                            title=""
                            alt=""
                            style={{ backgroundSize: "contain" }}
                        />
                        <CardContent className={classes.cardContent}>
                            <Typography variant="h6" color="textPrimary" style={{ color: "#FFFFFF" }} component="h3">
                                {useCharacter.characterName}
                            </Typography>
                            <Typography variant="body2" color="textSecondary" style={{ color: "#FFFFFF" }} component="p">
                                {message}
                            </Typography>
                        </CardContent>
                    </Card>
                </Button>
                {renderOptions()}
            </Grid>
        </Grid>
    );
}


export default Character;