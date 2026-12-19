/*
 * Renomme les vrais fakemon de tools/fakemon qui sont écrasés par une image officielle de tools/offimon.
 *
 * Les fichiers de fakemon/ qui sont déjà le visuel officiel ne sont pas touchés : seuls les fakemon
 * réellement différents de l'officiel du même nom changent de lettre (voir tools/_compare-offimon.js).
 * Les lettres utilisées sont X, Y et Z. Si aucune n'est libre pour un Pokémon, le script demande
 * quel fichier supprimer pour en libérer une. Après une suppression, les officiels gardent leur lettre
 * et les fakemon restants sont décalés en gardant leur ordre (ex. X, Y, Z avec Z supprimé et X pris par
 * l'officiel : l'ancien X devient Y et l'ancien Y devient Z).
 *
 * Usage :
 *   node tools/_rename-fakemon.js            simulation : liste les renommages et les arbitrages à faire
 *   node tools/_rename-fakemon.js --apply    pose les questions, puis renomme / supprime dans tools/fakemon
 *   node tools/_rename-fakemon.js --apply --yes   idem sans la confirmation finale
 *
 * Après --apply, lancer `npm run fakemon` puis `npm run compress-images` pour publier les images.
 */
const fs = require("fs");
const path = require("path");
const readline = require("readline");
const { execFileSync } = require("child_process");

const { regions } = require("../src/core/pokedex/index.json");

const FAKEMON_DIR = "./tools/fakemon";
const REPORT = "./tools/offimon-compare.json";
const LETTERS = ["x", "y", "z"];
const apply = process.argv.includes("--apply");
const assumeYes = process.argv.includes("--yes");

const names = {};
regions.forEach(region => {
    require(`../src/core/pokedex/pokedex.${region}.json`).forEach(({ id, name }) => {
        names[id] = name;
    });
});

const upper = letters => letters.map(letter => letter.toUpperCase());
const withLetter = (file, letter) => {
    const parts = path.basename(file, ".png").split("-");
    parts[parts.indexOf("mega") + 1] = letter;
    return `${parts.join("-")}.png`;
};

// Réponses lues ligne par ligne : fonctionne au clavier comme avec des réponses redirigées.
const rl = readline.createInterface({ input: process.stdin });
const lines = rl[Symbol.asyncIterator]();
const ask = async (question) => {
    process.stdout.write(question);
    const { value, done } = await lines.next();
    if (done) {
        process.stdout.write("\n");
        return null;
    }
    return value.trim();
};

const label = ({ id, variant }) => `#${id} ${names[id] || "?"}${variant ? ` (${variant})` : ""}`;

