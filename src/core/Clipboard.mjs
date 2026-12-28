export const copyText = async (text, options = {}) => {
    const clipboard = options.clipboard ?? globalThis.navigator?.clipboard;
    const doc = options.document ?? globalThis.document;

    if (clipboard?.writeText) {
        try {
            await clipboard.writeText(text);
            return;
        } catch {
            // Some browsers expose Clipboard API but deny it outside a secure context.
        }
    }

    if (!doc?.body || typeof doc.createElement !== 'function' || typeof doc.execCommand !== 'function') {
        throw new Error('La copie dans le presse-papiers n’est pas disponible.');
    }

    const textarea = doc.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    doc.body.appendChild(textarea);

    try {
        textarea.focus();
        textarea.select();
        if (!doc.execCommand('copy')) {
            throw new Error('La copie dans le presse-papiers a été refusée.');
        }
    } finally {
        textarea.remove();
    }
};
