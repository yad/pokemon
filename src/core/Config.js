const getConfig = () => {
    const devConfig = {
        maxGenerationPokemon: 9
    };
    const config = {
        maxDisplayPokemon: 10,
        maxGenerationPokemon: 151,
        // eslint-disable-next-line no-undef
        ...(JSON.stringify(process.env.NODE_ENV) === "production" ? {} : devConfig)
    }

    return config;
}

export {getConfig};