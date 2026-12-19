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

    if (filesContent.length === 1 && !loading) {
        try {
            const data = migrateImageIdentifiers(JSON.parse(filesContent[0].content));

            let newTrainerAllCaught = trainerAllCaught;
            let newTrainerStatsPokedex = data.pokedex ? {} : trainerStatsPokedex;
            if (data.caught) {
                Object.entries(data.caught).forEach(([region, caught]) => Object.entries(caught).forEach(([uuid, pokemon]) => {
                    const result = addRegionCaught(newTrainerAllCaught, newTrainerStatsPokedex, region, uuid, pokemon);
                    ({ newTrainerAllCaught, newTrainerStatsPokedex } = result);
                }));
                saveTrainerCaught(trainer, newTrainerAllCaught);
            }

            if (data.pokedex) {
                newTrainerStatsPokedex = Object.entries(data.pokedex).reduce((pokedex, [id, pokemon]) => {
                    const current = trainerStatsPokedex[id] || {};
                    const count = Math.max(current.count || 0, pokemon.count || 0);
                    pokedex[id] = {
                        ...current,
                        ...pokemon,
                        count,
                        status: count ? "caught" : pokemon.status || current.status
                    };
                    return pokedex;
                }, {...trainerStatsPokedex});
            }

            if (data.caught || data.pokedex) {
                saveTrainerPokedex(trainer, newTrainerStatsPokedex);
            }

            if (data.settings) {
                saveTrainerSettings(trainer, {
                    ...data.settings,
                    "lastSave": Date.now()
                });
            }

            if (data.variants) {
                const newTrainerVariants = Array.from(new Set([...trainerVariants, ...data.variants]));
                saveTrainerVariants(trainer, newTrainerVariants);
            }

            document.location.reload();
        } catch (error) {
            console.log(error)
        }
    }

    return { openFilePicker };
};