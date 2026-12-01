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