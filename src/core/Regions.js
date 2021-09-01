import dataPokedex from "./pokedex.json"

const getRegions = () => Object.keys(dataPokedex.reduce((acc, curr) => {
    acc[curr.region] = curr;
    return acc;
}, {}));

export {getRegions};