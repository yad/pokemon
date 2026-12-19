const fs = require("node:fs");
const path = require("node:path");

function prepareAssets(root = path.join(__dirname, "..")) {
    const assets = path.join(root, "assets");
    if (!fs.existsSync(path.join(assets, "img"))) {
        throw new Error("Sources assets/img absentes : lancer npm run migration-asset avant les outils d'images.");
    }
    return assets;
}

module.exports = { prepareAssets };
