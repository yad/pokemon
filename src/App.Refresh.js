import { useEffect } from 'react';

import { getLastUuid, getConfig, saveTrainerSettings } from "./core";
import { getEncounters } from "./App.fn";

export const useRefresh = (setters, states, routes) => {
    const { setLastUUID, setRoute, setDisplayedPokemons, setSettings } = setters;
    const { trainer, lastUUID, route, trainerAllCaught, trainerStatsPokedex, trainerVariants, settings } = states;
    const { pokeballs } = getConfig();
    useEffect(() => {
        if (!trainer) {
            return;
        }

        const interval = setInterval(() => {
            const newSettings = {...settings};
            let settingsChanged = false;

            if (route.page === routes.encounters.page || route.id === routes.noMorePokemons.id) {
                const uuid = getLastUuid();
                if (uuid !== lastUUID) {
                    setLastUUID(uuid);
                    const newDisplayedPokemons = getEncounters(trainerAllCaught, trainerStatsPokedex, trainerVariants, settings.region, states.variantsPercent, states.level, settings.levels);
                    if (newDisplayedPokemons.length === 0) {
                        if (route.id !== routes.noMorePokemons.id) {
                            setRoute(routes.noMorePokemons);
                        }
                    } else {
                        setDisplayedPokemons(newDisplayedPokemons);
                        if (route.page !== routes.encounters.page) {
                            setRoute(routes.encounters);
                        }
                    }
                }
            }

            if (![routes.caught.page, routes.pokeball.page, routes.backpack.page].includes(route.page)) {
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
                        defaultRefill.setDate(defaultRefill.getDate() - ((defaultRefill.getDay() + (7 - 3)) % 7))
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
                setSettings(newSettings);
                saveTrainerSettings(states.trainer, newSettings);
            }
        }, 100);

        return () => {
            clearInterval(interval);
        }
    });
}