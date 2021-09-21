import React from 'react';
import { styled } from '@material-ui/core/styles';
import AppBar from '@material-ui/core/AppBar';
import Toolbar from '@material-ui/core/Toolbar';
import Icon from '@material-ui/core/Icon';
import Fab from '@material-ui/core/Fab';

const StyledFab = styled(Fab)({
    position: 'absolute',
    zIndex: 1,
    top: -30,
    left: 0,
    right: 0,
    margin: '0 auto',
});

const positions = {
    "<": "-100px",
    "O": "0px",
    ">": "100px"
}

const renderButton = ({action, text}) => {
    if (action) {
        return (
            <StyledFab color="inherit" aria-label="next" style={{ left: positions[text] }} onClick={() => action()}>
                <Icon style={{ height: 40, color: "#CC0000" }}>{text}</Icon>
            </StyledFab>
        );
    }

    return null;
};

const Footer = ({ prev = {}, center = {}, next = {} }) => (
    <AppBar position="fixed" color="inherit" style={{ top: 'auto', bottom: 0, backgroundColor: "#CC0000" }}>
        <Toolbar>
            {renderButton(prev)}
            {renderButton(center)}
            {renderButton(next)}
        </Toolbar>
    </AppBar>
);


export default Footer;