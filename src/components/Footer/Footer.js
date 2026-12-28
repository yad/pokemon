import { styled } from '@mui/material/styles';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Fab from '@mui/material/Fab';
import Typography from '@mui/material/Typography';

const StyledFab = styled(Fab)({
    position: 'absolute',
    zIndex: 1,
    top: -30,
    left: 0,
    right: 0,
    margin: '0 auto',
    backgroundColor: '#FFFFFF',
    color: '#CC0000',
    '&:hover': {
        backgroundColor: '#F5F5F5',
    },
});

const positions = {
    "<<": "-270px",
    "<": "-150px",
    "O": "0px",
    ">": "150px",
    ">>": "270px",
};

const tops = {
    "<<": 12,
    "<": 4,
    "O": 4,
    ">": 4,
    ">>": 12,
};

const sizes = {
    "<<": 42,
    "<": 56,
    "O": 56,
    ">": 56,
    ">>": 42,
};

const heights = {
    "<<": 30,
    "<": 40,
    "O": 40,
    ">": 40,
    ">>": 30,
};

const renderButton = ({ action, text }) => {
    if (action) {
        return (
            <StyledFab color="inherit" aria-label="next" style={{ display: "flex", alignItems: "center", justifyContent: "center", left: positions[text], top: tops[text], width: sizes[text], height: sizes[text] }} onClick={() => action()}>
                <span style={{ color: "#CC0000", fontSize: heights[text] * 0.5, lineHeight: 1, display: "flex", alignItems: "center" }}>{text}</span>
            </StyledFab>
        );
    }

    return null;
};

const Footer = ({
    mode = "navigation",
    first = {},
    prev = {},
    center = {},
    next = {},
    last = {},
    text = "",
    textTransform = "capitalize"
}) => {
    const isNavigation = mode === "navigation";

    return (
        <AppBar
            position="fixed"
            color="inherit"
            style={{
                top: 'auto',
                bottom: 0,
                backgroundColor: "#CC0000",
                color: "#FFFFFF",
                height: 64,
                zIndex: 1100
            }}
        >
            <Toolbar>
                {isNavigation && renderButton(first)}
                {isNavigation && renderButton(prev)}
                {isNavigation && renderButton(center)}
                <Typography style={{ textTransform, margin: "auto", display: "block", color: "#FFFFFF" }} variant="h6" color="inherit" noWrap>
                    {text}
                </Typography>
                {isNavigation && renderButton(next)}
                {isNavigation && renderButton(last)}
            </Toolbar>
        </AppBar>
    );
};


export default Footer;
