#!/usr/bin/env node
/* eslint-disable */
// Enchaîne les outils dans l'ordre et affiche un récapitulatif de ce qui reste à corriger à la main.
// Usage : npm run all [-- --offline]   (--offline : pas de téléchargement des textes)

const { spawnSync } = require("child_process");
const path = require("path");
const { TODO_PREFIX } = require("./_log");

const offline = process.argv.includes("--offline");

const steps = [
    ["pokemon-images", "_pokemon-images.js", []],
    ["megas", "_megas.js", []],
    ["fakemon", "_fakemon.js", []],
    ["pokedex-texts", "_pokedex-texts.js", []],
    ["pokedex", "_pokedex.js", []],
    ["resources", "_resources.js", []],
    ["assets", "_assets.js", []],
    ["check-images", "_check-images.js", ["--auto"]],
];

const todos = [];
const failures = [];

for (const [name, file, args] of steps) {
    console.log(`\n=== ${name} ===`);
    const { status, stdout, stderr } = spawnSync(process.execPath, [path.join(__dirname, file), ...args], {
        cwd: path.join(__dirname, ".."),
        encoding: "utf8",
        maxBuffer: 256 * 1024 * 1024,
    });

    process.stdout.write(stdout);
    process.stderr.write(stderr);
    stdout.split("\n").filter(line => line.startsWith(TODO_PREFIX)).forEach(line => todos.push([name, line.slice(TODO_PREFIX.length).trim()]));
    if (status !== 0) {
        failures.push(`${name} (code ${status})`);
    }
}

console.log("\n=== Récapitulatif ===");
if (failures.length) {
    console.log(`Étapes en échec : ${failures.join(", ")}`);
}
if (todos.length) {
    console.log(`${todos.length} point(s) à corriger à la main :`);
    // regroupe les messages qui ne diffèrent que par leur numéro (#123)
    const groups = new Map();
    todos.forEach(([name, message]) => {
        const key = `[${name}] ${message.replace(/#\d+/, "#…")}`;
        groups.set(key, [...(groups.get(key) || []), message.match(/#\d+/)?.[0]]);
    });
    groups.forEach((ids, key) => console.log(ids[0] && ids.length > 1 ? `  ${key} (${ids.length}) : ${ids.join(", ")}` : `  ${key.replace("#…", ids[0] || "#…")}`));
}
if (!failures.length && !todos.length) {
    console.log("Rien à corriger.");
}

process.exit(failures.length ? 1 : 0);
