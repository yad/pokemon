import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams, useLocation, Routes, Route } from 'react-router-dom';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import Menu from "./components/Menu";
import PokemonList from "./components/PokemonList";
import Caught from "./components/Caught";
import Pokeball from "./components/Pokeball";
import Evolve from "./components/Evolve";
import Character from "./components/Character";
import PokemonDetails from './components/PokemonDetails';
import Map from './components/Map';
import ProfilesList from './components/ProfilesList';
import Pokamera from "./components/Pokamera";
import Team from "./components/Team";
import Backpack from "./components/Backpack";
import Battle from "./components/Battle";
import League from "./components/League";
import Footer from "./components/Footer";

import {
  getConfig,
  getProfiles,
  getPokedex,
  getAllPokedex,
  getRegions,
  SAFARI_REGION,
  getTrainerPokedex,
  getTrainerVariants,
  getTrainerRegions,
  getLevelFromXp,
  getNextUncaughtEncounters,
  getBadgesForRegion,
  getCaughtPokemon,
  encodeTeam,
  decodeTeam,
  saveTrainerSettings
} from "./core";

import {
  getRoutes,
  home,
  getMenu,
  saveRegionCaught,
  updateCaught,
  changeRegion,
  launchPokeball,
  getCatchRates,
  onScan,
  loadTrainer
} from "./App.fn";

import { getFooter } from "./App.Footer";
import { useSaveHandler } from './App.SaveHandler';
import { useRefresh } from "./App.Refresh";

const STABLE_PAGES = new Set(['encounters', 'pokedex', 'pokedexPlus', 'backpack', 'maps', 'rewards', 'pokeradar', 'pokamera', 'team', 'rarity', 'profiles', 'default']);

const getGameUrl = (trainer, region, page) => `/${encodeURIComponent(trainer)}/${encodeURIComponent(region)}/${page}`;

const getRegionalTeams = (trainer, settings) => {
  const regionalTeams = { ...(settings.teams || {}) };
  const legacyTeam = Array.isArray(settings.team) ? decodeTeam(encodeTeam(trainer, settings.team)) : null;
  if (!regionalTeams[settings.region] && legacyTeam?.region === settings.region) {
    regionalTeams[settings.region] = [legacyTeam.team.map(({ key }) => key)];
  }
  return regionalTeams;
};

const getDisplayedPokedex = (region) => {
  if (region === SAFARI_REGION) {
    return getAllPokedex();
  }
  return region ? getPokedex(region) : [];
};

// Parc Safari : pas de niveau, tous les variants comptent.
const getVariantsCount = (region, trainerPokedex, trainerVariants, unlockedRegions, level) => (region === SAFARI_REGION
  ? getTrainerVariants(trainerPokedex, trainerVariants, getRegions(), getConfig().maxGameLevel)
  : getTrainerVariants(trainerPokedex, trainerVariants, unlockedRegions, level));

