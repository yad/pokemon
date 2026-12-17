#!/usr/bin/env node
/* eslint-disable */
// Vérifie et corrige la taille des images de public/img.
//   node tools/check-images.js           mode interactif
//   node tools/check-images.js --check   liste seulement (code de sortie 1 s'il y a des écarts)
//   node tools/check-images.js --auto    corrige automatiquement les écarts (code de sortie 1 s'il y a des écarts)

const fs = require("fs");
const path = require("path");
const readline = require("readline");
const { execFileSync } = require("child_process");

let sharp;
try {
    sharp = require("sharp");
} catch {
    console.error("Le module « sharp » manque. Installe-le avec : npm install --save-dev sharp");
    process.exit(2);
}
// Sans cache, un fichier réécrit est bien relu (et pas verrouillé sous Windows)
sharp.cache(false);

// Racine du projet : le premier dossier parent qui contient public/img,
// que le script soit à la racine ou dans tools/
function findRoot(dir) {
    if (fs.existsSync(path.join(dir, "public", "img"))) {
        return dir;
    }

    const parent = path.dirname(dir);
    if (parent === dir) {
        console.error("Dossier public/img introuvable au-dessus de " + __dirname);
        process.exit(2);
    }

    return findRoot(parent);
}

const ROOT = findRoot(__dirname);
const IMG = path.join(ROOT, "public", "img");
const BACKUP = path.join(ROOT, ".img-backup");

// Tailles relevées sur les images existantes.
// exact : la taille doit être exactement celle-ci ; sinon c'est un maximum.
const RULES = {
    pokemon: { width: 640, height: 640, exact: true },
    fakemon: { width: 640, height: 640, exact: true },
    maps: { width: 654, height: 400, exact: true },
    characters: { width: 700, height: 640 },
    badges: { width: 60, height: 60 },
};

const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };

async function inspect(folder, name) {
    const rule = RULES[folder];
    const file = path.join(IMG, folder, name);
    const ext = path.extname(name);
    const target = path.join(IMG, folder, name.slice(0, -ext.length) + ".png");
    const label = `${folder}/${name}`;

    let meta;
    try {
        meta = await sharp(file).metadata();
    } catch {
        return { label, unreadable: true };
    }

    // Une photo de téléphone peut être stockée tournée (orientation EXIF)
    const rotated = (meta.orientation || 1) >= 5;
    const width = rotated ? meta.height : meta.width;
    const height = rotated ? meta.width : meta.height;

    const problems = [];
    const wrongSize = rule.exact
        ? width !== rule.width || height !== rule.height
        : width > rule.width || height > rule.height;
    if (wrongSize) {
        const expected = `${rule.exact ? "" : "max "}${rule.width}x${rule.height}`;
        problems.push(`${width}x${height} au lieu de ${expected}`);
    }
    if (meta.format !== "png") {
        problems.push(`format ${meta.format} au lieu de png`);
    }
    if (ext !== ".png") {
        problems.push(`extension ${ext} au lieu de .png`);
    }
    if (!problems.length) {
        return null;
    }

    // Une simple différence de casse (.PNG) n'est pas un doublon
    const duplicate = target.toLowerCase() !== file.toLowerCase() && fs.existsSync(target);
    const enlarged = rule.exact && width < rule.width && height < rule.height;

    return { label, folder, file, target, rule, width, height, wrongSize, problems, duplicate, enlarged };
}

async function scan() {
    const issues = [];
    let total = 0;

    for (const folder of Object.keys(RULES)) {
        const dir = path.join(IMG, folder);
        if (!fs.existsSync(dir)) {
            continue;
        }

        const names = fs.readdirSync(dir).filter((name) => /\.(png|jpe?g|webp|gif|avif|tiff?)$/i.test(name));
        total += names.length;

        for (let i = 0; i < names.length; i += 32) {
            const found = await Promise.all(names.slice(i, i + 32).map((name) => inspect(folder, name)));
            issues.push(...found.filter(Boolean));
        }
    }

    return { issues, total };
}

// Rogne les marges entièrement transparentes
async function trimTransparent(buffer) {
    const { data, info } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let left = info.width, top = info.height, right = -1, bottom = -1;

    for (let y = 0; y < info.height; y++) {
        for (let x = 0; x < info.width; x++) {
            if (data[(y * info.width + x) * 4 + 3] > 0) {
                left = Math.min(left, x);
                right = Math.max(right, x);
                top = Math.min(top, y);
                bottom = Math.max(bottom, y);
            }
        }
    }

    if (right < 0) {
        return buffer;
    }

    return sharp(buffer)
        .extract({ left, top, width: right - left + 1, height: bottom - top + 1 })
        .png()
        .toBuffer();
}

