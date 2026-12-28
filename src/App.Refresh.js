import { useEffect, useRef } from 'react';

import { getLastUuid, getConfig, saveTrainerSettings } from "./core";
import { getEncounters, showSaveError } from "./App.fn";

export const useRefresh = (setters, states, routes) => {
    const { trainer } = states;
    const { pokeballs } = getConfig();
    const latest = useRef({ setters, states, routes });
    const saveErrorRef = useRef(false);

    useEffect(() => {
        latest.current = { setters, states, routes };
    });

    useEffect(() => {
        if (!trainer) {
            return;
        }

        const interval = setInterval(() => {
            const {current} = latest;
            const {
                setLastUUID, setRoute, setDisplayedPokemons, setSettings,
            } = current.setters;
            const {
                route, trainerAllCaught, trainerStatsPokedex, trainerVariants, settings,
            } = current.states;
            const newSettings = { ...settings };
            let settingsChanged = false;

            if (route.page === current.routes.encounters.page || route.id === current.routes.noMorePokemons.id) {
                if (route.id === current.routes.noMorePokemons.id && route.message !== current.routes.noMorePokemons.message) {
                    setRoute(current.routes.noMorePokemons);
                }
                const uuid = getLastUuid();
                if (uuid !== current.states.lastUUID) {
                    setLastUUID(uuid);
                    const newDisplayedPokemons = getEncounters(
                        trainerAllCaught,
                        trainerStatsPokedex,
                        trainerVariants,
                        settings.region,
                        current.states.variantsPercent,
                        current.states.level,
                        settings.levels,
                    );
                    if (newDisplayedPokemons.length === 0) {
                        if (route.id !== current.routes.noMorePokemons.id) {
                            setRoute(current.routes.noMorePokemons);
                        }
                    } else {
                        setDisplayedPokemons(newDisplayedPokemons);
                        if (route.page !== current.routes.encounters.page) {
                            setRoute(current.routes.encounters);
                        }
                    }
                }
            }

            if (![current.routes.caught.page, current.routes.pokeball.page].includes(route.page)) {
                Object.entries(pokeballs).forEach(([pokeball, { timer, defaultAmount }]) => {
                    let mustSave = false;
                    const now = new Date();
                    now.setSeconds(0);
                    now.setMilliseconds(0);
                    const reFill = now.getTime();

                    const oldKey = `lastReFill${pokeball}`;
                    if (oldKey in newSettings) {
                        delete newSettings[oldKey];
                        settingsChanged = true;
                    }

                    const key = `lastReFill-${pokeball}`;
                    if (!newSettings[key]) {
                        const defaultRefill = new Date();
                        defaultRefill.setDate(defaultRefill.getDate() - ((defaultRefill.getDay() + (7 - 3)) % 7));
                        defaultRefill.setHours(9);
                        defaultRefill.setMinutes(0);
                        defaultRefill.setSeconds(0);
                        defaultRefill.setMilliseconds(0);
                        newSettings[key] = defaultRefill.getTime();
                        settingsChanged = true;
                    }

                    if (!(pokeball in newSettings)) {
                        newSettings[pokeball] = defaultAmount;
                        settingsChanged = true;
                    }

                    let addAmount = 0;
                    let pastTime = newSettings[key];
                    if (pastTime + timer < reFill) {
                        addAmount = Math.ceil((reFill - pastTime) / timer) - 1;
                        pastTime += addAmount * timer;
                        mustSave = true;
                    }

                    if (mustSave) {
                        let amount = newSettings[pokeball] + addAmount;
                        amount = amount > 100 ? 100 : amount;
                        newSettings[pokeball] = amount;

                        newSettings[key] = pastTime;
                        settingsChanged = true;
                    }
                });
            }

            if (settingsChanged) {
                if (saveTrainerSettings(current.states.trainer, newSettings)) {
                    saveErrorRef.current = false;
                    setSettings(newSettings);
                } else if (!saveErrorRef.current) {
                    saveErrorRef.current = true;
                    showSaveError(current.setters, current.states, current.routes);
                }
            }
        }, 100);

        return () => {
            clearInterval(interval);
        };
    }, [trainer]);
};
