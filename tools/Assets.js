const path = require("path");
const fs = require("fs");
const files = [];

const throughDirectory = (dir) => {
    fs.readdirSync(dir).forEach(file => {
        // .DS_Store et autres fichiers cachés (macOS)
        if (file.startsWith(".")) {
            return;
        }

        const absolutePath = path.join(dir, file);
        if (fs.statSync(absolutePath).isDirectory()) {
            throughDirectory(absolutePath);
        } else {
            files.push(absolutePath);
        }
    });
}

throughDirectory("./public/img/");

const assets = files.map((file) => ({
    url: "/" + path.relative("public", file).split(path.sep).join("/"),
    revision: null
}));

fs.writeFile("./src/assets.json", JSON.stringify(assets, null, 4), (err) => {
    if (err) {
        return console.log(err);
    }
});