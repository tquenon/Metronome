/**
 * Programme les sons du métronome avec Web Audio API.
 */
export function scheduleAudioClick(
    audioCtx,
    time,
    isMainBeat,
    beatType,
    subIndex,
    state
) {
    if (!audioCtx) return;

    // Temps principal
    if (isMainBeat) {
        if (!state.bipOn || beatType === 'mute') return;

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        const freq = beatType === 'accent' ? 1320 : 880;

        osc.type = 'triangle';

        osc.frequency.setValueAtTime(freq, time);

        osc.frequency.exponentialRampToValueAtTime(
            freq * 0.55,
            time + 0.045
        );

        gain.gain.setValueAtTime(0.001, time);

        gain.gain.linearRampToValueAtTime(
            beatType === 'accent' ? 0.9 : 0.65,
            time + 0.003
        );

        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            time + 0.055
        );

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(time);
        osc.stop(time + 0.06);

    } else {
        // Subdivisions
        if (!state.crocheOn) return;

        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        const isAndBeat =
			(state.subdivision === 4 && subIndex === 2) ||
			state.subdivision === 2;

		const freq = state.subdivision === 3
			? 660
			: (isAndBeat ? 660 : 560);

        osc.type = 'sine';

        osc.frequency.setValueAtTime(freq, time);

        gain.gain.setValueAtTime(0.001, time);

        gain.gain.linearRampToValueAtTime(
            0.38,
            time + 0.002
        );

        gain.gain.exponentialRampToValueAtTime(
            0.0001,
            time + 0.035
        );

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(time);
        osc.stop(time + 0.04);
    }
}
