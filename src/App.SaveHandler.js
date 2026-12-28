import { useEffect, useRef } from 'react';
import { useFilePicker } from 'use-file-picker';

import {
    saveTrainerCaught, saveTrainerPokedex, saveTrainerSettings, saveTrainerVariants, migrateImageIdentifiers
} from "./core";

import { addRegionCaught } from "./App.fn";

export const useSaveHandler = (states) => {
    const { trainerAllCaught, trainerStatsPokedex, trainerVariants, trainer } = states;
    const { openFilePicker, filesContent, loading } = useFilePicker({
        accept: '.json',
    });
    const processedFile = useRef(null);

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
                saveTrainerCaught(trainer, nextAllCaught);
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
                saveTrainerPokedex(trainer, nextStats);
            }

            if (data.settings && typeof data.settings === 'object') {
                saveTrainerSettings(trainer, {
                    ...data.settings,
                    "lastSave": Date.now()
                });
            }

            if (Array.isArray(data.variants)) {
                const nextVariants = Array.from(new Set([...trainerVariants, ...data.variants]));
                saveTrainerVariants(trainer, nextVariants);
            }

            document.location.reload();
        } catch (error) {
            processedFile.current = null;
            console.error('Unable to restore save:', error);
        }
    }, [filesContent, loading, trainer, trainerAllCaught, trainerStatsPokedex, trainerVariants]);

    return { openFilePicker };
};
