
import { useState } from "react";
import { makeStyles } from '@mui/styles';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import { getColor, getTypeLabel, getImageUrl } from "../../core";
import { getPokemonDetails } from "../../core/PokemonDetails";
import QrCode from "../QrCode";

const useStyles = makeStyles(() => ({
    sheet: {
        position: "relative",
        maxWidth: 560,
        margin: "16px auto",
        borderRadius: 24,
        overflow: "hidden",
        color: "#FFFFFF",
        boxShadow: "0 10px 30px rgba(0,0,0,.25)",
        animation: "$enter .5s ease-out both",
    },
    qrButton: {
        position: "absolute",
        top: 12,
        right: 12,
        zIndex: 2,
        width: 44,
        height: 44,
        padding: 8,
        background: "rgba(255,255,255,.95)",
        boxShadow: "0 2px 8px rgba(0,0,0,.2)",
        "&:hover": {
            background: "#FFFFFF",
            transform: "scale(1.05)",
        },
    },
    qrIcon: {
        width: 28,
        height: 28,
        objectFit: "contain",
    },
    hero: {
        position: "relative",
        display: "flex",
        justifyContent: "center",
        padding: "24px 16px 8px",
        "&::before": {
            content: '""',
            position: "absolute",
            top: 24,
            width: "min(70vw, 320px)",
            height: "min(70vw, 320px)",
            borderRadius: "50%",
            background: "rgba(255,255,255,.22)",
        },
    },
    image: {
        position: "relative",
        width: "min(60vw, 300px)",
        height: "min(60vw, 300px)",
        objectFit: "contain",
        filter: "drop-shadow(0 14px 12px rgba(0,0,0,.3))",
        animation: "$float 3s ease-in-out infinite",
    },
    imageUltimates: {
        animation: "$float 3s ease-in-out infinite, $glow 2s ease-in-out infinite",
    },
    body: {
        padding: "8px 24px 16px",
        textAlign: "center",
        textShadow: "0 1px 4px rgba(0,0,0,.25)",
    },
    text: {
        marginTop: 16,
        padding: 16,
        borderRadius: 16,
        background: "rgba(0,0,0,.18)",
        textAlign: "left",
    },
    qrContent: {
        textAlign: "center",
        padding: "8px 16px 16px",
    },
    qrcode: {
        width: "min(70vw, 260px)",
        margin: "8px auto",
        "& canvas": {
            width: "100% !important",
            height: "auto !important",
        },
    },
    action: {
        display: "block",
        width: "calc(100% - 32px)",
        margin: "0 auto 16px !important",
        boxSizing: "border-box",
        color: "#FFFFFF!important",
        borderColor: "rgba(255,255,255,.7)!important",
    },
    "@keyframes enter": {
        "0%": { opacity: 0, transform: "translateY(24px) scale(.97)" },
        "100%": { opacity: 1, transform: "none" },
    },
    "@keyframes float": {
        "0%, 100%": { transform: "translateY(0)" },
        "50%": { transform: "translateY(-10px)" },
    },
    "@keyframes glow": {
        "0%, 100%": { filter: "drop-shadow(0 0 30px white)" },
        "50%": { filter: "drop-shadow(0 0 10px white)" },
    },
    "@media (prefers-reduced-motion: reduce)": {
        sheet: { animation: "none" },
        image: { animation: "none" },
    },
}));

const statusLabels = {
    caught: 'Capturé',
    view: 'Vu',
    unk: 'Inconnu',
};

const getLevelLabel = details => {
    if (details.level) {
        return `Niveau de rencontre : ${details.level}`;
    }
    if (details.minLevel && details.maxLevel) {
        return `Niveaux : ${details.minLevel}–${details.maxLevel}`;
    }
    return 'Niveau non disponible';
};

