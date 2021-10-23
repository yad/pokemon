import React from 'react';
import clsx from 'clsx';
import { makeStyles, useTheme } from '@material-ui/core/styles';
import Drawer from '@material-ui/core/Drawer';
import CssBaseline from '@material-ui/core/CssBaseline';
import AppBar from '@material-ui/core/AppBar';
import Toolbar from '@material-ui/core/Toolbar';
import List from '@material-ui/core/List';
import Typography from '@material-ui/core/Typography';
import Divider from '@material-ui/core/Divider';
import IconButton from '@material-ui/core/IconButton';
import MenuIcon from '@material-ui/icons/Menu';
import ChevronLeftIcon from '@material-ui/icons/ChevronLeft';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';
import ListItem from '@material-ui/core/ListItem';
import ListItemIcon from '@material-ui/core/ListItemIcon';
import ListItemText from '@material-ui/core/ListItemText';
import CircularProgress from '@material-ui/core/CircularProgress';
import LinearProgress from '@material-ui/core/LinearProgress';
import { Icon } from "@material-ui/core";
import {getConfig} from "../../core";

const drawerWidth = 240;

const useStyles = makeStyles((theme) => ({
  root: {
    display: 'flex',
  },
  appBar: {
    transition: theme.transitions.create(['margin', 'width'], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
    "background-color": "#CC0000"
  },
  appBarShift: {
    width: `calc(100% - ${drawerWidth}px)`,
    marginLeft: drawerWidth,
    transition: theme.transitions.create(['margin', 'width'], {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen,
    })
  },
  menuButton: {
    marginRight: theme.spacing(2),
  },
  hide: {
    display: 'none',
  },
  drawer: {
    width: drawerWidth,
    flexShrink: 0,
  },
  drawerPaper: {
    width: drawerWidth,
  },
  drawerHeader: {
    display: 'flex',
    alignItems: 'center',
    padding: 0,
    // necessary for content to be below app bar
    ...theme.mixins.toolbar,
    justifyContent: 'flex-end'
  },
  content: {
    flexGrow: 1,
    padding: 0,
    transition: theme.transitions.create('margin', {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.leavingScreen,
    }),
    marginLeft: -drawerWidth,
  },
  contentShift: {
    transition: theme.transitions.create('margin', {
      easing: theme.transitions.easing.easeOut,
      duration: theme.transitions.duration.enteringScreen,
    }),
    marginLeft: 0,
  },
}));

const renderCaughtProgress = (caughtNumber, maxCaught, caughtPercent, displayVariants) => {
  if (caughtPercent === 0) {
    return null;
  }

  const width = Math.floor(48 * caughtPercent / 100);

  const right = displayVariants ? 64 : 0;
  const dotOffset = (56 / 2) - 6;

  return (
    <React.Fragment>
      <Typography variant="caption" style={{ position: "absolute", right, width: "56px", textAlign: "center" }}>
        <div>{caughtNumber}</div>
        <hr style={{ margin: "2px 4px 2px 4px", border: "2px solid", width }} />
        <div>{maxCaught}</div>
      </Typography>
      <CircularProgress size={56} style={{ position: "absolute", right, padding: "1px", transform: "rotate(180deg)" }} variant="determinate" color="inherit" value={caughtPercent} />
      <div style={{ border: "6px solid", borderRadius: "50%", width: "12px", position: "absolute", "right": right + dotOffset }}></div>
    </React.Fragment>
  )
};

const renderVariantsProgress = (variantsNumber, maxVariants, variantsPercent, displayVariants) => {
  if (variantsPercent === 0 || !displayVariants) {
    return null;
  }

  const width = Math.floor(48 * variantsPercent / 100);
  const right = 0;
  const dotOffset = (56 / 2) - 4;

  return (
    <React.Fragment>
      <Typography variant="caption" style={{ position: "absolute", right, width: "56px", textAlign: "center", padding: 2, color: "gold" }}>
        <div style={{color: "gold"}}>{variantsNumber}</div>
        <hr style={{ margin: "2px 4px 2px 4px", border: "2px solid", width, color: "gold" }} />
        <div style={{color: "gold"}}>{maxVariants}</div>
      </Typography>
      <CircularProgress size={56} style={{ position: "absolute", right, padding: "1px", transform: "rotate(180deg)", color: "gold" }} variant="determinate" color="inherit" value={variantsPercent} />
      <div style={{ border: "6px solid", borderRadius: "50%", width: "12px", position: "absolute", "right": right + dotOffset, color: "gold" }}></div>
    </React.Fragment>
  );
}

const Menu = ({ trainer, region, caughtNumber, maxCaught, caughtPercent, variantsNumber, maxVariants, variantsPercent, trainerRegionXp, level, levelXp, previousXp, menu }) => {
  const classes = useStyles();
  const theme = useTheme();
  const [open, setOpen] = React.useState(false);

  const { regionUltimateEvolutionsUnlockerLevel, maxGameLevel } = getConfig();
  const xpProgress = level >= maxGameLevel ? 0 : Math.floor((trainerRegionXp - previousXp) / levelXp * 100);
  const displayVariants = level >= regionUltimateEvolutionsUnlockerLevel;

  const handleDrawerOpen = () => {
    setOpen(true);
  };

  const handleDrawerClose = () => {
    setOpen(false);
  };

  return (
    <div className={classes.root}>
      <CssBaseline />
      <AppBar
        position="fixed"
        className={clsx(classes.appBar, {
          [classes.appBarShift]: open,
        })}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            onClick={handleDrawerOpen}
            edge="start"
            className={clsx(classes.menuButton, open && classes.hide)}
          >
            <MenuIcon />
          </IconButton>
          <Typography style={{ textTransform: 'capitalize', marginRight: "10px" }} variant="h6" noWrap>
            {open ? "" : `${trainer} ${region} Niv. ${level}`}
          </Typography>

          {renderCaughtProgress(caughtNumber, maxCaught, caughtPercent, displayVariants)}
          {renderVariantsProgress(variantsNumber, maxVariants, variantsPercent, displayVariants)}
          <LinearProgress style={{position:"absolute", left: 0, bottom: -4, width: "100%", backgroundColor: "#CC0000", borderBottom: "2px solid #CC0000" }} variant="determinate" value={xpProgress} />
        </Toolbar>
      </AppBar>
      <Drawer
        className={classes.drawer}
        variant="persistent"
        anchor="left"
        open={open}
        classes={{
          paper: classes.drawerPaper,
        }}
      >
        <div className={classes.drawerHeader}>
          <IconButton onClick={handleDrawerClose}>
            {theme.direction === 'ltr' ? <ChevronLeftIcon /> : <ChevronRightIcon />}
          </IconButton>
        </div>
        <Divider />
        <List>
          {menu.map(({ label, img, action }) => (
            <div key={label}>
              <ListItem button onClick={() => {
                handleDrawerClose();
                action();
              }}>
                <ListItemIcon>
                  <Icon style={{ overflow: "visible" }}>
                    <img src={`img/${img}.svg`} height={24} width={24} />
                  </Icon>
                </ListItemIcon>
                <ListItemText primary={label} />
              </ListItem>
              <Divider />
            </div>
          ))}
        </List>
      </Drawer>
      <main
        className={clsx(classes.content, {
          [classes.contentShift]: open,
        })}
      >
        <div className={classes.drawerHeader} />
      </main>
    </div>
  );
}

export default Menu;