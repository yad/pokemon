/*
 * Compare visuellement les images officielles (tools/offimon) avec celles de tools/fakemon.
 *
 * Certains fichiers de tools/fakemon sont en réalité des visuels officiels : ils ne doivent
 * pas être renommés, seuls les vrais fakemon écrasés par offimon le doivent.
 *
 * Usage :
 *   node tools/_compare-offimon.js                  rapport dans la console
 *   node tools/_compare-offimon.js --json           écrit aussi tools/offimon-compare.json
 *   node tools/_compare-offimon.js --iou=0.9        recouvrement minimal des silhouettes (défaut 0.9)
 *   node tools/_compare-offimon.js --color=3        écart de couleur moyen maximal (défaut 3, sur 255)
 *   node tools/_compare-offimon.js --debug          affiche le score de chaque paire de même nom
 *   node tools/_compare-offimon.js --all            affiche aussi les cas sans collision
 *
 * Le script ne modifie aucune image.
 */
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const FAKEMON_DIR = "./tools/fakemon";
const OFFIMON_DIR = "./tools/offimon";
const MASK_SIZE = 32; // grille de comparaison des silhouettes
const COLOR_SIZE = 16; // grille de comparaison des couleurs
const ALPHA_THRESHOLD = 32; // alpha (0-255) à partir duquel un pixel fait partie du Pokémon
const FRAME = 3.2; // demi-largeur du cadre de comparaison, en écarts-types de la silhouette

const args = process.argv.slice(2);
const getArg = (name, fallback) => {
    const found = args.find(arg => arg.startsWith(`--${name}=`));
    return found ? found.split("=")[1] : fallback;
};
const minIou = Number.parseFloat(getArg("iou", "0.9"));
const maxColor = Number.parseFloat(getArg("color", "3"));
const writeJson = args.includes("--json");
const debug = args.includes("--debug");
const showAll = args.includes("--all");

/* ------------------------------ décodage PNG ------------------------------ */

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const CHANNELS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };

const paeth = (a, b, c) => {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    if (pa <= pb && pa <= pc) {
        return a;
    }
    return pb <= pc ? b : c;
};

const decodePng = (file) => {
    const buf = fs.readFileSync(file);
    if (!buf.subarray(0, 8).equals(PNG_SIGNATURE)) {
        throw new Error("signature PNG invalide");
    }

    let offset = 8;
    let header = null;
    let palette = null;
    let transparency = null;
    const idat = [];
    while (offset < buf.length) {
        const length = buf.readUInt32BE(offset);
        const type = buf.toString("ascii", offset + 4, offset + 8);
        const data = buf.subarray(offset + 8, offset + 8 + length);
        offset += 12 + length;
        if (type === "IHDR") {
            header = {
                width: data.readUInt32BE(0),
                height: data.readUInt32BE(4),
                bitDepth: data[8],
                colorType: data[9],
                interlace: data[12]
            };
        } else if (type === "PLTE") {
            palette = data;
        } else if (type === "tRNS") {
            transparency = data;
        } else if (type === "IDAT") {
            idat.push(data);
        } else if (type === "IEND") {
            break;
        }
    }

    if (!header) {
        throw new Error("IHDR manquant");
    }
    const { width, height, bitDepth, colorType, interlace } = header;
    if (interlace !== 0) {
        throw new Error("PNG entrelacé non géré");
    }
    if (bitDepth !== 8) {
        throw new Error(`profondeur ${bitDepth} bits non gérée`);
    }

    const channels = CHANNELS[colorType];
    const bpp = channels;
    const stride = width * channels;
    const raw = zlib.inflateSync(Buffer.concat(idat));
    const pixels = Buffer.alloc(stride * height);

    for (let y = 0; y < height; y++) {
        const filter = raw[y * (stride + 1)];
        const src = y * (stride + 1) + 1;
        const dst = y * stride;
        for (let x = 0; x < stride; x++) {
            const left = x >= bpp ? pixels[dst + x - bpp] : 0;
            const up = y > 0 ? pixels[dst + x - stride] : 0;
            const upLeft = y > 0 && x >= bpp ? pixels[dst + x - stride - bpp] : 0;
            let value = raw[src + x];
            if (filter === 1) {
                value += left;
            } else if (filter === 2) {
                value += up;
            } else if (filter === 3) {
                value += (left + up) >> 1;
            } else if (filter === 4) {
                value += paeth(left, up, upLeft);
            }
            pixels[dst + x] = value & 0xff;
        }
    }

    // conversion en RGBA
    const rgba = Buffer.alloc(width * height * 4);
    for (let i = 0; i < width * height; i++) {
        const o = i * 4;
        if (colorType === 6) {
            pixels.copy(rgba, o, i * 4, i * 4 + 4);
        } else if (colorType === 2) {
            rgba[o] = pixels[i * 3];
            rgba[o + 1] = pixels[i * 3 + 1];
            rgba[o + 2] = pixels[i * 3 + 2];
            rgba[o + 3] = 255;
        } else if (colorType === 0) {
            rgba[o] = rgba[o + 1] = rgba[o + 2] = pixels[i];
            rgba[o + 3] = 255;
        } else if (colorType === 4) {
            rgba[o] = rgba[o + 1] = rgba[o + 2] = pixels[i * 2];
            rgba[o + 3] = pixels[i * 2 + 1];
        } else if (colorType === 3) {
            const index = pixels[i];
            rgba[o] = palette[index * 3];
            rgba[o + 1] = palette[index * 3 + 1];
            rgba[o + 2] = palette[index * 3 + 2];
            rgba[o + 3] = transparency && index < transparency.length ? transparency[index] : 255;
        }
    }

    return { width, height, rgba };
};

