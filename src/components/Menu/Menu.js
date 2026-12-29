import { useState } from 'react';
import clsx from 'clsx';
import { makeStyles, useTheme } from '@mui/styles';
import Drawer from '@mui/material/Drawer';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import ButtonBase from '@mui/material/ButtonBase';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogActions from '@mui/material/DialogActions';
import List from '@mui/material/List';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import SystemUpdateAltIcon from '@mui/icons-material/SystemUpdateAlt';
import BuildCircleIcon from '@mui/icons-material/BuildCircle';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import CircularProgress from '@mui/material/CircularProgress';
import LinearProgress from '@mui/material/LinearProgress';
import { Icon } from '@mui/material';
import { getConfig, SAFARI_REGION, capitalizeFirstLetter } from "../../core";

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
    "background-color": "#CC0000",
    backgroundColor: "#CC0000"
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

const renderCaughtProgress = (caughtNumber, maxCaught, caughtPercent, displayVariants, alwaysDisplay) => {
  if (caughtPercent === 0 && !alwaysDisplay) {
    return null;
  }

  const width = Math.floor(48 * caughtPercent / 100);

  const right = displayVariants ? 64 : 0;
  const dotOffset = (56 / 2) - 6;

  return (
    <>
      <Typography variant="caption" style={{ position: "absolute", right, width: "56px", textAlign: "center" }}>
        <div>{caughtNumber}</div>
        <hr style={{ margin: "2px 4px 2px 4px", border: "2px solid", width }} />
        <div>{maxCaught}</div>
      </Typography>
      <CircularProgress size={56} style={{ position: "absolute", right, padding: "1px", transform: "rotate(180deg)" }} variant="determinate" color="inherit" value={caughtPercent} />
      <div style={{ border: "6px solid", borderRadius: "50%", width: "12px", position: "absolute", "right": right + dotOffset }}></div>
    </>
  )
};

const renderVariantsProgress = (variantsNumber, maxVariants, variantsPercent, displayVariants, alwaysDisplay) => {
  if ((variantsPercent === 0 && !alwaysDisplay) || !displayVariants) {
    return null;
  }

  const width = Math.floor(48 * variantsPercent / 100);
  const right = 0;
  const dotOffset = (56 / 2) - 4;

  return (
    <>
      <Typography variant="caption" style={{ position: "absolute", right, width: "56px", textAlign: "center", padding: 2, color: "gold" }}>
        <div style={{ color: "gold" }}>{variantsNumber}</div>
        <hr style={{ margin: "2px 4px 2px 4px", border: "2px solid", width, color: "gold" }} />
        <div style={{ color: "gold" }}>{maxVariants}</div>
      </Typography>
      <CircularProgress size={56} style={{ position: "absolute", right, padding: "1px", transform: "rotate(180deg)", color: "gold" }} variant="determinate" color="inherit" value={variantsPercent} />
      <div style={{ border: "6px solid", borderRadius: "50%", width: "12px", position: "absolute", "right": right + dotOffset, color: "gold" }}></div>
    </>
  );
}

