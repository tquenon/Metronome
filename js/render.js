import { state } from './state.js';
import { dom } from './dom.js';
import { getActivePattern } from './rhythm.js';

export function renderBeatDots() {
    const pattern = getActivePattern(state);

    dom.beatDotsContainer.innerHTML = '';

    const beatCount = pattern.length;

    // Une ligne jusqu'à 8 temps, deux au-delà
    const firstRowCount = beatCount <= 8
        ? beatCount
        : Math.ceil(beatCount / 2);

    dom.beatDotsContainer.classList.toggle(
        'compact',
        beatCount > 8
    );

    // Créer la première ligne
    const firstRow = document.createElement('div');
    firstRow.className = 'beat-dots-line';

    dom.beatDotsContainer.appendChild(firstRow);

    // Créer la deuxième ligne si nécessaire
    let secondRow = null;

    if (beatCount > 8) {
        secondRow = document.createElement('div');
        secondRow.className = 'beat-dots-line';

        dom.beatDotsContainer.appendChild(secondRow);
    }

    // Construire les pastilles
    pattern.forEach((type, idx) => {
        const dot = document.createElement('div');

        dot.className = `beat-dot type-${type}`;
        dot.dataset.index = String(idx);

        const numSpan = document.createElement('span');
        numSpan.textContent = String(idx + 1);

        dot.appendChild(numSpan);

        // Choisir la ligne
        const row = idx < firstRowCount
            ? firstRow
            : secondRow;

        row.appendChild(dot);
    });
}

export function renderSubdivisionDots() {
    if (state.subdivision === 1) {
        dom.subdivisionPill.classList.add('hidden');
        dom.subdivisionPill.innerHTML = '';
        return;
    }

    dom.subdivisionPill.classList.remove('hidden');
    dom.subdivisionPill.innerHTML = '';

    for (let i = 0; i < state.subdivision; i++) {
        const subDot = document.createElement('div');
        subDot.className = 'sub-dot';
        subDot.dataset.subIndex = String(i);
        dom.subdivisionPill.appendChild(subDot);
    }
}

export function syncControlsWithState() {
    dom.bpmInput.value = String(state.bpm);
    dom.bpmSlider.value = String(state.bpm);

    dom.sigButtons.forEach((btn) => {
        const isMatch =
            state.mode === 'preset' &&
            Number(btn.dataset.beats) === state.presetBeats;

        btn.classList.toggle('active', isMatch);
    });

    dom.btnPerso.classList.toggle(
        'active',
        state.mode === 'custom'
    );

    dom.subButtons.forEach((btn) => {
        btn.classList.toggle(
            'active',
            Number(btn.dataset.sub) === state.subdivision
        );
    });

    dom.toggleBip.classList.toggle('active', state.bipOn);
    dom.toggleBip.setAttribute(
        'aria-pressed',
        String(state.bipOn)
    );
    dom.toggleBip.querySelector('.toggle-label').textContent =
		state.bipOn ? 'Temps ON' : 'Temps OFF';

    dom.toggleCroche.classList.toggle('active', state.crocheOn);
    dom.toggleCroche.setAttribute(
        'aria-pressed',
        String(state.crocheOn)
    );
    dom.toggleCroche.querySelector('.toggle-label').textContent =
		state.crocheOn ? 'Subdiv. ON' : 'Subdiv. OFF';

    dom.toggleHalo.classList.toggle('active', state.haloOn);
    dom.toggleHalo.setAttribute(
        'aria-pressed',
        String(state.haloOn)
    );
    dom.toggleHalo.querySelector('.toggle-label').textContent =
		state.haloOn ? 'Halo ON' : 'Halo OFF';

    dom.measureIndicator.textContent =
        `MESURE #${state.measureNumber}`;

    dom.centralPadNumber.textContent =
        String(state.currentBeatIndex + 1);
}

export function renderPersoDrawer(onBeatClick) {
    dom.persoCountLabel.textContent =
        `${state.customBeatsCount} temps`;

    dom.persoBeatsGrid.innerHTML = '';

    for (let i = 0; i < state.customBeatsCount; i++) {
        const beatState = state.customPattern[i];

        const pill = document.createElement('button');

        pill.type = 'button';
        pill.className = 'perso-beat-pill';
        pill.dataset.state = beatState;

        const pillSpan = document.createElement('span');
        pillSpan.textContent = String(i + 1);

        pill.appendChild(pillSpan);

        pill.title =
            `Temps ${i + 1} : cliquer pour changer l'accent`;

        pill.addEventListener('click', () => {
            onBeatClick(i);
        });

        dom.persoBeatsGrid.appendChild(pill);
    }
}

/**
 * Remet les éléments visuels du métronome
 * dans leur état initial.
 */
export function clearVisualDisplay() {
    dom.measureIndicator.textContent = 'MESURE #0';
    dom.centralPadNumber.textContent = '1';

    clearBeatFlash();

    const dots = dom.beatDotsContainer.querySelectorAll('.beat-dot');

    for (let i = 0; i < dots.length; i++) {
        dots[i].classList.remove(
            'active-red',
            'active-green',
            'active-mute'
        );
    }

    const subDots = dom.subdivisionPill.children;

    for (let i = 0; i < subDots.length; i++) {
        subDots[i].classList.remove('active');
    }
}

/**
 * Actualise le compteur de mesure
 * et met en évidence le temps actif.
 */
export function renderActiveBeat(measure, beatIndex, beatType) {
    dom.measureIndicator.textContent = `MESURE #${measure}`;

    const dots = dom.beatDotsContainer.querySelectorAll('.beat-dot');

    for (let i = 0; i < dots.length; i++) {
        dots[i].classList.remove(
            'active-red',
            'active-green',
            'active-mute'
        );

        if (i === beatIndex) {
            if (beatType === 'accent') {
                dots[i].classList.add('active-red');
            } else if (beatType === 'normal') {
                dots[i].classList.add('active-green');
            } else {
                dots[i].classList.add('active-mute');
            }
        }
    }
}

/**
 * Met en évidence la subdivision active.
 */
export function renderActiveSubdivision(subIndex, subdivisionCount) {
    if (
        subdivisionCount > 1 &&
        !dom.subdivisionPill.classList.contains('hidden')
    ) {
        const subDots = dom.subdivisionPill.children;

        for (let i = 0; i < subDots.length; i++) {
            subDots[i].classList.toggle(
                'active',
                i === subIndex
            );
        }
    }
}

/**
 * Déclenche le flash visuel du temps courant.
 */
export function renderBeatFlash(beatIndex, beatType, haloOn) {
    dom.centralPadNumber.textContent = String(beatIndex + 1);

    // Nettoyer les classes précédentes
    clearBeatFlash();

    // Forcer le redémarrage de l'animation CSS
    void dom.centralPad.offsetWidth;

    if (beatType === 'accent') {
        dom.centralPad.classList.add('flash-red');

        if (haloOn) {
            dom.screenHalo.classList.add('flash-red');
        }

    } else if (beatType === 'normal') {
        dom.centralPad.classList.add('flash-green');

        if (haloOn) {
            dom.screenHalo.classList.add('flash-green');
        }

    } else {
        dom.centralPad.classList.add('flash-mute');
    }
}

/**
 * Supprime les effets visuels du pad et du halo.
 */
export function clearBeatFlash() {
    dom.centralPad.classList.remove(
        'flash-red',
        'flash-green',
        'flash-mute'
    );

    dom.screenHalo.classList.remove(
        'flash-red',
        'flash-green'
    );
}