/* ------------------------------- comparaison ------------------------------ */

// Le visuel officiel présent dans fakemon/ est parfois une version réduite, recadrée ou recompressée de
// celui d'offimon/ : une comparaison pixel à pixel les juge différents. On recale donc chaque image sur
// le centre de masse et l'étendue (écart-type) de sa silhouette, ce qui compense décalage et échelle,
// puis on compare la couverture du canal alpha et les couleurs moyennes sur une grille grossière.
const features = ({ width, height, rgba }) => {
    let count = 0;
    let sumX = 0;
    let sumY = 0;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (rgba[(y * width + x) * 4 + 3] > ALPHA_THRESHOLD) {
                count++;
                sumX += x;
                sumY += y;
            }
        }
    }
    const mask = new Float32Array(MASK_SIZE * MASK_SIZE);
    const color = new Float32Array(COLOR_SIZE * COLOR_SIZE * 3).fill(255);
    if (!count) {
        return { mask, color };
    }
    const centerX = sumX / count;
    const centerY = sumY / count;
    let variance = 0;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (rgba[(y * width + x) * 4 + 3] > ALPHA_THRESHOLD) {
                variance += (x - centerX) ** 2 + (y - centerY) ** 2;
            }
        }
    }
    const sigma = Math.sqrt(variance / count);
    const half = FRAME * sigma;
    const cellOf = (value, center, size) => Math.floor((value - center + half) * size / (2 * half));

    const colorSum = new Float32Array(COLOR_SIZE * COLOR_SIZE * 3);
    const colorCount = new Float32Array(COLOR_SIZE * COLOR_SIZE);
    for (let y = 0; y < height; y++) {
        const my = cellOf(y, centerY, MASK_SIZE);
        const cy = cellOf(y, centerY, COLOR_SIZE);
        if (my < 0 || my >= MASK_SIZE) {
            continue;
        }
        for (let x = 0; x < width; x++) {
            const mx = cellOf(x, centerX, MASK_SIZE);
            const cx = cellOf(x, centerX, COLOR_SIZE);
            if (mx < 0 || mx >= MASK_SIZE) {
                continue;
            }
            const i = (y * width + x) * 4;
            const alpha = rgba[i + 3] / 255;
            if (rgba[i + 3] > ALPHA_THRESHOLD) {
                mask[my * MASK_SIZE + mx]++;
            }
            const cell = cy * COLOR_SIZE + cx;
            for (let c = 0; c < 3; c++) {
                // couleur composée sur fond blanc : les pixels transparents sont tous pareils
                colorSum[cell * 3 + c] += rgba[i + c] * alpha + 255 * (1 - alpha);
            }
            colorCount[cell]++;
        }
    }
    const cellArea = ((2 * half) / MASK_SIZE) ** 2;
    for (let cell = 0; cell < MASK_SIZE * MASK_SIZE; cell++) {
        mask[cell] = Math.min(1, mask[cell] / cellArea);
    }
    for (let cell = 0; cell < COLOR_SIZE * COLOR_SIZE; cell++) {
        if (colorCount[cell]) {
            for (let c = 0; c < 3; c++) {
                color[cell * 3 + c] = colorSum[cell * 3 + c] / colorCount[cell];
            }
        }
    }
    return { mask, color };
};