const Menu = ({ trainer, region, caughtNumber, maxCaught, caughtPercent, variantsNumber, maxVariants, variantsPercent, trainerRegionXp, level, levelXp, previousXp, menu, onTrainerClick, onRegionClick }) => {
  const classes = useStyles();
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [dangerItem, setDangerItem] = useState(null);
  const [submenu, setSubmenu] = useState(null);
  const [typedName, setTypedName] = useState("");
  const confirmingProfiles = confirmAction === "profiles";

  const { regionUltimateEvolutionsUnlockerLevel, maxGameLevel } = getConfig();
  const xpProgress = level >= maxGameLevel ? 0 : Math.floor((trainerRegionXp - previousXp) / levelXp * 100);
  const isSafari = region === SAFARI_REGION;
  const displayVariants = isSafari || level >= regionUltimateEvolutionsUnlockerLevel;

  const handleDrawerOpen = () => {
    setOpen(true);
  };

  const handleDrawerClose = () => {
    setOpen(false);
  };

  return (
    <div className={classes.root}>
      <AppBar
        position="fixed"
        className={clsx(classes.appBar, {
          [classes.appBarShift]: open,
        })}
        sx={{ backgroundColor: "#CC0000" }}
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
          <Typography style={{ marginRight: "10px" }} variant="h6" noWrap>
            {!open && (
              <>
                <ButtonBase
                  onClick={() => setConfirmAction("profiles")}
                  aria-label="Revenir à l'écran des personnages"
                  sx={{ color: "inherit", font: "inherit", textTransform: "none", verticalAlign: "baseline", mr: 1 }}
                >
                  {capitalizeFirstLetter(trainer)}
                </ButtonBase>
                <ButtonBase
                  onClick={() => setConfirmAction("map")}
                  aria-label="Ouvrir la carte des régions"
                  sx={{ color: "inherit", font: "inherit", textTransform: "capitalize", verticalAlign: "baseline", mr: 1 }}
                >
                  {region}
                </ButtonBase>
                {!isSafari && `Niv. ${level}`}
              </>
            )}
          </Typography>

          {renderCaughtProgress(caughtNumber, maxCaught, caughtPercent, displayVariants, isSafari)}
          {renderVariantsProgress(variantsNumber, maxVariants, variantsPercent, displayVariants, isSafari)}
          {!isSafari && <LinearProgress style={{ position: "absolute", left: 0, bottom: -4, width: "100%", backgroundColor: "#CC0000", borderBottom: "2px solid #CC0000" }} variant="determinate" value={xpProgress} />}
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
          {menu.map((item) => {
            const { label, img, action, danger } = item;
            let itemSx = {};
            if (item.disabled) {
              itemSx = { opacity: 0.45, filter: "grayscale(1)" };
            } else if (danger) {
              itemSx = { color: "error.main" };
            }
            return (
              <div key={label}>
                <ListItemButton
                  disabled={item.disabled}
                  sx={itemSx}
                  onClick={() => {
                  handleDrawerClose();
                  if (item.submenu) {
                    setSubmenu(item);
                  } else if (item.confirmName) {
                    setTypedName("");
                    setDangerItem(item);
                  } else {
                    action();
                  }
                }}>
                  <ListItemIcon>
                    <Icon style={{ overflow: "visible" }}>
                      <img src={`img/${img}.svg`} height={24} width={24} alt="" />
                    </Icon>
                  </ListItemIcon>
                  <ListItemText primary={label} />
                </ListItemButton>
                <Divider />
              </div>
            );
          })}
          {'serviceWorker' in navigator && (
            <>
              <ListItemButton onClick={() => {
                handleDrawerClose();
                window.dispatchEvent(new Event('pwa-update-request'));
              }}>
                <ListItemIcon><SystemUpdateAltIcon /></ListItemIcon>
                <ListItemText primary="Mettre à jour l'application" />
              </ListItemButton>
              <Divider />
            </>
          )}
          {'serviceWorker' in navigator && (
            <>
              <ListItemButton onClick={() => {
                handleDrawerClose();
                window.dispatchEvent(new Event('pwa-repair-request'));
              }}>
                <ListItemIcon><BuildCircleIcon /></ListItemIcon>
                <ListItemText primary="Réparer l'application" />
              </ListItemButton>
              <Divider />
            </>
          )}
        </List>
      </Drawer>
      <Dialog open={submenu !== null} onClose={() => setSubmenu(null)} fullWidth maxWidth="xs">
        <DialogTitle>{submenu?.label}</DialogTitle>
        <List sx={{ pt: 0 }}>
          {submenu?.submenu.map((entry) => (
            <ListItemButton
              key={entry.label}
              sx={entry.danger ? { color: "error.main" } : {}}
              onClick={() => {
                setSubmenu(null);
                if (entry.confirmName) {
                  setTypedName("");
                  setDangerItem(entry);
                } else {
                  entry.action();
                }
              }}
            >
              <ListItemIcon>
                <img src={`img/${entry.img}.svg`} height={24} width={24} alt="" />
              </ListItemIcon>
              <ListItemText primary={entry.label} />
            </ListItemButton>
          ))}
        </List>
      </Dialog>
      <Dialog open={dangerItem !== null} onClose={() => setDangerItem(null)}>
        <DialogTitle>{dangerItem?.label} ?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Toute la progression de « {capitalizeFirstLetter(dangerItem?.confirmName)} » sera perdue. Tape le nom du profil pour confirmer.
          </DialogContentText>
          <TextField
            autoFocus
            fullWidth
            margin="dense"
            label="Nom du profil"
            value={typedName}
            onChange={(event) => setTypedName(event.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDangerItem(null)}>Annuler</Button>
          <Button color="error" disabled={typedName !== dangerItem?.confirmName} onClick={() => dangerItem.action()}>
            Confirmer
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog open={confirmAction !== null} onClose={() => setConfirmAction(null)}>
        <DialogTitle>{confirmingProfiles ? "Revenir aux personnages ?" : "Ouvrir la carte des régions ?"}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {confirmingProfiles
              ? "Voulez-vous quitter cette partie et revenir à l'écran des personnages ?"
              : "Voulez-vous ouvrir la carte des régions ?"}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmAction(null)}>Annuler</Button>
          <Button onClick={() => {
            setConfirmAction(null);
            if (confirmingProfiles) {
              onTrainerClick();
            } else {
              onRegionClick();
            }
          }}>
            {confirmingProfiles ? "Revenir" : "Ouvrir"}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default Menu;