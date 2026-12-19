const getImageUrl = image => image.replace(/^(?<file>\/?img\/.*)\.(?:png|jpe?g)$/i, "$<file>.webp");

const migrateImageIdentifiers = value => {
    if (Array.isArray(value)) {
        return value.map(migrateImageIdentifiers);
    }
    if (value === null || typeof value !== "object") {
        return value;
    }
    return Object.fromEntries(Object.entries(value).map(([key, item]) => {
        if (["img", "icon"].includes(key) && typeof item === "string") {
            return [key, getImageUrl(item)];
        }
        if (key === "variants" && Array.isArray(item)) {
            const variants = item.map(variant => (typeof variant === "string"
                ? getImageUrl(variant)
                : migrateImageIdentifiers(variant)));
            return [key, [...new Set(variants)]];
        }
        return [key, migrateImageIdentifiers(item)];
    }));
};

export {getImageUrl, migrateImageIdentifiers};
