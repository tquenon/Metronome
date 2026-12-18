import {
    state,
    MIN_BPM,
    MAX_BPM
} from './state.js';

import {
    saveAppState,
    loadAppState
} from './storage.js';

import { dom } from './dom.js';

import {
    getActivePattern,
    ensureCustomPatternLength
} from './rhythm.js';

import {
    renderBeatDots,
    renderSubdivisionDots,
    syncControlsWithState,
    renderPersoDrawer,
    clearVisualDisplay,
    renderActiveBeat,
    renderActiveSubdivision,
    renderBeatFlash,
    clearBeatFlash
} from './render.js';

import { scheduleAudioClick } from './audio.js';

import {
    loadAudioFile,
    getAudioInfo,
    hasAudioFile,
    playAudio,
    pauseAudio,
    restartAudio,
    onAudioEnded
} from './player.js';

/**
 * ==========================================================================
 * FLASHBEAT — MOTEUR AUDIO WEB AUDIO API & SYNCHRONISATION SCÉNIQUE
 * ==========================================================================
 */
	 
(() => {
      'use strict';


    /* ------------------------------------------------------------------------
     * 1. MANIFESTE PWA DYNAMIQUE (DATA URI)
     * ------------------------------------------------------------------------ */
    
	function initDynamicPWAManifest() {
        try {
			const manifestEl = document.getElementById('pwa-manifest');
            if (!manifestEl) return;
            const manifest = {
				name: 'FlashBeat — Métronome Visuel',
				short_name: 'FlashBeat',
				start_url: '.',
				display: 'standalone',
				background_color: '#0B0E14',
				theme_color: '#0B0E14',
				orientation: 'any',
				icons: [
					{
						src: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><rect width="192" height="192" rx="42" fill="#0B0E14"/><circle cx="96" cy="96" r="64" fill="#00E676"/><text x="96" y="118" font-family="sans-serif" font-weight="900" font-size="76" text-anchor="middle" fill="#0B0E14">1</text></svg>'),
						sizes: '192x192',
						type: 'image/svg+xml'
					}
				]
			};
			manifestEl.setAttribute('href', 'data:application/manifest+json;charset=utf-8,' + encodeURIComponent(JSON.stringify(manifest)));
        } catch (err) {
			// Ignorer si l'environnement restreint le manifeste
        }
    }


    /* ------------------------------------------------------------------------
     * 2. VERROUILLAGE D'ÉCRAN PERMANENT ANDROID (SCREEN WAKE LOCK API)
     * ------------------------------------------------------------------------ */
    
	let wakeLockSentinel = null;

    async function requestScreenWakeLock() {
        try {
			if (!('wakeLock' in navigator)) return;
			if (wakeLockSentinel !== null && !wakeLockSentinel.released) return;
			wakeLockSentinel = await navigator.wakeLock.request('screen');
			wakeLockSentinel.addEventListener('release', () => {
				wakeLockSentinel = null;
			});
        } catch (err) {
			// Autorisation refusée ou non supportée dans cet environnement
        }
    }

    async function releaseScreenWakeLock() {
        try {
			if (wakeLockSentinel !== null) {
				await wakeLockSentinel.release();
				wakeLockSentinel = null;
			}
        } catch (err) {
			wakeLockSentinel = null;
        }
    }

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
			requestScreenWakeLock();
			if (state.isPlaying) {
				ensureAudioContext();
			}
			}
    });


    /* ------------------------------------------------------------------------
     * 3. UTILITAIRES DE SIGNATURE RYTHMIQUE
     * ------------------------------------------------------------------------ */
	
	// Gérer les clics : Cette fonction s'occupe uniquement de l'interaction.
	function handleCustomBeatClick(index) {
		const order = ['accent', 'normal', 'mute'];

		const current = state.customPattern[index];

		const next = order[
			(order.indexOf(current) + 1) % order.length
		];

		state.customPattern[index] = next;

		renderPersoDrawer(handleCustomBeatClick);
		renderBeatDots();
		saveAppState(state);
	}
      

    /* ------------------------------------------------------------------------
     * 4. MOTEUR TEMPOREL (WEB AUDIO API + LOOKAHEAD SCHEDULER)
     * ------------------------------------------------------------------------ */
    
	let audioCtx = null;
    let schedulerTimerId = null;
    let nextNoteTime = 0.0;
    let scheduleBeatIndex = 0;
    let scheduleSubIndex = 0;
    let scheduleMeasure = 0;
	let isPaused = false;

    // File d'événements visuels synchronisés sur audioCtx.currentTime
    const visualQueue = [];
    let flashTimeoutId = null;

    const LOOKAHEAD_MS = 20.0;       // Intervalle de vérification (20 ms)
    const SCHEDULE_AHEAD_SEC = 0.1;  // Fenêtre d'anticipation audio (100 ms)

    function ensureAudioContext() {
        if (!audioCtx) {
			const AudioContextClass = window.AudioContext || window.webkitAudioContext;
			audioCtx = new AudioContextClass();
        }
        if (audioCtx.state === 'suspended') {
			audioCtx.resume();
        }
    }

    /**
     * Planifie le pas courant et avance les compteurs rythmiques
     */
    function scheduleNote(time) {
        const pattern = getActivePattern(state);
        const totalBeats = pattern.length;

        // Sécurité si la signature rythmique a été réduite en cours de lecture
        if (scheduleBeatIndex >= totalBeats) {
			scheduleBeatIndex = 0;
        }
        if (scheduleSubIndex >= state.subdivision) {
			scheduleSubIndex = 0;
        }

        const beatType = pattern[scheduleBeatIndex];
        const isMainBeat = scheduleSubIndex === 0;

        // 1. Planification Audio exacte
        scheduleAudioClick(
			audioCtx,
			time,
			isMainBeat,
			beatType,
			scheduleSubIndex,
			state
		);

        // 2. Empilement dans la file visuelle avec horodatage audio exact
        visualQueue.push({
			time,
			measure: scheduleMeasure,
			beatIndex: scheduleBeatIndex,
			beatType,
			subIndex: scheduleSubIndex,
			subdivisionCount: state.subdivision
        });

        // 3. Avancement temporel précis
        const secondsPerBeat = 60.0 / state.bpm;
        const secondsPerSub = secondsPerBeat / state.subdivision;
        nextNoteTime += secondsPerSub;

        scheduleSubIndex++;
        if (scheduleSubIndex >= state.subdivision) {
			scheduleSubIndex = 0;
			scheduleBeatIndex++;
			if (scheduleBeatIndex >= totalBeats) {
				scheduleBeatIndex = 0;
				scheduleMeasure++;
			}
        }
    }

    function schedulerLoop() {
        if (!state.isPlaying || !audioCtx) return;
        while (nextNoteTime < audioCtx.currentTime + SCHEDULE_AHEAD_SEC) {
			scheduleNote(nextNoteTime);
        }
    }


    /* ------------------------------------------------------------------------
     * 5. BOUCLE DE RENDU VISUEL SYNCHRONISÉE (REQUESTANIMATIONFRAME)
     * ------------------------------------------------------------------------ */
    
	function triggerVisualStep(event) {
        const { measure, beatIndex, beatType, subIndex, subdivisionCount } = event;

        // Synchroniser l'état courant avec l'événement visuel
        state.measureNumber = measure;
        state.currentBeatIndex = beatIndex;
        state.currentSubIndex = subIndex;

		// Actualise le compteur de mesure et met en évidence le temps actif.
        renderActiveBeat(measure, beatIndex, beatType);
		
		// Met en évidence la subdivision active.
        renderActiveSubdivision(subIndex, subdivisionCount);

        if (subIndex === 0) {
			// Déclencher l'animation visuelle
			renderBeatFlash(beatIndex, beatType, state.haloOn);

			// Calculer la durée du flash
			const beatDurationMs = (60 / state.bpm) * 1000;

			const flashDuration = Math.min(
				160,
				Math.max(65, beatDurationMs * 0.45)
			);

			// Annuler l'extinction précédente
			if (flashTimeoutId) {
				clearTimeout(flashTimeoutId);
			}

			// Programmer l'extinction du flash
			flashTimeoutId = setTimeout(() => {
				clearBeatFlash();
			}, flashDuration);
		}
    }

    function visualRenderLoop() {
        if (state.isPlaying && audioCtx) {
			const currentTime = audioCtx.currentTime;
			while (visualQueue.length > 0 && visualQueue[0].time <= currentTime) {
				const event = visualQueue.shift();
				triggerVisualStep(event);
			}
        }
        requestAnimationFrame(visualRenderLoop);
    }


    /* ------------------------------------------------------------------------
     * 6. DÉMARRAGE / ARRÊT DU MÉTRONOME
     * ------------------------------------------------------------------------ */
	
	function resetVisualState() {
		if (flashTimeoutId) {
			clearTimeout(flashTimeoutId);
			flashTimeoutId = null;
		}

		visualQueue.length = 0;

		state.measureNumber = 0;
		state.currentBeatIndex = 0;
		state.currentSubIndex = 0;

		clearVisualDisplay();
	}

    function startMetronome() {
		ensureAudioContext();
		requestScreenWakeLock();

		if (schedulerTimerId) {
			clearInterval(schedulerTimerId);
			schedulerTimerId = null;
		}

		state.isPlaying = true;

		// Nouveau démarrage : repartir de zéro.
		// Reprise : conserver les compteurs rythmiques.
		if (!isPaused) {
			scheduleMeasure = 0;
			scheduleBeatIndex = 0;
			scheduleSubIndex = 0;

			state.measureNumber = 0;
			state.currentBeatIndex = 0;
			state.currentSubIndex = 0;
		}

		visualQueue.length = 0;

		nextNoteTime = audioCtx.currentTime + 0.03;

		dom.btnTogglePlay.textContent = 'ARRÊTER';
		dom.btnTogglePlay.classList.add('playing');

		isPaused = false;

		saveAppState(state);

		schedulerLoop();

		schedulerTimerId = setInterval(
			schedulerLoop,
			LOOKAHEAD_MS
		);
	}

    function stopMetronome() {
		state.isPlaying = false;

		if (schedulerTimerId) {
			clearInterval(schedulerTimerId);
			schedulerTimerId = null;
		}

		releaseScreenWakeLock();

		dom.btnTogglePlay.textContent = 'DÉMARRER';
		dom.btnTogglePlay.classList.remove('playing');

		// Conserver la position rythmique.
		isPaused = true;

		// Supprimer les animations en attente.
		visualQueue.length = 0;

		if (flashTimeoutId) {
			clearTimeout(flashTimeoutId);
			flashTimeoutId = null;
		}

		clearBeatFlash();

		saveAppState(state);
	}


    /* ------------------------------------------------------------------------
     * 7. GESTION DES CONTRÔLES UTILISATEUR
     * ------------------------------------------------------------------------ */
    
	function setBpm(newBpm) {
		const clamped = Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(Number(newBpm) || MIN_BPM)));
		state.bpm = clamped;
		dom.bpmInput.value = String(clamped);
		dom.bpmSlider.value = String(clamped);
		saveAppState(state);
    }

    // Boutons -5, -1, +1, +5
    dom.btnMinus5.addEventListener('click', () => setBpm(state.bpm - 5));
    dom.btnMinus1.addEventListener('click', () => setBpm(state.bpm - 1));
    dom.btnPlus1.addEventListener('click', () => setBpm(state.bpm + 1));
    dom.btnPlus5.addEventListener('click', () => setBpm(state.bpm + 5));

    // Saisie directe BPM
    dom.bpmInput.addEventListener('change', () => setBpm(dom.bpmInput.value));
    dom.bpmInput.addEventListener('blur', () => setBpm(dom.bpmInput.value));
    dom.bpmInput.addEventListener('keydown', (e) => {
		if (e.key === 'Enter') {
			setBpm(dom.bpmInput.value);
			dom.bpmInput.blur();
		}
    });

    // Slider BPM
    dom.bpmSlider.addEventListener('input', (e) => setBpm(e.target.value));

    // Tap Tempo (moyenne glissante des 4 derniers intervalles)
    let tapTimestamps = [];
    dom.btnTap.addEventListener('click', () => {
        const now = performance.now();
        if (tapTimestamps.length > 0 && now - tapTimestamps[tapTimestamps.length - 1] > 2200) {
			tapTimestamps = [];
        }
        tapTimestamps.push(now);
        if (tapTimestamps.length > 5) {
			tapTimestamps.shift();
        }

        dom.btnTap.classList.add('tapped');
        setTimeout(() => dom.btnTap.classList.remove('tapped'), 120);

        if (tapTimestamps.length >= 2) {
			let totalInterval = 0;
			for (let i = 1; i < tapTimestamps.length; i++) {
				totalInterval += tapTimestamps[i] - tapTimestamps[i - 1];
			}
			const avgIntervalMs = totalInterval / (tapTimestamps.length - 1);
			const calculatedBpm = Math.round(60000 / avgIntervalMs);
			setBpm(calculatedBpm);
        }
    });

    // Bouton Démarrer / Arrêter
    dom.btnTogglePlay.addEventListener('click', async () => {

		if (state.isPlaying) {

			// Pause commune
			pauseAudio();
			stopMetronome();

		} else {

			// Démarrer le morceau si présent.
			if (hasAudioFile()) {
				try {
					await playAudio();
				} catch (error) {
					console.error(
						'Impossible de démarrer le morceau :',
						error
					);

					alert('Impossible de lire le morceau.');
					return;
				}
			}

			// Démarrer le métronome.
			startMetronome();
		}
	});

    // Barre espace pour démarrer/arrêter facilement
    window.addEventListener('keydown', (e) => {
        if (e.code === 'Space' && document.activeElement !== dom.bpmInput) {
			e.preventDefault();
			dom.btnTogglePlay.click();
        }
    });

    // Signatures Rythmiques (2/4, 3/4, 4/4, 5/4)
    dom.sigButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
			state.mode = 'preset';
			state.presetBeats = Number(btn.dataset.beats);

			dom.sigButtons.forEach((b) => b.classList.remove('active'));
			btn.classList.add('active');
			dom.btnPerso.classList.remove('active');
			dom.persoDrawer.classList.remove('open');

			if (scheduleBeatIndex >= state.presetBeats) {
				scheduleBeatIndex = 0;
			}
			renderBeatDots();
			saveAppState(state);
        });
    });

    // Bouton Perso & Tiroir personnalisé (1 à 16 temps)
    dom.btnPerso.addEventListener('click', () => {
        const wasCustom = state.mode === 'custom';
        state.mode = 'custom';

        dom.sigButtons.forEach((b) => b.classList.remove('active'));
        dom.btnPerso.classList.add('active');

        if (wasCustom) {
			dom.persoDrawer.classList.toggle('open');
        } else {
			dom.persoDrawer.classList.add('open');
        }

        renderPersoDrawer(handleCustomBeatClick);
        renderBeatDots();
        saveAppState(state);
    });

    dom.persoMinus.addEventListener('click', () => {
        if (state.customBeatsCount > 1) {
			state.customBeatsCount--;
			if (scheduleBeatIndex >= state.customBeatsCount) {
				scheduleBeatIndex = 0;
			}
			renderPersoDrawer(handleCustomBeatClick);
			renderBeatDots();
			saveAppState(state);
        }
    });

    dom.persoPlus.addEventListener('click', () => {
        if (state.customBeatsCount < 16) {
			state.customBeatsCount++;
			renderPersoDrawer(handleCustomBeatClick);
			renderBeatDots();
			saveAppState(state);
        }
    });

    // Subdivisions (Noires = 1, Croches = 2, Triolets = 3, Doubles = 4)
    dom.subButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
			state.subdivision = Number(btn.dataset.sub);
			scheduleSubIndex = 0;

			dom.subButtons.forEach((b) => b.classList.remove('active'));
			btn.classList.add('active');
			renderSubdivisionDots();
			saveAppState(state);
        });
    });

    // Bascules Audio & Visuelles (Bip ON, Croche ON, Halo ON)
    dom.toggleBip.addEventListener('click', () => {
        state.bipOn = !state.bipOn;
        dom.toggleBip.classList.toggle('active', state.bipOn);
        dom.toggleBip.setAttribute('aria-pressed', String(state.bipOn));
        dom.toggleBip.querySelector('.toggle-label').textContent = 
			state.bipOn ? 'Temps ON' : 'Temps OFF';
        saveAppState(state);
    });

    dom.toggleCroche.addEventListener('click', () => {
        state.crocheOn = !state.crocheOn;
        dom.toggleCroche.classList.toggle('active', state.crocheOn);
        dom.toggleCroche.setAttribute('aria-pressed', String(state.crocheOn));
        dom.toggleCroche.querySelector('.toggle-label').textContent =
			state.crocheOn ? 'Subdiv. ON' : 'Subdiv. OFF';
        saveAppState(state);
    });

    dom.toggleHalo.addEventListener('click', () => {
        state.haloOn = !state.haloOn;
        dom.toggleHalo.classList.toggle('active', state.haloOn);
        dom.toggleHalo.setAttribute('aria-pressed', String(state.haloOn));
        dom.toggleHalo.querySelector('.toggle-label').textContent =
			state.haloOn ? 'Halo ON' : 'Halo OFF';
        if (!state.haloOn) {
			dom.screenHalo.classList.remove('flash-red', 'flash-green');
        }
        saveAppState(state);
    });
	
	const btnRestart =
		document.getElementById('btn-restart');

	btnRestart.addEventListener('click', () => {

		if (state.isPlaying) {
			pauseAudio();
			stopMetronome();
		}

		restartAudio();

		isPaused = false;

		scheduleMeasure = 0;
		scheduleBeatIndex = 0;
		scheduleSubIndex = 0;

		resetVisualState();
	});
	
	
	// --------------------------------------------------
	// IMPORT AUDIO
	// --------------------------------------------------

	const btnImportAudio =
		document.getElementById('btn-import-audio');

	const audioFileInput =
		document.getElementById('audio-file-input');

	btnImportAudio.addEventListener('click', () => {
		audioFileInput.click();
	});

	audioFileInput.addEventListener('change', async () => {

		const file = audioFileInput.files[0];

		if (!file) return;

		try {
			if (state.isPlaying) {
				pauseAudio();
				stopMetronome();
			}

			isPaused = false;
			resetVisualState();
			
			btnRestart.hidden = true;
			
			const info = await loadAudioFile(file);
			btnRestart.hidden = false;

			console.log('Fichier chargé :', info.name);
			console.log('Durée :', info.duration);

			btnImportAudio.title =
				`Morceau chargé : ${info.name}`;

		} catch (error) {

			console.error(error);

			alert(error.message);
		}

		// Autorise la sélection du même fichier.
		audioFileInput.value = '';
	});



    /* ------------------------------------------------------------------------
     * 8. CONTINUITÉ LORS DES ROTATIONS & INITIALISATION AU CHARGEMENT
     * ------------------------------------------------------------------------ */
    
	function handleViewportOrOrientationChange() {
        saveAppState(state);
        requestScreenWakeLock();
        if (state.isPlaying) {
			ensureAudioContext();
        }
    }

    window.addEventListener('orientationchange', handleViewportOrOrientationChange, { passive: true });
    window.addEventListener('resize', handleViewportOrOrientationChange, { passive: true });
    window.addEventListener('beforeunload', () => {
		saveAppState(state);
	});

	window.addEventListener('pagehide', () => {
		saveAppState(state);
	});

    if (window.screen && window.screen.orientation && window.screen.orientation.addEventListener) {
        window.screen.orientation.addEventListener('change', handleViewportOrOrientationChange);
    }

    window.addEventListener('pageshow', (event) => {
        if (event.persisted && state.isPlaying) {
			ensureAudioContext();
			requestScreenWakeLock();
        }
    });

    // Débloque immédiatement l'AudioContext au premier toucher si le navigateur l'a suspendu après un rechargement en rotation
    window.addEventListener('pointerdown', () => {
        if (state.isPlaying && audioCtx && audioCtx.state === 'suspended') {
			audioCtx.resume();
        }
    }, { passive: true });

    function initApp() {
        initDynamicPWAManifest();
        requestScreenWakeLock();
        loadAppState(state);
		ensureCustomPatternLength(state);
		renderBeatDots();
        renderSubdivisionDots();
        renderPersoDrawer(handleCustomBeatClick);
        syncControlsWithState();

		onAudioEnded(() => {
			if (state.isPlaying) {
				stopMetronome();
			}
		});

        requestAnimationFrame(visualRenderLoop);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initApp);
    } else {
        initApp();
    }

})();
