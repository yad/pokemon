import { styled } from '@mui/material/styles';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Fab from '@mui/material/Fab';
import Typography from '@mui/material/Typography';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';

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

const renderNavigation = (items, value) => (
    <BottomNavigation
        showLabels
        value={value}
        onChange={(event, newValue) => {
            const item = items.find((entry) => entry.value === newValue);
            if (item?.action) {
                item.action();
            }
        }}
        sx={{
            height: 64,
            backgroundColor: "#CC0000",
            "& .MuiBottomNavigationAction-root": {
                color: "rgba(255,255,255,.7)",
            },
            "& .MuiBottomNavigationAction-root.Mui-selected": {
                color: "#FFFFFF",
            },
            "& .MuiBottomNavigationAction-label": {
                color: "#FFFFFF",
            },
        }}
    >
        {items.map(({ value: itemValue, label }) => (
            <BottomNavigationAction key={itemValue} value={itemValue} label={label} />
        ))}
    </BottomNavigation>
);

const Footer = ({
    mode = "status",
    items,
    value,
    first = {},
    prev = {},
    center = {},
    next = {},
    last = {},
    text = "",
    textTransform = "capitalize"
}) => (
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
        {mode === "navigation" && items ? renderNavigation(items, value) : (
            <Toolbar>
                {renderButton(first)}
                {renderButton(prev)}
                {renderButton(center)}
                <Typography style={{ textTransform, margin: "auto", display: "block", color: "#FFFFFF" }} variant="h6" color="inherit" noWrap>
                    {text}
                </Typography>
                {renderButton(next)}
                {renderButton(last)}
            </Toolbar>
        )}
    </AppBar>
);


export default Footer;
