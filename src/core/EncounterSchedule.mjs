import { SAFARI_REGION } from './Safari.js';

export const getNextEncounterDate = (region, now = new Date()) => {
    const date = new Date(now);
    if (region === SAFARI_REGION) {
        date.setHours(24, 0, 0, 0);
    } else {
        date.setSeconds(0, 0);
        date.setMinutes(date.getMinutes() + 1);
    }
    return date;
};

export const formatEncounterDate = (region, now = new Date()) => {
    const date = getNextEncounterDate(region, now);
    const options = region === SAFARI_REGION
        ? { dateStyle: 'short', timeStyle: 'short' }
        : { hour: '2-digit', minute: '2-digit' };
    return new Intl.DateTimeFormat('fr-FR', options).format(date);
};

export const getNextEncounterMessage = (region, now = new Date()) => (
    `Prochaine rencontre possible : ${formatEncounterDate(region, now)}.`
);
