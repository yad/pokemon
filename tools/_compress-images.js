#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const sharp = require("sharp");
const { prepareAssets } = require("./_images");

async function compressImages(root = path.join(__dirname, "..")) {
    const assets = prepareAssets(root);
    let before = 0, after = 0, count = 0, skipped = 0;
    const errors = [];

    async function walk(relative) {
        const entries = fs.readdirSync(
            path.join(assets, relative),
            { withFileTypes: true }
        );

        const names = entries
            .filter(entry => !entry.isDirectory())
            .map(entry => entry.name.replace(/\.(?:png|jpe?g)$/i, ".webp"));

        if (new Set(names).size !== names.length) {
            throw new Error(
                `Collision WebP dans ${relative} : plusieurs sources ont le meme nom sans extension.`
            );
        }

        for (const entry of entries) {
            const file = path.join(relative, entry.name);

            if (entry.isDirectory()) {
                await walk(file);
                continue;
            }

            const sourcePath = path.join(assets, file);
            const outputFile = file.replace(/\.(?:png|jpe?g)$/i, ".webp");
            const target = path.join(root, "public", outputFile);

            // Vérifie si le WebP existe et est déjà à jour
            if (outputFile !== file && fs.existsSync(target)) {
                const sourceStat = fs.statSync(sourcePath);
                const targetStat = fs.statSync(target);

                if (targetStat.mtimeMs >= Math.max(sourceStat.mtimeMs, sourceStat.ctimeMs)) {
                    console.log(`Déjà à jour, ignoré : ${file}`);
                    skipped++;
                    continue;
                }
            }

            console.log(`Compression de ${file}...`);

            const source = fs.readFileSync(sourcePath);
            let output = source;

            try {
                if (outputFile !== file) {
                    output = await sharp(source, { animated: true })
                        .rotate()
                        .webp({ quality: 85, effort: 6 })
                        .toBuffer();
                }
            } catch (error) {
                errors.push(
                    new Error(`${file}: ${error.message}`, { cause: error })
                );
                continue;
            }

            fs.mkdirSync(path.dirname(target), { recursive: true });

            const temporary = `${target}.${process.pid}.tmp`;

            try {
                fs.writeFileSync(temporary, output, { flag: "wx" });
                fs.renameSync(temporary, target);
            } finally {
                fs.rmSync(temporary, { force: true });
            }

            // Supprime l'ancienne image après conversion
            if (outputFile !== file) {
                fs.rmSync(
                    path.join(root, "public", file),
                    { force: true }
                );
            }

            before += source.length;
            after += output.length;
            count++;
        }
    }

    await walk("img");

    console.log(
        `\n${count} fichiers compressés, ${skipped} ignorés : ` +
        `${(before / 1024 / 1024).toFixed(1)} Mo -> ` +
        `${(after / 1024 / 1024).toFixed(1)} Mo`
    );

    if (errors.length) {
        throw new AggregateError(
            errors,
            errors.map(error => error.message).join("\n")
        );
    }

    return { before, after, count, skipped };
}

if (require.main === module) {
    compressImages().catch(error => {
        console.error(error);
        process.exitCode = 1;
    });
}

module.exports = { compressImages };
