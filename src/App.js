import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams, useLocation, useNavigationType, Routes, Route, Navigate } from 'react-router-dom';
import Container from '@mui/material/Container';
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
import Settings from "./components/Settings";
import Footer from "./components/Footer";

import {
  getConfig,
  getProfiles,
  getSavedProfiles,
  getPokedex,
  getPokedexRarity,
  getAllPokedex,
  groupPokedexForms,
  getRegions,
  SAFARI_REGION,
  getTrainerPokedex,
  getTrainerVariants,
  getTrainerRegions,
  getLevelFromXp,
  getNextUncaughtEncounters,
  getBadgeForTypeRegion,
  getBadgeMessage,
  getBadgesForRegion,
  getRegionMapEntries,
  getCaughtPokemon,
  encodeTeam,
  decodeTeam,
  saveTrainerSettings
} from "./core";

import {
  getRoutes,
  home,
  getHomeConfig,
  getMenu,
  showSaveError,
  saveRegionCaught,
  updateCaught,
  changeRegion,
  launchPokeball,
  getCatchRates,
  getEncounters,
  onScan,
  loadTrainer
} from "./App.fn";

import { getFooter } from "./App.Footer";
import { getRegionNavigationGuard, shouldRefreshRegionEncounters } from "./AppNavigation.mjs";
import { useSaveHandler } from './App.SaveHandler';
import { useRefresh } from "./App.Refresh";

const STABLE_PAGES = new Set(['encounters', 'pokedex', 'pokedexPlus', 'backpack', 'maps', 'rewards', 'pokeradar', 'pokamera', 'team', 'rarity', 'settings', 'profiles', 'default']);

const getGameUrl = (trainer, region, page) => `/${encodeURIComponent(trainer)}/${encodeURIComponent(region)}/${page}`;
const isProfilePath = (pathname) => pathname === '/' || pathname === '/profiles';

const SHELL_CLASSES = {
  encounters: 'encounters-shell',
  pokamera: 'pokamera-shell',
  pokemonDetails: 'pokemon-details-shell',
};
const MAIN_CLASSES = {
  character: 'character-main',
  encounters: 'encounters-main',
  pokamera: 'pokamera-main',
  pokemonDetails: 'pokemon-details-main',
};
const getShellClass = page => `app-shell ${SHELL_CLASSES[page] || ''}`;
const getMainClass = page => MAIN_CLASSES[page] || '';
const getMainPaddingTop = (page, trainer) => {
  if (page === 'character') {
    return '72px';
  }
  return trainer ? '64px' : '24px';
};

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

const getPokedexPlusCollection = (trainerPokedex, trainerVariants, regions, level) => {
  const { ultimateEvolutions, regionUltimateEvolutionsUnlockerLevel } = getConfig();
  const unlockedUltimateEvolutions = [];
  const lockedUltimateEvolutions = [];

  Object.entries(ultimateEvolutions).forEach(([region, variants]) => {
    if (level >= regionUltimateEvolutionsUnlockerLevel && regions.includes(region)) {
      unlockedUltimateEvolutions.push(...variants);
    } else {
      lockedUltimateEvolutions.push(...variants);
    }
  });

  return groupPokedexForms(trainerPokedex.map((pokemon) => ({
    base: pokemon,
    forms: [
      pokemon,
      ...pokemon.variants.
        filter((variant) => !lockedUltimateEvolutions.some((mod) => variant.img.includes(mod))).
        map((variant) => ({
          ...pokemon,
          ...variant,
          status: trainerVariants.includes(variant.img) ? "caught" : "unk",
          mod: unlockedUltimateEvolutions.some((mod) => variant.img.includes(mod)) ? "ultimates" : ""
        }))
    ]
  })));
};

const AppFooter = ({ footer }) => {
  if (!footer) {
    return null;
  }
  return <Footer mode="navigation" first={footer.first} prev={footer.prev} text={footer.text} next={footer.next} last={footer.last} />;
};

