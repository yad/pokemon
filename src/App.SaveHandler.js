import { useEffect, useRef } from 'react';
import { useFilePicker } from 'use-file-picker';

import { saveTrainerProfile, migrateImageIdentifiers } from "./core";

import { addRegionCaught } from "./App.fn";

export const useSaveHandler = (states, setters) => {
    const { trainerAllCaught, trainerStatsPokedex, trainerVariants, trainer } = states;
    const { setRoute } = setters;
    const { openFilePicker, filesContent, loading } = useFilePicker({
        accept: '.json',
    });
    const processedFile = useRef(null);
    const latestSetRoute = useRef(setRoute);

    useEffect(() => {
        latestSetRoute.current = setRoute;
    });

    useEffect(() => {
        if (loading || filesContent.length !== 1) {
            return;
        }

        const [{ content }] = filesContent;
        const fileKey = `${trainer}:${content}`;
        if (!content || processedFile.current === fileKey) {
            return;
        }
        processedFile.current = fileKey;

        try {
            const data = migrateImageIdentifiers(JSON.parse(content));
            if (!data || typeof data !== 'object' || Array.isArray(data)) {
                throw new Error('Le fichier de sauvegarde est invalide.');
            }

            let nextAllCaught = trainerAllCaught;
            let nextStats = { ...trainerStatsPokedex };
            const profileValues = {};

            if (data.caught && typeof data.caught === 'object') {
                Object.entries(data.caught).forEach(([region, caught]) => {
                    if (!caught || typeof caught !== 'object') {
                        return;
                    }
                    Object.entries(caught).forEach(([uuid, pokemon]) => {
                        const result = addRegionCaught(nextAllCaught, nextStats, region, uuid, pokemon);
                        nextAllCaught = result.newTrainerAllCaught;
                        nextStats = result.newTrainerStatsPokedex;
                    });
                });
                profileValues.caught = nextAllCaught;
            }

            if (data.pokedex && typeof data.pokedex === 'object') {
                nextStats = Object.entries(data.pokedex).reduce((pokedex, [id, pokemon]) => {
                    const current = pokedex[id] || {};
                    const count = Math.max(current.count || 0, pokemon.count || 0);
                    pokedex[id] = {
                        ...current,
                        ...pokemon,
                        count,
                        status: count ? "caught" : pokemon.status || current.status,
                    };
                    return pokedex;
                }, nextStats);
            }

            if (data.caught || data.pokedex) {
                profileValues.pokedex = nextStats;
            }

            if (data.settings && typeof data.settings === 'object') {
                profileValues.settings = {
                    ...data.settings,
                    "lastSave": Date.now()
                };
            }

            if (Array.isArray(data.variants)) {
                profileValues.variants = Array.from(new Set([...trainerVariants, ...data.variants]));
            }

            if (Object.keys(profileValues).length === 0) {
                throw new Error('Le fichier ne contient aucune donnée restaurable.');
            }

            if (!saveTrainerProfile(trainer, profileValues)) {
                throw new Error('Unable to write restored save');
            }

            document.location.reload();
        } catch (error) {
            processedFile.current = null;
            console.error('Unable to restore save:', error);
            latestSetRoute.current({
                "page": "character",
                "message": "La restauration a échoué. La sauvegarde n’a pas été modifiée.",
                "action": () => latestSetRoute.current({ "page": "encounters" }),
            });
        }
    }, [filesContent, loading, trainer, trainerAllCaught, trainerStatsPokedex, trainerVariants]);

    return { openFilePicker };
};
