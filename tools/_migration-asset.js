#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");

function migrateAssets(root = path.join(__dirname, "..")) {
    if (fs.existsSync(path.join(root, "assets/img"))) {
        throw new Error("Migration deja effectuee : assets/img existe. Modifier les sources directement dans assets/img.");
    }
    fs.cpSync(path.join(root, "public/img"), path.join(root, "assets/img"), {
        recursive: true,
        force: false,
    });
}

if (require.main === module) {
    try {
        migrateAssets();
        console.log("Sources copiees dans assets/img. Compression : npm run compress-images");
    } catch (error) {
        console.error(error);
        process.exitCode = 1;
    }
}

module.exports = { migrateAssets };
