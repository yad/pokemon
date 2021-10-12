import React from 'react';
import { styled } from '@material-ui/core/styles';
import AppBar from '@material-ui/core/AppBar';
import Toolbar from '@material-ui/core/Toolbar';
import Icon from '@material-ui/core/Icon';
import Fab from '@material-ui/core/Fab';
import Typography from '@material-ui/core/Typography';

const StyledFab = styled(Fab)({
    position: 'absolute',
    zIndex: 1,
    top: -30,
    left: 0,
    right: 0,
    margin: '0 auto',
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

const renderButton = ({action, text}) => {
    if (action) {
        return (
            <StyledFab color="inherit" aria-label="next" style={{ display: "block", left: positions[text], top: tops[text], width: sizes[text], height: sizes[text] }} onClick={() => action()}>
                <Icon style={{ height: heights[text], color: "#CC0000" }}>{text}</Icon>
            </StyledFab>
        );
    }

    return null;
};

const Footer = ({ first = {}, prev = {}, center = {}, next = {}, last = {}, text = "" }) => (
    <AppBar position="fixed" color="inherit" style={{ top: 'auto', bottom: 0, backgroundColor: "#CC0000", height: 64 }}>
        <Toolbar>
            {renderButton(first)}
            {renderButton(prev)}
            {renderButton(center)}
            <Typography style={{textTransform: 'capitalize', margin: "auto", display: "block", color: "#FFFFFF" }} variant="h6" color="inherit" noWrap>
                {text}
            </Typography>
            {renderButton(next)}
            {renderButton(last)}
        </Toolbar>
    </AppBar>
);


export default Footer;