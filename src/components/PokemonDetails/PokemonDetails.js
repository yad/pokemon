import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Grid from '@material-ui/core/Grid';
import Button from '@material-ui/core/Button';
import Card from '@material-ui/core/Card';
import CardMedia from '@material-ui/core/CardMedia';
import CardContent from '@material-ui/core/CardContent';
import Typography from '@material-ui/core/Typography';
import { getColor } from "../../core";
import QrCode from "../QrCode"

const buildCard = (type1, type2) => {
    const color1 = getColor(type1);
    const color2 = getColor(type2);
    return {
        display: 'flex',
        flexDirection: 'column',
        width: "100%",
        color: "#FFFFFF",
        height: "87vh",
        background: `linear-gradient(45deg, ${color2} 50%, ${color1} 50%)`,
    }
};

const useStyles = (pokemon, variants) => makeStyles(() => ({
    grid: {
        marginTop: 5,
        padding: "0!important",
    },
    button: {
        width: '100%',
    },
    card: ({ type1, type2 }) => buildCard(type1, type2),
    ...variants.reduce((acc, curr, index) => {
        acc[`card${index}`] = buildCard(curr.type1, curr.type2);
        return acc;
    }, {}),
    cardQrCode: ({ type1, type2 }) => {
        const color1 = getColor(type1);
        const color2 = getColor(type2);
        return {
            display: 'flex',
            flexDirection: 'column',
            width: "100%",
            color: "#FFFFFF",
            height: "87vh",
            background: `linear-gradient(135deg, ${color2} 50%, ${color1} 50%)`,
            alignItems: "center",
        }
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
}))(pokemon);

const PokemonDetails = ({ pokemon, variants, region, action }) => {
    const useVariants = variants.filter(({ img }) => img !== pokemon.img);

    const classes = useStyles(pokemon, useVariants);

    const value = JSON.stringify({
        id: pokemon.id,
        region
    });

    return (
        <Grid className={classes.grid} container spacing={4}>
            <Grid item className={classes.grid} xs={12} sm={12} md={12}>
                <Button className={classes.button} onClick={action}>
                    <Card className={classes.card}>
                        <CardMedia
                            className={classes[`cardMedia${pokemon.mod === "ultimates" ? "Ultimates" : ""}`]}
                            image={pokemon.img}
                            title=""
                            alt=""
                        />
                        <CardContent className={classes.cardContent}>
                            <Typography variant="h4" component="h2">
                                {pokemon.name}
                            </Typography>
                            <Typography variant="body1" component="h3" className={classes.typographyBody}>
                                {pokemon.displayText}
                            </Typography>
                        </CardContent>
                    </Card>
                </Button>
                {useVariants.map((variant, index) => (
                    <Button key={variant.img} className={classes.button} onClick={action}>
                        <Card className={classes[`card${index}`]}>
                            <CardMedia
                                className={classes[`cardMedia${variant.mod === "ultimates" ? "Ultimates" : ""}`]}
                                image={variant.img}
                                title=""
                                alt=""
                            />
                            <CardContent className={classes.cardContent}>
                                <Typography variant="h4" component="h2">
                                    {variant.name}
                                </Typography>
                                <Typography variant="body1" component="h3" className={classes.typographyBody}>
                                    {pokemon.displayText}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Button>))
                }
                <Button className={classes.button} onClick={action}>
                    <Card className={classes.cardQrCode}>
                        <CardContent>
                            <Typography variant="h4" component="h2">
                                Code Pokamera
                            </Typography>
                        </CardContent>
                        <QrCode className={classes.qrcode} text={value}></QrCode>
                        <CardContent>
                            <Typography variant="body1" component="h3" className={classes.typographyBody}>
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