const App = () => {
  const { radarMaxDisplay } = getConfig();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const navigationType = useNavigationType();
  const { trainer: trainerParam, region: regionParam, page: pageParam } = useParams();

  const trainers = getProfiles();
  const savedTrainerNames = getSavedProfiles();
  const savedTrainers = trainers.filter(item => savedTrainerNames.includes(item.name));

  const trainerRef = useRef('');
  const returningToProfiles = useRef(false);
  const regionNavigationRef = useRef(null);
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

  const returnToProfiles = () => {
    returningToProfiles.current = true;
    setTrainer('');
    setTrainerAllCaught({});
    setTrainerStatsPokedex({});
    setTrainerVariants([]);
    setSettings({ region: '' });
    setTransientRoute(null);
    regionNavigationRef.current = null;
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

  const setRegionUrl = (region, page = pageParam || 'encounters') => {
    if (trainerRef.current) {
      regionNavigationRef.current = getRegionNavigationGuard(region, regionParam, settings.region);
      navigate(getGameUrl(trainerRef.current, region, page), { replace: true });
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
    setLastUUID
  };

  const states = {
    trainer,
    trainerAllCaught,
    trainerStatsPokedex,
    trainerVariants,
    settings,
    route,
    pageParam,
    displayedPokemons,
    lastUUID,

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

  const { openFilePicker } = useSaveHandler(states, setters);
  const routes = getRoutes(setters, states, openFilePicker);

  useEffect(() => {
    if (navigationType === 'POP') {
      setTransientRoute(null);
      regionNavigationRef.current = null;
    }
  }, [pathname, navigationType]);

  const changeRegionFromUrl = () => {
    const unlockedRegions = getTrainerRegions(trainerStatsPokedex, trainerVariants);
    if (!unlockedRegions.includes(regionParam)) {
      navigate(getGameUrl(trainer, settings.region, pageParam || 'encounters'), { replace: true });
      return;
    }

    const newSettings = changeRegion(trainer, setSettings, settings, regionParam);
    if (newSettings.saveError) {
      showSaveError(setters, states, routes);
      navigate(getGameUrl(trainer, settings.region, pageParam || 'encounters'), { replace: true });
      return;
    }
    if (shouldRefreshRegionEncounters(pageParam, route.id, routes)) {
      home(setters, routes, getHomeConfig(trainerAllCaught, trainerStatsPokedex, trainerVariants, newSettings));
    }
  };

  const pendingEncounter = useRef(null);
  const latest = useRef(null);
  latest.current = { setters, states, routes };

  // Déclaré avant le chargement du profil, qui réécrit l'URL sans ses paramètres.
  useEffect(() => {
    const query = new URLSearchParams(search);
    const uuid = query.get('encounter');
    if (uuid && trainerParam && regionParam) {
      pendingEncounter.current = { uuid, name: query.get('name'), trainer: trainerParam, region: regionParam };
    }
  }, [search, trainerParam, regionParam]);

  useEffect(() => {
    if (returningToProfiles.current) {
      if (isProfilePath(pathname)) {
        returningToProfiles.current = false;
      }
      return;
    }

    if (isProfilePath(pathname)) {
      return;
    }

    if (regionNavigationRef.current) {
      if (regionParam === regionNavigationRef.current) {
        regionNavigationRef.current = null;
      }
      return;
    }

    if (trainerParam && trainerParam !== trainer) {
      const loadedRegion = loadTrainer(trainerParam, setters, routes, regionParam);
      if (pageParam === 'stats') {
        navigate(getGameUrl(trainerParam, loadedRegion, 'encounters'), { replace: true });
      } else if (pageParam && STABLE_PAGES.has(pageParam) && pageParam !== 'default') {
        navigate(getGameUrl(trainerParam, loadedRegion, pageParam), { replace: true });
      }
    } else if (trainerParam && trainerParam === trainer && pageParam === 'stats') {
      navigate(getGameUrl(trainer, settings.region, 'encounters'), { replace: true });
    } else if (trainerParam && trainerParam === trainer && !regionParam) {
      navigate(getGameUrl(trainer, settings.region, pageParam || 'encounters'), { replace: true });
    } else if (trainerParam === trainer && regionParam && regionParam !== settings.region) {
      changeRegionFromUrl();
    }
  }, [trainerParam, trainer, regionParam, pageParam, settings.region, pathname, navigate]);

  useEffect(() => {
    if (returningToProfiles.current || !pathname.startsWith('/jeu/') || !trainerParam || trainerParam !== trainer || !regionParam) {
      return;
    }

    if (regionNavigationRef.current) {
      return;
    }

    const unlockedRegions = getTrainerRegions(trainerStatsPokedex, trainerVariants);
    const targetRegion = unlockedRegions.includes(regionParam) ? regionParam : settings.region;
    if (targetRegion) {
      navigate(getGameUrl(trainer, targetRegion, pageParam || 'encounters'), { replace: true });
    }
  }, [pathname, trainerParam, trainer, regionParam, pageParam, settings.region, trainerStatsPokedex, trainerVariants, navigate]);

  // Ouvre la rencontre demandée par une notification, une fois le profil et la zone chargés.
  useEffect(() => {
    const pending = pendingEncounter.current;
    if (!pending || pending.trainer !== trainer || !settings.region || ['pokeball', 'evolve'].includes(route.page)) {
      return;
    }
    const unlocked = regions.includes(pending.region);
    if (unlocked && pending.region !== settings.region) {
      return;
    }
    pendingEncounter.current = null;

    const encounters = getEncounters(trainerAllCaught, trainerStatsPokedex, trainerVariants, settings.region, variantsPercent, level, settings.levels);
    const pokemon = unlocked && encounters.find(({ uuid }) => uuid === pending.uuid);
    setDisplayedPokemons(encounters);
    if (pokemon) {
      const action = (target, pokeball) => launchPokeball(target, pokeball, latest.current.setters, latest.current.states, latest.current.routes);
      setTransientRoute({ page: 'caught', pokemon, action });
    } else {
      const homeConfig = getHomeConfig(trainerAllCaught, trainerStatsPokedex, trainerVariants, settings);
      setTransientRoute({
        page: 'character',
        message: `${pending.name || 'Ce Pokémon'} est parti !`,
        action: () => home(latest.current.setters, latest.current.routes, homeConfig),
      });
    }
    if (search) {
      navigate(pathname, { replace: true });
    }
  }, [trainer, settings.region, route.page, pathname, search]);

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
        return withContainer(<PokemonDetails
          pokemon={route.pokemon}
          region={route.pokemon.region}
          variants={variants}
          trainerStatsPokedex={trainerStatsPokedex}
          trainerVariants={trainerVariants}
          action={route.action}
        ></PokemonDetails>);
      }
      case "character": {
        return withContainer(<Character region={settings.region} character={route.character} message={route.message} options={route.options} action={route.action} countdown={route.id === routes.noMorePokemons.id}></Character>)
      }
      case "caught": {
        const config = getConfig();
        let usePokeballs = config.pokeballs;
        let useSettings = settings;

        if (route.pokemon.mod === "ultimates") {
          usePokeballs = { "golden-ball": config["golden-ball"] };
          useSettings = { "golden-ball": "∞" }
        } else if (route.pokemon.region === SAFARI_REGION) {
          usePokeballs = { "safari-ball": { rate: 0, name: "Safari Ball" } };
          useSettings = { "safari-ball": "∞" };
        }
        const flee = (pokemon) => {
          const savePokemon = { escaped: pokemon.id, img: pokemon.img, variants: pokemon.variants };
          const save = saveRegionCaught(pokemon.uuid, savePokemon, states);
          updateCaught(savePokemon, setters, save, states, routes);
        };
        return (<Caught pokemon={route.pokemon} pokeballs={usePokeballs} settings={useSettings} rates={getCatchRates(route.pokemon, usePokeballs, states)} action={route.action} onFlee={flee} error={route.error} />);
      }
      case "pokeball": {
        return (<Pokeball chance={route.chance} successStatus={route.successStatus} pokeball={route.pokeball} pokemon={route.pokemon} savePokemon={route.savePokemon} save={route.save} action={route.action} canSkip={route.canSkip} />);
      }
      case "evolve": {
        return (<Evolve
          key={`${route.pokemon.uuid}-${route.evolvePokemon.uuid}`}
          pokemon={route.pokemon}
          evolvePokemon={route.evolvePokemon}
          updateCaught={pokemon => {
            const save = saveRegionCaught(pokemon.uuid, pokemon, states, false, true);
            updateCaught(pokemon, setters, save, states, routes, route.action);
          }}
        />);
      }
      case "pokedex": {
        const showPokemonDetails = (pokemon) => setRoute({ "page": "pokemonDetails", pokemon, "action": () => setRoute(routes.pokedex) });
        const config = { key: "img", displayMode: "pokedex" };
        return withContainer(<PokemonList
          key={`pokedex-${settings.region}`}
          displayedPokemons={trainerPokedex}
          trainerVariants={trainerVariants}
          action={showPokemonDetails}
          config={config}
          pageKey={`pokedex|${trainer}|${settings.region}`}
        ></PokemonList>);
      }
      case "pokedexPlus": {
        const collection = getPokedexPlusCollection(trainerPokedex, trainerVariants, regions, level);
        const showPokemonDetails = (pokemon) => setRoute({ "page": "pokemonDetails", pokemon, "action": () => setRoute(routes.pokedexPlus) });
        const config = { key: "img", displayMode: "pokedex" };
        return withContainer(<PokemonList
          key={`pokedex-plus-${settings.region}`}
          displayedPokemons={collection}
          trainerVariants={trainerVariants}
          action={showPokemonDetails}
          config={config}
          pageKey={`pokedex-plus|${trainer}|${settings.region}`}
        ></PokemonList>);
      }
      case "backpack": {
        const { pokeballs } = getConfig();

        const items = Object.entries(pokeballs).
          map(([type, { name }]) => ({ type, name, "quantity": settings[type] || 0 }));
        return withContainer(<Backpack items={items} settings={settings} pokeballs={pokeballs} />);
      }
      case "maps": {
        const action = (region) => {
          const newSettings = changeRegion(trainer, setSettings, settings, region);
          if (newSettings.saveError) {
            showSaveError(setters, states, routes);
            return;
          }
          setRegionUrl(region);
          home(setters, routes, getHomeConfig(trainerAllCaught, trainerStatsPokedex, trainerVariants, newSettings));
        };
        return withContainer(<Map
          regions={states.regions}
          entries={getRegionMapEntries({
            unlockedRegions: states.regions,
            trainerStatsPokedex,
            trainerVariants,
          })}
          action={action}
        ></Map>);
      }
      case "rewards": {
        const badges = getBadgesForRegion(states.pokedex, trainerStatsPokedex, settings.region);
        const config = { key: "id", displayMode: "pokedex" };
        // Seuls les badges obtenus sont cliquables : on revoit le message du champion.
        const showChampion = ({ type1 }) => {
          const champion = getBadgeForTypeRegion(type1, settings.region);
          setRoute({ "page": "character", "character": champion, "message": getBadgeMessage(type1, champion), "action": () => setRoute(routes.rewards) });
        };
        return withContainer(<PokemonList displayedPokemons={badges} trainerVariants={trainerVariants} action={showChampion} config={config}></PokemonList>);
      }
      case "encounters": {
        const config = { key: "uuid", displayMode: "adventure" };
        const action = (pokemon, pokeball) => launchPokeball(pokemon, pokeball, setters, states, routes);
        const enterCombat = (pokemon) => setRoute({ "page": "caught", pokemon, action });

        return (
          <div className="encounters-scroll">
            {withContainer(<PokemonList
                displayedPokemons={displayedPokemons}
                trainerVariants={trainerVariants}
                action={(pokemon) => enterCombat(pokemon, action)}
                config={config}
              />)}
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
          if (!saveTrainerSettings(trainer, newSettings)) {
            showSaveError(setters, states, routes);
            return;
          }
          setSettings(newSettings);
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
        const collection = getPokedexRarity(pokedex);
        const config = { key: "id", displayMode: "rarity" };
        return withContainer(<PokemonList displayedPokemons={collection} trainerVariants={trainerVariants} config={config}></PokemonList>);
      }
      case "settings": {
        return withContainer(<Settings trainer={trainer} trainers={savedTrainers}></Settings>);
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

  const showRegionFooter = Boolean(trainer) && !transientRoute && STABLE_PAGES.has(route.page) && route.page !== 'profiles' && route.page !== 'default';
  const footer = getFooter(setters, states, routes, showRegionFooter);
  const hasFooter = Boolean(footer);
  const mainPaddingBottom = hasFooter ? "64px" : "8px";

  return (
    <>
      <div className={getShellClass(route.page)}>
        {renderMenu()}
        <main
          className={getMainClass(route.page)}
          style={{
            paddingTop: getMainPaddingTop(route.page, trainer),
            paddingBottom: mainPaddingBottom
          }}
        >
          {render()}
        </main>
      </div>
      <AppFooter footer={footer} />
    </>
  );
}

// Le service worker demande à la fenêtre ouverte d'afficher une rencontre.
const useNotificationNavigation = () => {
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;

  useEffect(() => {
    const worker = navigator.serviceWorker;
    if (!worker) {
      return () => null;
    }
    const onMessage = ({ data }) => {
      if (data?.type === 'OPEN_ENCOUNTER' && data.path?.startsWith('/')) {
        navigateRef.current(data.path);
      }
    };
    worker.addEventListener('message', onMessage);
    worker.startMessages();
    return () => worker.removeEventListener('message', onMessage);
  }, []);
};

const AppRouter = () => {
  useNotificationNavigation();
  return (
  <Routes>
    <Route path="/" element={<App />} />
    <Route path="/profiles" element={<App />} />
    <Route path="/battle" element={<Battle />} />
    <Route path="/ligue" element={<League />} />
    <Route path="/jeu/:trainer/:region/:page" element={<App />} />
    <Route path="/:trainer/:region/:page" element={<App />} />
    <Route path="/:trainer" element={<App />} />
    <Route path="/:trainer/:page" element={<App />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
  );
};

export default AppRouter;
