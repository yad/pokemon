import { useEffect, useState } from 'react';
import { makeStyles } from '@mui/styles';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardMedia from '@mui/material/CardMedia';
import CardContent from '@mui/material/CardContent';
import CardActions from '@mui/material/CardActions';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import { getColor, SAFARI_REGION } from "../../core";
import { getNextEncounterDate } from "../../core/EncounterSchedule.mjs";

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

const formatCountdown = milliseconds => {
    const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const clock = [hours, minutes, seconds].map(value => String(value).padStart(2, '0')).join(':');
    return days > 0 ? `${days} j ${clock}` : clock;
};

const Character = ({ character, region, message, options, action, countdown = false }) => {
    const getCountdownWindow = () => {
        const target = getNextEncounterDate(region);
        const start = new Date(target);
        if (region === SAFARI_REGION) {
            start.setDate(start.getDate() - 1);
        } else {
            start.setMinutes(start.getMinutes() - 1);
        }
        return { startAt: start.getTime(), targetAt: target.getTime() };
    };
    const [countdownWindow, setCountdownWindow] = useState(getCountdownWindow);
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        if (!countdown) {
            return;
        }
        setCountdownWindow(getCountdownWindow());
        setNow(Date.now());
        const interval = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(interval);
    }, [countdown, region]);

    const { startAt: countdownStart, targetAt: countdownTarget } = countdownWindow;
    const countdownProgress = countdownTarget > countdownStart
        ? Math.min(100, Math.max(0, ((now - countdownStart) / (countdownTarget - countdownStart)) * 100))
        : 0;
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
                            {countdown && (
                                <div style={{ width: 'min(320px, 85%)', margin: '12px auto 0' }}>
                                    <Typography variant="h6" component="p" aria-live="polite" sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 700 }}>
                                        {now >= countdownTarget ? 'Rencontre imminente' : formatCountdown(countdownTarget - now)}
                                    </Typography>
                                    <LinearProgress
                                        variant="determinate"
                                        value={countdownProgress}
                                        aria-label="Temps avant la prochaine rencontre"
                                        sx={{ mt: 1, height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,.35)', '& .MuiLinearProgress-bar': { transition: 'transform 1s linear' } }}
                                    />
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </Button>
                {renderOptions()}
            </Grid>
        </Grid>
    );
}


export default Character;