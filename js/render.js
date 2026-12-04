import { state } from './state.js';
import { dom } from './dom.js';
import { getActivePattern } from './rhythm.js';

export function renderBeatDots() {
    const pattern = getActivePattern(state);

    dom.beatDotsContainer.innerHTML = '';
    dom.beatDotsContainer.classList.toggle('compact', pattern.length > 8);

    pattern.forEach((type, idx) => {
        const dot = document.createElement('div');
        dot.className = `beat-dot type-${type}`;

        const numSpan = document.createElement('span');
        numSpan.textContent = String(idx + 1);

        dot.appendChild(numSpan);
        dot.dataset.index = String(idx);

        dom.beatDotsContainer.appendChild(dot);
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