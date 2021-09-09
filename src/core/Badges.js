import {badges} from "./pokedex/index.json";

const getBadgeForTypeRegion = (type, region) => badges.find(({characterType, characterRegion}) => characterType === type && characterRegion === region);

export {getBadgeForTypeRegion};