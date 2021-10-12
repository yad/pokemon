import { useEffect } from 'react';

import { getLastUuid } from "./core";
import { getEncounters } from "./App.fn";

export const registerRefresh = (setters, states, routes) => {
    const { setLastUUID, setRoute, setDisplayedPokemons } = setters;
    const { lastUUID, route, trainerAllCaught, trainerStatsPokedex, trainerVariants, settings } = states;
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
        }, 100);

        // returned function will be called on component unmount
        return () => {
            clearInterval(interval);
        }
    });
}