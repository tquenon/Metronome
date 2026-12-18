/**
 * Lecteur audio local de FlashBeat.
 *
 * Responsabilités :
 * - Charger un fichier audio.
 * - Lire les métadonnées.
 * - Fournir les informations du morceau.
 * - Libérer les ressources.
 *
 * La synchronisation avec le métronome
 * sera ajoutée ultérieurement.
 */

const audio = new Audio();

audio.preload = 'metadata';

let objectUrl = null;
let currentFileName = null;

/**
 * Charger un fichier audio local.
 */
export function loadAudioFile(file) {
    return new Promise((resolve, reject) => {

        if (!file) {
            reject(new Error('Aucun fichier sélectionné.'));
            return;
        }

        // Libérer le fichier précédent.
        unloadAudioFile();

        currentFileName = file.name;

        objectUrl = URL.createObjectURL(file);

        audio.onloadedmetadata = () => {

            if (!Number.isFinite(audio.duration)) {
                reject(new Error('Durée audio invalide.'));
                unloadAudioFile();
                return;
            }

            resolve({
                name: currentFileName,
                duration: audio.duration
            });
        };

        audio.onerror = () => {
            reject(new Error('Impossible de lire ce fichier audio.'));
            unloadAudioFile();
        };

        audio.src = objectUrl;
        audio.load();
    });
}

/**
 * Libérer le fichier chargé.
 */
export function unloadAudioFile() {
    audio.pause();

    audio.removeAttribute('src');
    audio.load();

    if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
        objectUrl = null;
    }

    currentFileName = null;
}

/**
 * Informations sur le morceau.
 */
export function getAudioInfo() {
    return {
        name: currentFileName,
        duration: Number.isFinite(audio.duration)
            ? audio.duration
            : 0,
        currentTime: audio.currentTime
    };
}

/**
 * Vérifie si un morceau est chargé.
 */
export function hasAudioFile() {
    return currentFileName !== null;
}

/**
 * Démarre ou reprend la lecture.
 */
export async function playAudio() {
    if (!hasAudioFile()) return;

    if (
        Number.isFinite(audio.duration) &&
        audio.currentTime >= audio.duration
    ) {
        audio.currentTime = 0;
    }

    await audio.play();
}

/**
 * Met la musique en pause.
 */
export function pauseAudio() {
    audio.pause();
}

/**
 * Revient au début sans démarrer la lecture.
 */
export function restartAudio() {
    audio.pause();

    if (hasAudioFile()) {
        audio.currentTime = 0;
    }
}

/**
 * Permet de réagir à la fin du morceau.
 */
export function onAudioEnded(callback) {
    audio.addEventListener('ended', callback);
}