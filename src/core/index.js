import {getBadgeForTypeRegion, getBadgesForRegion} from './Badges';
import {getConfig} from './Config';
import {getLastUuid, getTrainerPokedex, generateEncounters, getNextLegendariesEncounters, getPokedexRarity, hasAllPokemonType, shouldEvolve, getAllTrainerUuidForId} from './Encounters';
import {getSumRatesPokemons, getPokedex, getChainEvolution} from './Pokedex';
import {getRegions, isRegionCompleted, isNextRegionUnlocked, getTrainerRegions} from './Regions';
import {getProfiles, getSave, saveTrainerCaught, saveTrainerPokedex, saveTrainerSettings, resetSave} from './Saves';
import {getColor, getTypeLabel} from './Types';

export {
    getBadgeForTypeRegion,
    getBadgesForRegion,
    getConfig,
    getLastUuid,
    getTrainerPokedex,
    generateEncounters,
    getNextLegendariesEncounters,
    getPokedexRarity,
    hasAllPokemonType,
    shouldEvolve,
    getAllTrainerUuidForId,
    getSumRatesPokemons,
    getPokedex,
    getChainEvolution,
    getRegions,
    isRegionCompleted,
    isNextRegionUnlocked,
    getTrainerRegions,
    getProfiles,
    getSave,
    saveTrainerCaught,
    saveTrainerPokedex,
    saveTrainerSettings,
    resetSave,
    getColor,
    getTypeLabel
};