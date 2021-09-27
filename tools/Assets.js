const Path = require("path");
const fs = require("fs");
const files = [];

const replaceAll = (str, find, replace) => str.replace(new RegExp(find, 'g'), replace);

const throughDirectory = (dir) => {
    fs.readdirSync(dir).forEach(file => {
        const absolutePath = Path.join(dir, file);
        if (fs.statSync(absolutePath).isDirectory()) {
            throughDirectory(absolutePath);
        } else {
            files.push(absolutePath);
        }
    });
}

throughDirectory("./public/img/");

const assets = files.map((file) => ({
    url: replaceAll(replaceAll(file, "public\\\\", "/"), "\\\\", "/"),
    revision: null
}));

fs.writeFile("./src/assets.json", JSON.stringify(assets, null, 4), (err) => {
    if (err) {
        return console.log(err);
    }
});