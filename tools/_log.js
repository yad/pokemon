// Les lignes préfixées par TODO_PREFIX sont reprises dans le récapitulatif de `npm run all`.
const TODO_PREFIX = "⚠ À CORRIGER :";

const seen = new Set();
const todo = (message) => {
    if (seen.has(message)) {
        return;
    }

    seen.add(message);
    console.log(`${TODO_PREFIX} ${message}`);
};

module.exports = { TODO_PREFIX, todo };