const PokemonDetails = ({ pokemon, region, variants = [], action, trainerStatsPokedex = {}, trainerVariants }) => {
    const classes = useStyles();
    const [qrOpen, setQrOpen] = useState(false);
    const details = getPokemonDetails({
        pokemon,
        trainerStatsPokedex,
        trainerVariants: trainerVariants || variants.map(({ img }) => img),
    });

    const color1 = getColor(pokemon.type1);
    const color2 = getColor(pokemon.type2);
    const textColor = "#FFFFFF";

    const value = JSON.stringify({
        id: pokemon.id,
        img: pokemon.img,
        region
    });

    const [displayText, ...displayTexts] = pokemon.displayTexts || [];
    const texts = [displayText, ...displayTexts].filter(Boolean);

    return (
        <>
            <article
                className={classes.sheet}
                style={{
                    background: `linear-gradient(45deg, ${color2} 50%, ${color1} 50%)`,
                    color: textColor
                }}
            >
                <IconButton
                    className={classes.qrButton}
                    aria-label="Afficher le code QR"
                    onClick={() => setQrOpen(true)}
                    size="large"
                >
                    <img
                        className={classes.qrIcon}
                        src="/img/pokamera.svg"
                        alt=""
                    />
                </IconButton>

                <div className={classes.hero}>
                    <img
                        className={`${classes.image} ${pokemon.mod === "ultimates" ? classes.imageUltimates : ""}`}
                        src={getImageUrl(pokemon.img)}
                        alt={pokemon.name}
                    />
                </div>

                <div className={classes.body}>
                    <Typography variant="h4" component="h2">
                        {pokemon.name}
                    </Typography>

                    {pokemon.modifier && (
                        <Typography variant="h6" component="h3">
                            {pokemon.modifier}
                        </Typography>
                    )}

                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{ justifyContent: "center", mt: 1 }}
                    >
                        {[...new Set([pokemon.type1, pokemon.type2].filter(Boolean))].map((type) => (
                            <Chip
                                key={type}
                                size="small"
                                label={getTypeLabel(type)}
                                sx={{
                                    bgcolor: "rgba(0,0,0,.3)",
                                    color: "#FFFFFF",
                                    fontWeight: 700
                                }}
                            />
                        ))}

                        {region && (
                            <Chip
                                size="small"
                                variant="outlined"
                                label={region}
                                sx={{
                                    color: "inherit",
                                    borderColor: "currentColor",
                                    textTransform: "capitalize"
                                }}
                            />
                        )}
                    </Stack>

                    <Box sx={{ mt: 2, p: 2, borderRadius: 3, background: 'rgba(0,0,0,.18)', textAlign: 'left' }}>
                        <Stack direction="row" spacing={1} useFlexGap sx={{ justifyContent: 'center', flexWrap: 'wrap' }}>
                            <Chip size="small" label={`Captures : ${details.captureCount}`} sx={{ color: '#FFFFFF', bgcolor: 'rgba(0,0,0,.3)' }} />
                            <Chip
                                size="small"
                                label={getLevelLabel(details)}
                                sx={{ color: '#FFFFFF', bgcolor: 'rgba(0,0,0,.3)' }}
                            />
                            <Chip
                                size="small"
                                label={`Variantes : ${details.caughtVariantsCount}/${details.totalVariantsCount}`}
                                sx={{ color: '#FFFFFF', bgcolor: 'rgba(0,0,0,.3)' }}
                            />
                        </Stack>

                        {details.evolutionChain.length > 0 && (
                            <Box sx={{ mt: 2 }}>
                                <Typography variant="subtitle2" fontWeight={700}>Chaîne d’évolution</Typography>
                                <Stack direction="row" spacing={0.5} useFlexGap sx={{ mt: 1, flexWrap: 'wrap' }}>
                                    {details.evolutionChain.map(entry => (
                                        <Chip
                                            key={`${entry.region || region}-${entry.id}-${entry.img}`}
                                            size="small"
                                            variant={entry.isCurrent ? 'filled' : 'outlined'}
                                            label={`${entry.name}${entry.region && entry.region !== region ? ` (${entry.region})` : ''} · ${statusLabels[entry.status] || 'Inconnu'}`}
                                            sx={{ color: '#FFFFFF', borderColor: 'rgba(255,255,255,.7)' }}
                                        />
                                    ))}
                                </Stack>
                            </Box>
                        )}

                        {details.variants.length > 0 && (
                            <Box sx={{ mt: 2 }}>
                                <Divider sx={{ borderColor: 'rgba(255,255,255,.25)', mb: 1 }} />
                                <Typography variant="subtitle2" fontWeight={700}>Variantes</Typography>
                                <List disablePadding dense>
                                    {details.variants.map(variant => (
                                        <ListItem key={variant.img} disableGutters sx={{ py: 0.25 }}>
                                            <ListItemText
                                                primary={variant.modifier || 'Variante'}
                                                secondary={variant.caught ? 'Capturée' : 'À capturer'}
                                                sx={{ color: '#FFFFFF', '& .MuiListItemText-secondary': { color: 'rgba(255,255,255,.75)' } }}
                                            />
                                        </ListItem>
                                    ))}
                                </List>
                            </Box>
                        )}
                    </Box>

                    {texts.length > 0 && (
                        <div className={classes.text}>
                            {texts.map((text, index) => (
                                <Typography
                                    key={index}
                                    variant="body1"
                                    sx={{ mt: index ? 1.5 : 0 }}
                                >
                                    {text}
                                </Typography>
                            ))}
                        </div>
                    )}
                </div>

                <Button
                    className={classes.action}
                    variant="outlined"
                    onClick={action}
                    sx={{
                        color: `${textColor} !important`,
                        borderColor: `${textColor} !important`
                    }}
                >
                    Continuer
                </Button>
            </article>

            <Dialog
                open={qrOpen}
                onClose={() => setQrOpen(false)}
                maxWidth="xs"
                fullWidth
            >
                <DialogTitle sx={{ textAlign: "center", fontWeight: 700 }}>
                    Code Pokamera
                </DialogTitle>

                <DialogContent>
                    <div className={classes.qrContent}>
                        <div className={classes.qrcode}>
                            <QrCode text={value} />
                        </div>

                        <Typography variant="body2" color="text.secondary">
                            Partage ce Pokémon à un(e) ami(e), il lui suffit
                            de passer ce code au Pokamera !
                        </Typography>
                    </div>
                </DialogContent>

                <DialogActions sx={{ justifyContent: "center", pb: 2 }}>
                    <Button
                        onClick={() => setQrOpen(false)}
                        variant="contained"
                    >
                        Fermer
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
};

export default PokemonDetails;