const main = async () => {
    // Le rapport de comparaison est la seule source de vérité : on le régénère à chaque fois.
    console.log("Comparaison des visuels en cours (une quarantaine de secondes)...");
    execFileSync(process.execPath, ["./tools/_compare-offimon.js", "--json"], { stdio: ["ignore", "pipe", "inherit"], maxBuffer: 64 * 1024 * 1024 });
    const { groups } = JSON.parse(fs.readFileSync(REPORT, "utf8"));
    fs.unlinkSync(REPORT);

    const renames = [];
    const deletions = [];
    const pending = []; // groupes à arbitrer (simulation) ou ignorés (--apply)

    for (const group of groups) {
        const displaced = [...group.displaced];
        const kept = [...group.kept];
        const toDelete = [];
        const freeLetters = () => {
            const used = new Set([...group.official, ...kept.map(({ letter }) => letter)]);
            return LETTERS.filter(letter => !used.has(letter));
        };

        let skipped = false;
        while (displaced.length > freeLetters().length) {
            if (!apply) {
                skipped = true;
                break;
            }
            const free = freeLetters();
            const candidates = [
                ...displaced.map(item => ({ ...item, list: displaced, note: `fakemon ${item.letter.toUpperCase()}, écrasé par l'officiel` })),
                ...kept.map(item => ({ ...item, list: kept, note: `fakemon ${item.letter.toUpperCase()}, conservé` }))
            ];
            console.log("");
            console.log(`${label(group)} : ${displaced.length} fakemon à placer, lettres libres : ${free.length ? upper(free).join(", ") : "aucune"}.`);
            candidates.forEach(({ file, note }, index) => console.log(`  ${index + 1}) ${file.padEnd(38)} ${note}`));
            console.log("  (les officiels gardent leur lettre ; les fakemon restants sont décalés en gardant leur ordre)");
            const answer = await ask(`Fichier à supprimer pour libérer une lettre [1-${candidates.length}, Entrée = ignorer ce Pokémon] : `);
            const choice = Number.parseInt(answer, 10);
            if (!answer || !(choice >= 1 && choice <= candidates.length)) {
                skipped = true;
                break;
            }
            const picked = candidates[choice - 1];
            picked.list.splice(picked.list.findIndex(({ file }) => file === picked.file), 1);
            toDelete.push({ file: picked.file, group: label(group), note: picked.note });
        }

        if (skipped) {
            pending.push(group);
            continue;
        }

        deletions.push(...toDelete);
        if (toDelete.length) {
            // décalage : les fakemon restants gardent leur ordre et se répartissent sur les lettres que les officiels n'occupent pas
            const targets = LETTERS.filter(letter => !group.official.includes(letter));
            [...displaced, ...kept].
                sort((a, b) => a.letter.localeCompare(b.letter)).
                forEach((item, index) => {
                    if (item.letter !== targets[index]) {
                        renames.push({ from: item.file, to: withLetter(item.file, targets[index]), official: item.official || null });
                    }
                });
        } else {
            const free = freeLetters();
            displaced.forEach(({ file, official }, index) => {
                renames.push({ from: file, to: withLetter(file, free[index]), official });
            });
        }
    }

    // contrôles avant toute modification
    const errors = [];
    const deleted = new Set(deletions.map(({ file }) => file));
    const moved = new Set(renames.map(({ from }) => from));
    const targets = new Set();
    renames.forEach(({ from, to }) => {
        if (!fs.existsSync(path.join(FAKEMON_DIR, from))) {
            errors.push(`source introuvable : ${from}`);
        }
        if (fs.existsSync(path.join(FAKEMON_DIR, to)) && !deleted.has(to) && !moved.has(to)) {
            errors.push(`la destination existe déjà : ${to}`);
        }
        if (targets.has(to)) {
            errors.push(`destination en double : ${to}`);
        }
        targets.add(to);
    });
    deletions.forEach(({ file }) => {
        if (!fs.existsSync(path.join(FAKEMON_DIR, file))) {
            errors.push(`fichier à supprimer introuvable : ${file}`);
        }
    });
    if (errors.length) {
        console.error("Annulé, rien n'a été modifié :");
        errors.forEach(error => console.error(`  ${error}`));
        process.exitCode = 1;
        return;
    }

    console.log("");
    console.log(`${renames.length} fakemon à renommer${apply ? "" : " (simulation)"} :`);
    renames.forEach(({ from, to, official }) => console.log(`  ${from.padEnd(38)} -> ${to}   (${official ? `écrasé par ${official}` : "décalé"})`));

    if (deletions.length) {
        console.log("");
        console.log(`${deletions.length} fichier(s) à supprimer :`);
        deletions.forEach(({ file, group, note }) => console.log(`  ${file.padEnd(38)} ${group} (${note})`));
    }

    if (pending.length) {
        console.log("");
        console.log(apply ? "Ignorés (aucune modification) :" : "À arbitrer avec --apply (aucune lettre X/Y/Z libre) :");
        pending.forEach(group => {
            const used = new Set([...group.official, ...group.kept.map(({ letter }) => letter)]);
            const free = LETTERS.filter(letter => !used.has(letter));
            console.log(`  ${label(group)} : ${group.displaced.length} fakemon à placer, lettres libres : ${free.length ? upper(free).join(", ") : "aucune"}`);
        });
    }

    console.log("");
    if (!apply) {
        console.log("Simulation : aucun fichier modifié. Ajouter --apply pour renommer.");
        return;
    }

    if (deletions.length && !assumeYes) {
        const answer = await ask(`Supprimer définitivement ${deletions.length} fichier(s) de tools/fakemon et renommer le reste ? [o/N] `);
        if (!answer || !["o", "oui", "y", "yes"].includes(answer.toLowerCase())) {
            console.log("Annulé, rien n'a été modifié.");
            return;
        }
    }

    // suppressions d'abord : elles peuvent libérer le nom visé par un renommage
    deletions.forEach(({ file }) => fs.unlinkSync(path.join(FAKEMON_DIR, file)));
    // renommage en deux phases : un décalage (X->Y, Y->Z) ne doit jamais écraser un fichier pas encore déplacé
    renames.forEach(({ from }, index) => fs.renameSync(path.join(FAKEMON_DIR, from), path.join(FAKEMON_DIR, `${from}.tmp${index}`)));
    renames.forEach(({ from, to }, index) => fs.renameSync(path.join(FAKEMON_DIR, `${from}.tmp${index}`), path.join(FAKEMON_DIR, to)));
    console.log(`${renames.length} fichier(s) renommé(s), ${deletions.length} supprimé(s). Lancer maintenant : npm run fakemon`);
};

main().
    catch(error => {
        console.error(error);
        process.exitCode = 1;
    }).
    finally(() => rl.close());
