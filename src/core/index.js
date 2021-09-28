import {getBadgeForTypeRegion, getBadgesForRegion} from './Badges';
import {getConfig} from './Config';
import {getLastUuid, getTrainerPokedex, generateEncounters, getNextLegendariesEncounters, getPokedexRarity, hasAllPokemonType, shouldEvolve, getAllTrainerUuidForId} from './Encounters';
import {getSumRatesPokemons, getPokedex, getChainEvolution} from './Pokedex';
import {getRegions, isRegionRadarUnlocked, isRegionCompleted, isRegionUnlocked, isNextRegionUnlocked, getTrainerRegions} from './Regions';
import {getProfiles, getSave, saveTrainerCaught, saveTrainerPokedex, saveTrainerSettings, saveTrainerVariants, getLastSaveProfile, resetSave} from './Saves';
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
    isRegionRadarUnlocked,
    isRegionCompleted,
    isRegionUnlocked,
    isNextRegionUnlocked,
    getTrainerRegions,
    getProfiles,
    getSave,
    saveTrainerCaught,
    saveTrainerPokedex,
    saveTrainerSettings,
    saveTrainerVariants,
    getLastSaveProfile,
    resetSave,
    getColor,
    getTypeLabel
};