async function fix(issue, mapFit) {
    const { folder, file, target, rule, wrongSize } = issue;

    let buffer = await sharp(file).rotate().toColourspace("srgb").png().toBuffer();

    if (wrongSize) {
        if (folder !== "maps") {
            buffer = await trimTransparent(buffer);
        }

        const options = rule.exact
            ? { fit: folder === "maps" ? mapFit : "contain", background: TRANSPARENT }
            : { fit: "inside", withoutEnlargement: true };

        buffer = await sharp(buffer)
            .ensureAlpha()
            .resize(rule.width, rule.height, options)
            .png({ compressionLevel: 9 })
            .toBuffer();
    }

    const backup = path.join(BACKUP, folder, path.basename(file));
    fs.mkdirSync(path.dirname(backup), { recursive: true });
    // La sauvegarde la plus ancienne est l'original : ne jamais l'écraser
    if (!fs.existsSync(backup)) {
        fs.copyFileSync(file, backup);
    }

    fs.rmSync(file);
    fs.writeFileSync(target, buffer);
}

function createPrompt() {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const lines = rl[Symbol.asyncIterator]();

    return {
        async ask(question, choices, fallback) {
            for (;;) {
                process.stdout.write(question);
                const { value, done } = await lines.next();
                if (done) {
                    return fallback;
                }
                const answer = value.trim().toLowerCase().charAt(0);
                if (choices.includes(answer)) {
                    return answer;
                }
                console.log(`Réponds par : ${choices.join(", ")}`);
            }
        },
        close: () => rl.close(),
    };
}

async function main() {
    const checkOnly = process.argv.includes("--check");
    const { issues, total } = await scan();

    if (!total) {
        console.error(`Aucune image trouvée dans ${IMG}`);
        process.exitCode = 2;
        return;
    }

    if (!issues.length) {
        console.log(`${total} images vérifiées, tout est conforme.`);
        return;
    }

    console.log(`${total} images vérifiées, ${issues.length} à corriger :\n`);
    for (const issue of issues) {
        const details = issue.unreadable ? "fichier illisible" : issue.problems.join(", ");
        console.log(`  ${issue.label} : ${details}`);
    }

    if (checkOnly) {
        process.exitCode = 1;
        return;
    }

    const prompt = createPrompt();
    let all = process.argv.includes("--auto");
    let fixed = 0;

    for (const issue of issues) {
        console.log(`\n${issue.label}`);

        if (issue.unreadable) {
            console.log("  Fichier illisible, à remplacer à la main.");
            continue;
        }
        if (issue.duplicate) {
            console.log(`  ${path.basename(issue.target)} existe déjà : garde un seul des deux fichiers.`);
            continue;
        }

        console.log(`  ${issue.problems.join(", ")}`);
        if (issue.enlarged) {
            console.log("  Image trop petite : elle sera agrandie et perdra en netteté.");
        }

        if (!all) {
            const answer = await prompt.ask("  Corriger ? [o]ui, [n]on, [t]out corriger, [q]uitter : ", ["o", "n", "t", "q"], "q");
            if (answer === "q") {
                break;
            }
            if (answer === "n") {
                continue;
            }
            all = answer === "t";
        }

        let mapFit = "contain";
        const ratioDiffers = Math.abs(issue.width / issue.height - issue.rule.width / issue.rule.height) > 0.01;
        if (issue.folder === "maps" && issue.wrongSize && ratioDiffers) {
            const answer = await prompt.ask("  Proportions différentes : [r]ogner les bords ou ajouter des [m]arges ? ", ["r", "m"], "m");
            mapFit = answer === "r" ? "cover" : "contain";
        }

        try {
            await fix(issue, mapFit);
            fixed++;
            console.log("  Corrigée.");
        } catch (error) {
            console.log(`  Échec : ${error.message}`);
        }
    }

    if (fixed) {
        console.log(`\n${fixed} image(s) corrigée(s). Originaux dans .img-backup/`);
        const answer = await prompt.ask("Mettre à jour src/assets.json ? [o]ui, [n]on : ", ["o", "n"], "n");
        if (answer === "o" || process.argv.includes("--auto")) {
            execFileSync(process.execPath, [path.join(ROOT, "tools", "Assets.js")], { cwd: ROOT, stdio: "inherit" });
            console.log("src/assets.json mis à jour.");
        }
    }

    prompt.close();
}

main().catch((error) => {
    console.error(error);
    process.exit(2);
});