// "iou" = indice de Jaccard pondéré des couvertures (1 = silhouettes identiques)
const similarity = (a, b) => {
    let inter = 0;
    let union = 0;
    for (let i = 0; i < a.mask.length; i++) {
        inter += Math.min(a.mask[i], b.mask[i]);
        union += Math.max(a.mask[i], b.mask[i]);
    }
    let sum = 0;
    for (let i = 0; i < a.color.length; i++) {
        sum += Math.abs(a.color[i] - b.color[i]);
    }
    return {
        iou: union ? inter / union : 1,
        color: sum / a.color.length
    };
};

const isSame = ({ iou, color }) => iou >= minIou && color <= maxColor;
// plus petit = plus ressemblant
const rank = ({ iou, color }) => color + (1 - iou) * 100;

/* --------------------------------- fichiers ------------------------------- */

// "3-mega-x-grass-poison.png" -> { id: 3, variant: "", letter: "x" } ; "3-mega-x.png" pareil.
const parseMega = (file) => {
    const parts = path.basename(file, ".png").split("-");
    const mega = parts.indexOf("mega");
    if (mega === -1) {
        return null;
    }
    return {
        id: Number.parseInt(parts[0], 10),
        variant: parts.slice(1, mega).join("-"),
        letter: parts[mega + 1],
        suffix: parts.slice(mega + 2).join("-")
    };
};
const slotOf = ({ id, variant, letter }) => [id, variant, letter].filter(Boolean).join("-");

const offFiles = fs.readdirSync(OFFIMON_DIR).filter(file => file.endsWith(".png")).sort();
const fakeFiles = fs.readdirSync(FAKEMON_DIR).filter(file => file.endsWith(".png")).sort();

const errors = [];
const load = (dir, file) => {
    try {
        return decodePng(path.join(dir, file));
    } catch (error) {
        errors.push(`${dir}/${file} : ${error.message}`);
        return null;
    }
};

console.log(`Lecture de ${fakeFiles.length} image(s) fakemon et ${offFiles.length} image(s) offimon...`);
const fakeFeatures = {};
fakeFiles.forEach(file => {
    const image = load(FAKEMON_DIR, file);
    if (image) {
        fakeFeatures[file] = features(image);
    }
});

const round = (value, digits) => Number(value.toFixed(digits));

const results = [];
offFiles.forEach(offFile => {
    const offImage = load(OFFIMON_DIR, offFile);
    if (!offImage) {
        return;
    }
    const offFeatures = features(offImage);
    const info = parseMega(offFile);

    let best = null;
    Object.entries(fakeFeatures).forEach(([file, fake]) => {
        const score = similarity(offFeatures, fake);
        if (!best || rank(score) < rank(best)) {
            best = { file, ...score };
        }
    });

    // fakemon qui occupe le même nom une fois copié dans assets/img/fakemon (id-variant-mega-lettre)
    const sameSlot = fakeFiles.find(file => {
        const fake = parseMega(file);
        return fake && info && slotOf(fake) === slotOf(info);
    });
    const slotScore = sameSlot && fakeFeatures[sameSlot] ? similarity(offFeatures, fakeFeatures[sameSlot]) : null;

    if (debug && sameSlot && slotScore) {
        console.log(`  ${offFile.padEnd(18)} / ${sameSlot.padEnd(38)} iou=${round(slotScore.iou, 3)} couleur=${round(slotScore.color, 1)}`);
    }

    results.push({
        official: offFile,
        sameSlot: sameSlot || null,
        sameSlotScore: slotScore && { iou: round(slotScore.iou, 3), color: round(slotScore.color, 1) },
        bestMatch: best ? best.file : null,
        bestScore: best && { iou: round(best.iou, 3), color: round(best.color, 1) },
        isDuplicate: Boolean(best) && isSame(best)
    });
});

/* --------------------------------- rapport -------------------------------- */

const duplicates = results.filter(result => result.isDuplicate);
const collisions = results.filter(result => result.sameSlot);
// fakemon réellement écrasés : même emplacement, mais l'image du fakemon n'est PAS la copie de l'officiel
const overwritten = collisions.filter(result => !(result.isDuplicate && result.bestMatch === result.sameSlot));

console.log("");
console.log(`${results.length} image(s) officielle(s) analysée(s), seuils : silhouette >= ${minIou}, couleur <= ${maxColor}`);
console.log(`  ${collisions.length} collision(s) de nom avec tools/fakemon`);
console.log(`  ${duplicates.length} officielle(s) déjà présente(s) dans tools/fakemon (même visuel)`);
console.log("");

