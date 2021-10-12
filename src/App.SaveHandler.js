import { useFilePicker } from 'use-file-picker';

import {
    saveTrainerCaught, saveTrainerPokedex, saveTrainerVariants
} from "./core";

import { addRegionCaught } from "./App.fn";

export const getSaveHandler = (states) => {
    const { trainerAllCaught, trainerStatsPokedex, trainerVariants, trainer } = states;
    const [openFileSelector, { filesContent, loading }] = useFilePicker({
        accept: '.json',
    });

    if (filesContent.length === 1 && !loading) {
        try {
            const data = JSON.parse(filesContent[0].content);

            if (data.caught) {
                let newTrainerAllCaught = trainerAllCaught;
                let newTrainerStatsPokedex = trainerStatsPokedex;
                Object.entries(data.caught).forEach(([region, caught]) => Object.entries(caught).forEach(([uuid, pokemon]) => {
                    const result = addRegionCaught(newTrainerAllCaught, newTrainerStatsPokedex, region, uuid, pokemon);
                    // eslint-disable-next-line prefer-destructuring
                    newTrainerAllCaught = result.newTrainerAllCaught;
                    // eslint-disable-next-line prefer-destructuring
                    newTrainerStatsPokedex = result.newTrainerStatsPokedex;
                }));
                saveTrainerCaught(trainer, newTrainerAllCaught);
                saveTrainerPokedex(trainer, newTrainerStatsPokedex);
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

    return { openFileSelector };
};