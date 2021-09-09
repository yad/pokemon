import {getBadgeForTypeRegion, getBadgesForRegion} from './Badges';
import {getConfig} from './Config';
import {getTrainerPokedex, generateEncounters, getNextLegendariesEncounters, getPokedexRarity, hasAllPokemonType, getAllTrainerUuidForId} from './Encounters';
import {getSumRatesPokemons, getPokedex} from './Pokedex';
import {getRegions, getTrainerRegions} from './Regions';
import {getProfiles, getSave, saveTrainerCaught, saveTrainerSettings, resetSave} from './Saves';
import {getColor, getTypeLabel} from './Types';

export {
    getBadgeForTypeRegion,
    getBadgesForRegion,
    getConfig,
    getTrainerPokedex,
    generateEncounters,
    getNextLegendariesEncounters,
    getPokedexRarity,
    hasAllPokemonType,
    getAllTrainerUuidForId,
    getSumRatesPokemons,
    getPokedex,
    getRegions,
    getTrainerRegions,
    getProfiles,
    getSave,
    saveTrainerCaught,
    saveTrainerSettings,
    resetSave,
    getColor,
    getTypeLabel
};