console.log("== Visuels officiels présents dans tools/fakemon (à ne pas renommer) ==");
duplicates.forEach(({ official, bestMatch, bestScore, sameSlot }) => {
    const note = bestMatch === sameSlot ? "même emplacement" : (sameSlot ? `ATTENTION emplacement ${sameSlot} occupé par un autre visuel` : "autre emplacement");
    console.log(`  ${official.padEnd(18)} = ${bestMatch.padEnd(38)} (silhouette ${bestScore.iou}, couleur ${bestScore.color})  ${note}`);
});

console.log("");
console.log("== Vrais fakemon écrasés par un officiel (à renommer) ==");

// Seules les lettres X, Y et Z sont utilisées pour les Méga.
const LETTERS = ["x", "y", "z"];
const duplicateFiles = new Set(duplicates.map(({ bestMatch }) => bestMatch));
const overwrittenFiles = new Set(overwritten.map(({ sameSlot }) => sameSlot));
const keyOf = ({ id, variant }) => `${id}-${variant}`;

// par id+variante : lettres des officiels, et vrais fakemon conservés (ni doublons de l'officiel, ni écrasés)
const officialLetters = {};
const keptFiles = {};
offFiles.forEach(file => {
    const info = parseMega(file);
    if (info) {
        officialLetters[keyOf(info)] = officialLetters[keyOf(info)] || new Set();
        officialLetters[keyOf(info)].add(info.letter);
    }
});
fakeFiles.forEach(file => {
    const info = parseMega(file);
    if (info && !duplicateFiles.has(file) && !overwrittenFiles.has(file)) {
        keptFiles[keyOf(info)] = keptFiles[keyOf(info)] || [];
        keptFiles[keyOf(info)].push({ file, letter: info.letter });
    }
});

const groups = {};
overwritten.forEach(({ official, sameSlot }) => {
    const info = parseMega(sameSlot);
    const key = keyOf(info);
    groups[key] = groups[key] || {
        id: info.id,
        variant: info.variant,
        official: [...officialLetters[key]].sort(),
        displaced: [],
        kept: keptFiles[key] || []
    };
    groups[key].displaced.push({ file: sameSlot, letter: info.letter, official });
});

const proposals = [];
const conflicts = [];
Object.values(groups).forEach(group => {
    const used = new Set([...group.official, ...group.kept.map(({ letter }) => letter)]);
    const free = LETTERS.filter(letter => !used.has(letter));
    if (group.displaced.length > free.length) {
        conflicts.push(group);
        return;
    }
    group.displaced.forEach(({ file, official }, index) => {
        const parts = path.basename(file, ".png").split("-");
        parts[parts.indexOf("mega") + 1] = free[index];
        const renamed = `${parts.join("-")}.png`;
        proposals.push({ official, from: file, to: renamed, letter: free[index] });
        console.log(`  ${file.padEnd(38)} -> ${renamed}   (écrasé par ${official})`);
    });
});
if (!proposals.length) {
    console.log("  aucun");
}

if (conflicts.length) {
    console.log("");
    console.log("== À arbitrer : aucune lettre X/Y/Z libre (supprimer un fichier pour en libérer une) ==");
    conflicts.forEach(group => {
        const used = new Set([...group.official, ...group.kept.map(({ letter }) => letter)]);
        const free = LETTERS.filter(letter => !used.has(letter));
        const count = group.displaced.length;
        console.log(`  #${group.id}${group.variant ? ` (${group.variant})` : ""} : ${count} fakemon à placer, ${free.length} lettre(s) libre(s)`);
        group.displaced.forEach(({ file, official }) => console.log(`      ${file}   (écrasé par ${official})`));
        group.kept.forEach(({ file }) => console.log(`      ${file}   (conservé)`));
    });
    console.log("  -> node tools/_rename-fakemon.js --apply propose de choisir le fichier à supprimer.");
}

console.log("");
console.log("== Fakemon non-officiels sans collision ==");
const collisionFiles = new Set(collisions.map(({ sameSlot }) => sameSlot));
const orphans = results.filter(result => result.isDuplicate && !collisionFiles.has(result.bestMatch));
console.log(`  ${showAll ? "" : "(utiliser --all pour le détail) "}${orphans.length} officielle(s) retrouvée(s) sous un autre nom hors collision`);
if (showAll) {
    orphans.forEach(({ official, bestMatch }) => console.log(`  ${official} = ${bestMatch}`));
}

if (errors.length) {
    console.log("");
    console.log(`${errors.length} fichier(s) illisible(s) :`);
    errors.forEach(error => console.log(`  ${error}`));
}

if (writeJson) {
    fs.writeFileSync("./tools/offimon-compare.json", JSON.stringify({ minIou, maxColor, results, proposals, groups: Object.values(groups) }, null, 4));
    console.log("");
    console.log("Rapport écrit dans tools/offimon-compare.json");
}
