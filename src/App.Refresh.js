import { useEffect } from 'react';

import { getLastUuid, getConfig, saveTrainerSettings } from "./core";
import { getEncounters } from "./App.fn";

export const registerRefresh = (setters, states, routes) => {
    const { setLastUUID, setRoute, setDisplayedPokemons, setSettings } = setters;
    const { lastUUID, route, trainerAllCaught, trainerStatsPokedex, trainerVariants, settings } = states;
    const { pokeballs } = getConfig();
    useEffect(() => {
        const interval = setInterval(() => {
            if (route.page === routes.encounters.page || route.id === routes.noMorePokemons.id) {
                const uuid = getLastUuid();
                if (uuid !== lastUUID) {
                    setLastUUID(uuid);
                    const newDisplayedPokemons = getEncounters(trainerAllCaught, trainerStatsPokedex, trainerVariants, settings.region);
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
                    delete settings[oldKey];

                    const key = `lastReFill-${pokeball}`;
                    if (!settings[key]) {
                        const defaultRefill = new Date();
                        defaultRefill.setDate(defaultRefill.getDate() - ((defaultRefill.getDay() + (7 - 3)) % 7))
                        defaultRefill.setHours(9);
                        defaultRefill.setMinutes(0);
                        defaultRefill.setSeconds(0);
                        defaultRefill.setMilliseconds(0);
                        settings[key] = defaultRefill.getTime();
                    }

                    if (!settings[pokeball]) {
                        settings[pokeball] = defaultAmount;
                    }

                    let addAmount = 0;
                    let pastTime = settings[key];
                    while (pastTime + timer < reFill) {
                        addAmount += 1;
                        pastTime += timer;
                        mustSave = true;
                    }

                    if (mustSave) {
                        console.log(pokeball, addAmount, pastTime)
                        let amount = settings[pokeball] + addAmount;
                        amount = amount > 100 ? 100 : amount;
                        settings[pokeball] = amount;

                        settings[key] = pastTime;

                        setSettings(settings);
                        saveTrainerSettings(states.trainer, settings);
                    }
                });
            }
        }, 100);

        // returned function will be called on component unmount
        return () => {
            clearInterval(interval);
        }
    });
}