const App = () => {
  const { radarMaxDisplay } = getConfig();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { trainer: trainerParam, region: regionParam, page: pageParam } = useParams();

  const trainers = getProfiles();

  const trainerRef = useRef('');
  const returningToProfiles = useRef(false);
  const [trainer, setTrainerState] = useState('');
  const setTrainer = (name) => {
    trainerRef.current = name;
    setTrainerState(name);
  };
  const [trainerAllCaught, setTrainerAllCaught] = useState({});
  const [trainerStatsPokedex, setTrainerStatsPokedex] = useState({});
  const [trainerVariants, setTrainerVariants] = useState([]);
  const [settings, setSettings] = useState({
    "region": ""
  });
  const [transientRoute, setTransientRoute] = useState(null);
  const [displayedPokemons, setDisplayedPokemons] = useState([]);
  const [lastUUID, setLastUUID] = useState("-1");

  const paginationDefaults = {
    "index": 0,
    "pagination": []
  };
  const [listPagination, setListPagination] = useState(paginationDefaults);
  const resetListPagination = () => setListPagination(paginationDefaults);
  const returnToProfiles = () => {
    returningToProfiles.current = true;
    setTrainer('');
    setTrainerAllCaught({});
    setTrainerStatsPokedex({});
    setTrainerVariants([]);
    setSettings({ region: '' });
    setTransientRoute(null);
    navigate('/');
  };

  // Le Parc Safari couvre toutes les zones : Pokédex et compteurs sont globaux.
  const pokedex = getDisplayedPokedex(settings.region);
  const regions = getTrainerRegions(trainerStatsPokedex, trainerVariants);
  const { trainerPokedex, caughtNumber, maxCaught, caughtPercent } = getTrainerPokedex(pokedex, trainerStatsPokedex);

  const trainerRegionXp = (settings.levels && settings.levels[settings.region]) || 0;
  const { level, levelXp, previousXp } = getLevelFromXp(trainerRegionXp);

  const { variantsNumber, maxVariants, variantsPercent } = getVariantsCount(settings.region, trainerPokedex, trainerVariants, regions, level);

  const setRoute = (routeObj, routeRegion = settings.region) => {
    const page = routeObj?.page || routeObj || '';
    if (page === 'profiles') {
      returnToProfiles();
      return;
    }
    if (STABLE_PAGES.has(page)) {
      setTransientRoute(null);
      const t = trainerRef.current;
      if (page === 'default' || !t) {
        navigate('/');
      } else {
        const targetRegion = routeRegion || getTrainerRegions(trainerStatsPokedex, trainerVariants)[0];
        navigate(getGameUrl(t, targetRegion, page));
      }
    } else {
      setTransientRoute(routeObj);
    }
  };

  const setRegionUrl = (region) => {
    if (trainerRef.current) {
      navigate(getGameUrl(trainerRef.current, region, pageParam || 'encounters'), { replace: true });
    }
  };

  const route = transientRoute || { page: pageParam || (trainerParam ? 'encounters' : 'default') };

  const setters = {
    setTrainer,
    setTrainerAllCaught,
    setTrainerStatsPokedex,
    setTrainerVariants,
    setSettings,
    setRoute,
    setRegionUrl,
    setDisplayedPokemons,
    setLastUUID,
    setListPagination,
    resetListPagination
  };

  const states = {
    trainer,
    trainerAllCaught,
    trainerStatsPokedex,
    trainerVariants,
    settings,
    route,
    displayedPokemons,
    lastUUID,
    listPagination,

    pokedex,
    regions,

    trainerPokedex,
    trainerRegionXp,
    level,
    levelXp,
    previousXp,

    caughtNumber,
    maxCaught,
    caughtPercent,

    variantsNumber,
    maxVariants,
    variantsPercent
  };

  const { openFilePicker } = useSaveHandler(states);
  const routes = getRoutes(setters, states, openFilePicker);

  useEffect(() => {
    if (returningToProfiles.current) {
      if (pathname === '/' || pathname === '/profiles') {
        returningToProfiles.current = false;
      }
      return;
    }

    if (pathname === '/' || pathname === '/profiles') {
      return;
    }

    if (trainerParam && trainerParam !== trainer) {
      const loadedRegion = loadTrainer(trainerParam, setters, routes, regionParam);
      if (pageParam && STABLE_PAGES.has(pageParam) && pageParam !== 'default') {
        navigate(getGameUrl(trainerParam, loadedRegion, pageParam), { replace: true });
      }
    } else if (trainerParam && trainerParam === trainer && !regionParam) {
      navigate(getGameUrl(trainer, settings.region, pageParam || 'encounters'), { replace: true });
    } else if (trainerParam === trainer && regionParam && regionParam !== settings.region) {
      const unlockedRegions = getTrainerRegions(trainerStatsPokedex, trainerVariants);
      if (unlockedRegions.includes(regionParam)) {
        changeRegion(trainer, setSettings, settings, regionParam);
      } else {
        navigate(getGameUrl(trainer, settings.region, pageParam || 'encounters'), { replace: true });
      }
    }
  }, [trainerParam, trainer, regionParam, pageParam, settings.region, pathname, navigate]);

  useEffect(() => {
    if (returningToProfiles.current || !pathname.startsWith('/jeu/') || !trainerParam || trainerParam !== trainer || !regionParam) {
      return;
    }

    const unlockedRegions = getTrainerRegions(trainerStatsPokedex, trainerVariants);
    const targetRegion = unlockedRegions.includes(regionParam) ? regionParam : settings.region;
    if (targetRegion) {
      navigate(getGameUrl(trainer, targetRegion, pageParam || 'encounters'), { replace: true });
    }
  }, [pathname, trainerParam, trainer, regionParam, pageParam, settings.region, trainerStatsPokedex, trainerVariants, navigate]);

  useRefresh(setters, states, routes);

  const withContainer = (component) => (
    <Container maxWidth="md" sx={{ pt: 0, pb: 0 }}>
      {component}
    </Container>
  );

  const renderMenu = () => {
    if (trainer) {
      const menu = getMenu(routes, setters, states);
      return (
        <Menu
          trainer={trainer}
          region={settings.region}
          {...states}
          menu={menu}
          onTrainerClick={returnToProfiles}
          onRegionClick={() => setRoute(routes.maps)}
        />
      );
    }
  };

  const render = () => {
    switch (route.page) {
      case "pokemonDetails": {
        const variants = route.pokemon.variants.filter(({ img }) => trainerVariants.includes(img));
        return withContainer(<PokemonDetails pokemon={route.pokemon} region={route.pokemon.region} variants={variants} action={route.action}></PokemonDetails>);
      }
      case "character": {
        return withContainer(<Character region={settings.region} character={route.character} message={route.message} options={route.options} action={route.action}></Character>)
      }
      case "caught": {
        const config = getConfig();
        let usePokeballs = config.pokeballs;
        let useSettings = settings;

        if (route.pokemon.mod === "ultimates") {
          usePokeballs = { "golden-ball": config["golden-ball"] };
          useSettings = { "golden-ball": "∞" }
        }
        const flee = (pokemon) => {
          const savePokemon = { escaped: pokemon.id, img: pokemon.img, variants: pokemon.variants };
          const save = saveRegionCaught(pokemon.uuid, savePokemon, states);
          updateCaught(savePokemon, setters, save, states, routes);
        };
        return (<Caught pokemon={route.pokemon} pokeballs={usePokeballs} settings={useSettings} rates={getCatchRates(route.pokemon, usePokeballs, states)} action={route.action} onFlee={flee} />);
      }
      case "pokeball": {
        return (<Pokeball chance={route.chance} successStatus={route.successStatus} pokeball={route.pokeball} pokemon={route.pokemon} savePokemon={route.savePokemon} save={route.save} action={route.action} />);
      }
      case "evolve": {
        const save = saveRegionCaught(route.evolvePokemon.uuid, route.evolvePokemon, states);
        return (<Evolve
          key={`${route.pokemon.uuid}-${route.evolvePokemon.uuid}`}
          pokemon={route.pokemon}
          evolvePokemon={route.evolvePokemon}
          updateCaught={pokemon => updateCaught(pokemon, setters, save, states, routes)}
          onClose={() => home(setters, routes, [trainerAllCaught, trainerStatsPokedex, trainerVariants, settings.region, states.variantsPercent, level, settings.levels])}
        />);
      }
      case "pokedex": {
        const { pagination } = listPagination;
        const showPokemonDetails = (pokemon) => setRoute({ "page": "pokemonDetails", pokemon, "action": () => setRoute(routes.pokedex) });
        const config = { key: "img", displayMode: "pokedex" };
        return withContainer(<PokemonList displayedPokemons={pagination} trainerVariants={trainerVariants} action={showPokemonDetails} config={config}></PokemonList>);
      }
      case "pokedexPlus": {
        const { pagination } = listPagination;
        const showPokemonDetails = (pokemon) => setRoute({ "page": "pokemonDetails", pokemon, "action": () => setRoute(routes.pokedexPlus) });
        const config = { key: "img", displayMode: "pokedex" };
        return withContainer(<PokemonList displayedPokemons={pagination} trainerVariants={trainerVariants} action={showPokemonDetails} config={config}></PokemonList>);
      }
      case "backpack": {
        const { pokeballs } = getConfig();

        const items = Object.entries(pokeballs).
          map(([type, { name }]) => ({ type, name, "quantity": settings[type] || 0 }));
        return withContainer(<Backpack items={items} />);
      }
      case "maps": {
        const action = (region) => {
          changeRegion(trainer, setSettings, settings, region);
          setRegionUrl(region);
          const regionXp = (settings.levels && settings.levels[region]) || 0;
          const { level: regionLevel } = getLevelFromXp(regionXp);
          home(setters, routes, [trainerAllCaught, trainerStatsPokedex, trainerVariants, region, states.variantsPercent, regionLevel, settings.levels]);
        };
        return withContainer(<Map regions={states.regions} action={action}></Map>);
      }
      case "rewards": {
        const badges = getBadgesForRegion(states.pokedex, trainerStatsPokedex, settings.region);
        const config = { key: "id", displayMode: "pokedex" };
        return withContainer(<PokemonList displayedPokemons={badges} trainerVariants={trainerVariants} config={config}></PokemonList>);
      }
      case "encounters": {
        const config = { key: "uuid", displayMode: "adventure" };
        const action = (pokemon, pokeball) => launchPokeball(pokemon, pokeball, setters, states, routes);
        const enterCombat = (pokemon) => setRoute({ "page": "caught", pokemon, action });

        return (
          <div className="encounters-scroll">
            {withContainer(
              <PokemonList
                displayedPokemons={displayedPokemons}
                trainerVariants={trainerVariants}
                action={(pokemon) => enterCombat(pokemon, action)}
                config={config}
              />
            )}
          </div>
        );
      }
      case "pokeradar": {
        const uncaught = getNextUncaughtEncounters(states.pokedex, trainerStatsPokedex, radarMaxDisplay, trainerVariants, states.regions, settings.region, states.variantsPercent, level);
        const config = { key: "date", displayMode: "pokeradar" };
        return withContainer(<PokemonList displayedPokemons={uncaught} trainerVariants={trainerVariants} config={config}></PokemonList>);
      }
      case "pokamera": {
        const scanner = (scanId, region, props) => onScan(setters, states, scanId, region, props, routes);
        return withContainer(<Pokamera onScan={scanner}></Pokamera>);
      }
      case "team": {
        const onChange = (team) => {
          const newSettings = { ...settings, teams: { ...settings.teams, [settings.region]: team } };
          setSettings(newSettings);
          saveTrainerSettings(trainer, newSettings);
        };
        const pokemons = getCaughtPokemon(trainerStatsPokedex, trainerVariants, regions);
        const regionalTeams = getRegionalTeams(trainer, settings);
        return withContainer(<Team
          key={settings.region}
          trainer={trainer}
          pokemons={pokemons}
          teams={regionalTeams}
          region={settings.region}
          onChange={onChange}
        />);
      }
      case "rarity": {
        const { pagination } = listPagination;
        const config = { key: "id", displayMode: "rarity" };
        return withContainer(<PokemonList displayedPokemons={pagination} trainerVariants={trainerVariants} config={config}></PokemonList>);
      }
      case "profiles": {
        const loadProfile = (profileName) => loadTrainer(profileName, setters, routes);
        return withContainer(<ProfilesList trainers={trainers} action={loadProfile}></ProfilesList>);
      }
      default: {
        const loadProfile = (profileName) => loadTrainer(profileName, setters, routes);
        return withContainer(<ProfilesList trainers={trainers} action={loadProfile}></ProfilesList>);
      }
    }
  }

  const hasFooter = Boolean(getFooter(setters, states, routes));

  const renderFooter = () => {
    const footer = getFooter(setters, states, routes);
    return footer && (<Footer first={footer.first} prev={footer.prev} text={footer.text} next={footer.next} last={footer.last}></Footer>);
  };

  const showBottomNav = Boolean(trainer) && !transientRoute && !hasFooter && STABLE_PAGES.has(route.page) && route.page !== 'profiles' && route.page !== 'default';
  const goPokedex = () => {
    resetListPagination();
    setRoute(routes.pokedex);
  };
  const bottomNavItems = [
    ["encounters", "Aventure", () => home(setters, routes, [trainerAllCaught, trainerStatsPokedex, trainerVariants, settings.region, states.variantsPercent, level, settings.levels])],
    ["pokedex", "Pokédex", goPokedex],
    ["backpack", "Sac", () => setRoute(routes.backpack)],
    ["maps", "Carte", () => setRoute(routes.maps)],
  ];

  let mainPaddingBottom = "8px";

  if (hasFooter) {
    mainPaddingBottom =
      ["character", "encounters"].includes(route.page)
        ? "64px"
        : "0px";
  } else if (showBottomNav) {
    mainPaddingBottom = "72px";
  }

  return (
    <>
      <div className={`app-shell ${route.page === "encounters" ? "encounters-shell" :
        route.page === "pokamera" ? "pokamera-shell" :
          route.page === "pokemonDetails" ? "pokemon-details-shell" : ""
        }`}>
        {renderMenu()}
        <main
          className={
            route.page === "character" ? "character-main" :
              route.page === "encounters" ? "encounters-main" :
                route.page === "pokamera" ? "pokamera-main" :
                  route.page === "pokemonDetails" ? "pokemon-details-main" : ""
          }
          style={{
            paddingTop: route.page === "character" ? "72px" : trainer ? "64px" : "24px",
            paddingBottom: mainPaddingBottom
          }}
        >
          {render()}
        </main>
      </div>
      {renderFooter()}
      {showBottomNav && (
        <Paper
          elevation={8}
          sx={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 1100,
            backgroundColor: "#CC0000",
            borderRadius: 0,
          }}
        >
          <BottomNavigation
            showLabels
            value={route.page}
            onChange={(event, page) =>
              bottomNavItems.find(([key]) => key === page)[2]()
            }
            sx={{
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
            {bottomNavItems.map(([key, label]) => (
              <BottomNavigationAction key={key} value={key} label={label} />
            ))}
          </BottomNavigation>
        </Paper>
      )}
    </>
  );
}

const AppRouter = () => (
  <Routes>
    <Route path="/" element={<App />} />
    <Route path="/profiles" element={<App />} />
    <Route path="/battle" element={<Battle />} />
    <Route path="/ligue" element={<League />} />
    <Route path="/jeu/:trainer/:region/:page" element={<App />} />
    <Route path="/:trainer/:region/:page" element={<App />} />
    <Route path="/:trainer" element={<App />} />
    <Route path="/:trainer/:page" element={<App />} />
  </Routes>
);

export default AppRouter;
