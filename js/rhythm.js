/**
 * Retourne le motif rythmique actuellement sélectionné.
 *
 * Chaque entrée du tableau représente un temps :
 * - "accent" : temps accentué ;
 * - "normal" : temps normal ;
 * - "mute" : temps muet.
 */
export function getActivePattern(state) {
    if (state.mode === 'custom') {
        return state.customPattern.slice(
            0,
            state.customBeatsCount
        );
    }

    const pattern = [];

    for (let index = 0; index < state.presetBeats; index++) {
        pattern.push(
            index === 0
                ? 'accent'
                : 'normal'
        );
    }

    return pattern;
}

/**
 * Complète le motif personnalisé jusqu'à 16 temps.
 *
 * Les nouveaux temps sont initialisés comme des temps normaux.
 */
export function ensureCustomPatternLength(state) {
    while (state.customPattern.length < 16) {
        state.customPattern.push('normal');
    }
}
