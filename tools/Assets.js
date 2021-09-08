const Path = require("path");
const fs = require("fs");
const files = [];

const replaceAll = (str, find, replace) => str.replace(new RegExp(find, 'g'), replace);

const throughDirectory = (Directory) => {
    fs.readdirSync(Directory).forEach(File => {
        const Absolute = Path.join(Directory, File);
        if (fs.statSync(Absolute).isDirectory()) {
            throughDirectory(Absolute);
        } else {
            files.push(Absolute);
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