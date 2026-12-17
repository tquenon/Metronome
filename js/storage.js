import { MIN_BPM, MAX_BPM } from './state.js';

const STORAGE_KEY = 'flashbeat_state_v1';

export function saveAppState(state) {
    try {
        const snapshot = {
            bpm: state.bpm,
            mode: state.mode,
            presetBeats: state.presetBeats,
            customBeats: state.customBeatsCount,
            customAccents: state.customPattern.slice(0, 16),
            subdivision: state.subdivision,
            bipOn: state.bipOn,
            crocheOn: state.crocheOn,
            haloOn: state.haloOn
        };

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(snapshot)
        );
    } catch (err) {
        // L'application continue à fonctionner
        // même si le stockage local est indisponible.
    }
}

export function loadAppState(state) {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);

        if (!raw) {
            return false;
        }

        const saved = JSON.parse(raw);

        if (!saved || typeof saved !== 'object') {
            return false;
        }

        if (typeof saved.bpm === 'number') {
            state.bpm = Math.min(
                MAX_BPM,
                Math.max(MIN_BPM, Math.round(saved.bpm))
            );
        }

        if (saved.mode === 'custom' || saved.mode === 'preset') {
            state.mode = saved.mode;
        }

        if (
            typeof saved.presetBeats === 'number' &&
            [2, 3, 4, 5].includes(saved.presetBeats)
        ) {
            state.presetBeats = saved.presetBeats;
        }

        if (typeof saved.customBeats === 'number') {
            state.customBeatsCount = Math.min(
                16,
                Math.max(1, Math.round(saved.customBeats))
            );
        }

        if (
            Array.isArray(saved.customAccents) &&
            saved.customAccents.length > 0
        ) {
            state.customPattern = saved.customAccents
                .slice(0, 16)
                .map((item) =>
                    ['accent', 'normal', 'mute'].includes(item)
                        ? item
                        : 'normal'
                );
        }

        if ([1, 2, 3, 4].includes(saved.subdivision)) {
            state.subdivision = saved.subdivision;
        }

        if (typeof saved.bipOn === 'boolean') {
            state.bipOn = saved.bipOn;
        }

        if (typeof saved.crocheOn === 'boolean') {
            state.crocheOn = saved.crocheOn;
        }

        if (typeof saved.haloOn === 'boolean') {
            state.haloOn = saved.haloOn;
        }

        return true;

    } catch (err) {
        return false;
    }
}
