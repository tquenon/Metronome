    /* ==========================================================================
       VARIABLES & DESIGN TOKENS
       ========================================================================== */
    :root {
      --bg-app: #0B0E14;
      --bg-panel: #131720;
      --bg-card: #1A202C;
      --bg-card-hover: #222938;
      --border-subtle: rgba(255, 255, 255, 0.08);
      --border-strong: rgba(255, 255, 255, 0.16);

      --text-primary: #FFFFFF;
      --text-secondary: #8A94A6;
      --text-muted: #5A6475;

      --accent-red: #FF3B5C;
      --accent-red-glow: rgba(255, 59, 92, 0.55);
      --accent-green: #00E676;
      --accent-green-glow: rgba(0, 230, 118, 0.55);
      --accent-green-bg: rgba(0, 230, 118, 0.12);
      --accent-blue: #00B0FF;
      --accent-blue-glow: rgba(0, 176, 255, 0.55);
      --accent-blue-bg: rgba(0, 176, 255, 0.12);

      --beat-mute: #64748B;
      
	  --font-main: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      -webkit-tap-highlight-color: transparent;
      user-select: none;
    }

    html, body {
      width: 100%;
      height: 100%;
      height: 100dvh;
      background-color: var(--bg-app);
      color: var(--text-primary);
      font-family: var(--font-main);
      overflow: hidden;
      overscroll-behavior: none;
    }

    /* ==========================================================================
       BANDE LUMINEUSE / HALO D'ÉCRAN (SYNCHRONISÉ AVEC LES TEMPS)
       ========================================================================== */
    #screen-halo {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 50;
      border: 0px solid transparent;
      box-shadow: inset 0 0 0px transparent;
      opacity: 0;
      transition: opacity 0.08s ease-out, box-shadow 0.08s ease-out;
    }

    #screen-halo.flash-red {
      opacity: 1;
      border: 4px solid var(--accent-red);
      box-shadow:
        inset 0 0 55px rgba(255, 59, 92, 0.65),
        inset 0 0 120px rgba(255, 59, 92, 0.25);
    }

    #screen-halo.flash-green {
      opacity: 1;
      border: 4px solid var(--accent-green);
      box-shadow:
        inset 0 0 55px rgba(0, 230, 118, 0.65),
        inset 0 0 120px rgba(0, 230, 118, 0.25);
    }

    /* ==========================================================================
       CONTENEUR PRINCIPAL & ARCHITECTURE PORTRAIT / PAYSAGE
       ========================================================================== */
    #app {
      position: relative;
      width: 100%;
      height: 100%;
      height: 100dvh;
      display: flex;
      flex-direction: column;
      padding: env(safe-area-inset-top, 8px) env(safe-area-inset-right, 14px) env(safe-area-inset-bottom, 10px) env(safe-area-inset-left, 14px);
      max-width: 600px;
      margin: 0 auto;
    }

    /* En-tête minimaliste centré */
    header {
      flex: 0 0 auto;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 8px 0 6px;
      border-bottom: 1px solid var(--border-subtle);
    }

    .logo {
      font-size: 1.45rem;
      font-weight: 900;
      letter-spacing: -0.03em;
      line-height: 1;
    }

    .logo .flash {
      color: #FFFFFF;
    }

    .logo .beat {
      color: var(--accent-green);
    }

    /* Zone principale adaptable (Portrait : colonne / Paysage : 55% gauche / 45% droite) */
    main {
		flex: 1 1 auto;
		min-height: 0;
	  
		display: flex;
		flex-direction: column;
	  
		justify-content: flex-start;
		gap: 8px;
		padding-top: 6px;
	  
		overflow: hidden;
    }

    /* ==========================================================================
       ZONE VISUELLE (MESURE, PASTILLES DE TEMPS, PAD CENTRAL, SUBDIVISIONS)
       ========================================================================== */
    #visual-stage {
		flex: 0 0 auto;
		min-height: 0;

		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;

		gap: clamp(6px, 1.2vh, 12px);
		padding: 4px 0;
	}

    /* Indicateur de mesure */
    .measure-label {
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.14em;
      color: var(--text-secondary);
      text-transform: uppercase;
    }

    /* Pastilles des temps */
    .beat-dots-row {
		display: flex;
		flex-direction: column;

		align-items: center;
		justify-content: center;

		gap: 8px;

		width: 100%;
		min-height: 76px;

		padding: 0 8px;
	}
	
	.beat-dots-line {
		display: flex;

		align-items: center;
		justify-content: center;

		gap: 8px;

		width: 100%;
		min-height: 34px;
	}

    .beat-dot {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background-color: #161B26;
      border: 2px solid #2A3241;
      color: var(--text-secondary);
      font-size: 0.85rem;
      font-weight: 800;
      line-height: 1;
      font-variant-numeric: tabular-nums;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      margin: 0;
      text-align: center;
      transition: transform 0.06s ease-out, background-color 0.06s ease-out, border-color 0.06s ease-out, box-shadow 0.06s ease-out;
    }

    .beat-dot > span {
      display: block;
      line-height: 1;
      transform: translateY(-0.03em);
    }

    /* Pastilles compactes si > 8 temps en mode Perso */
    .beat-dots-row.compact .beat-dot {
      width: 28px;
      height: 28px;
      font-size: 0.75rem;
    }

    /* État par défaut du 1er temps / accentué au repos */
    .beat-dot.type-accent {
      border-color: rgba(255, 59, 92, 0.75);
      color: var(--accent-red);
    }

    .beat-dot.type-mute {
      border-color: #232936;
      color: #4A5568;
      opacity: 0.65;
    }

    /* Pastille illuminée en temps réel */
    .beat-dot.active-red {
      background-color: rgba(255, 59, 92, 0.25);
      border-color: var(--accent-red);
      color: #FFFFFF;
      box-shadow: 0 0 14px var(--accent-red-glow);
      transform: scale(1.1);
    }

    .beat-dot.active-green {
      background-color: rgba(0, 230, 118, 0.25);
      border-color: var(--accent-green);
      color: #FFFFFF;
      box-shadow: 0 0 14px var(--accent-green-glow);
      transform: scale(1.1);
    }

    .beat-dot.active-mute {
      background-color: rgba(100, 116, 139, 0.25);
      border-color: var(--beat-mute);
      color: #CBD5E1;
      transform: scale(1.06);
    }

    /* Pad Central Parfaitement Rond (aspect-ratio 1:1) */
    .pad-wrapper {
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 0 1 auto;
    }

    #central-pad {
      width: clamp(135px, 24vh, 215px);
      height: clamp(135px, 24vh, 215px);
      aspect-ratio: 1 / 1;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 30%, #232A38 0%, #141822 75%);
      border: 3px solid #262E3D;
      box-shadow:
        0 12px 32px rgba(0, 0, 0, 0.6),
        inset 0 2px 6px rgba(255, 255, 255, 0.05);
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      transition: transform 0.05s ease-out, background 0.05s ease-out, border-color 0.05s ease-out, box-shadow 0.05s ease-out;
    }

    #central-pad-number {
      font-size: clamp(3.6rem, 8.5vh, 5.8rem);
      font-weight: 900;
      line-height: 1;
      font-variant-numeric: tabular-nums;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 0;
      margin: 0;
      transform: translateY(-0.04em);
      color: #FFFFFF;
      letter-spacing: -0.04em;
      transition: color 0.05s ease-out;
    }

    /* États Flash du Pad Central */
    #central-pad.flash-red {
      background: radial-gradient(circle at 50% 50%, #FF6680 0%, #FF3B5C 75%);
      border-color: #FF94A6;
      box-shadow:
        0 0 42px var(--accent-red-glow),
        0 0 80px rgba(255, 59, 92, 0.35);
      transform: scale(1.035);
    }

    #central-pad.flash-red #central-pad-number {
      color: #0B0E14;
    }

    #central-pad.flash-green {
      background: radial-gradient(circle at 50% 50%, #52FF9E 0%, #00E676 75%);
      border-color: #9EFFC6;
      box-shadow:
        0 0 42px var(--accent-green-glow),
        0 0 80px rgba(0, 230, 118, 0.35);
      transform: scale(1.035);
    }

    #central-pad.flash-green #central-pad-number {
      color: #0B0E14;
    }

    #central-pad.flash-mute {
      background: radial-gradient(circle at 50% 50%, #334155 0%, #1E293B 80%);
      border-color: #64748B;
      transform: scale(1.015);
    }

    #central-pad.flash-mute #central-pad-number {
      color: #94A3B8;
    }

    /* Pilule des Subdivisions sous le pad central */
    #subdivision-pill {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      background-color: #131822;
      border: 1px solid var(--border-subtle);
      border-radius: 999px;
      padding: 7px 16px;
      min-height: 30px;
      transition: opacity 0.15s ease;
    }

    #subdivision-pill.hidden {
      display: none;
    }

    .sub-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background-color: #1C2331;
      border: 2px solid #384357;
      transition: background-color 0.05s ease-out, border-color 0.05s ease-out, box-shadow 0.05s ease-out, transform 0.05s ease-out;
    }

    .sub-dot.active {
      background-color: var(--accent-blue);
      border-color: #80D8FF;
      box-shadow: 0 0 12px var(--accent-blue-glow);
      transform: scale(1.25);
    }

    /* ==========================================================================
       ZONE DE CONTRÔLES (PANNEAU BAS EN PORTRAIT / 45% DROITE EN PAYSAGE)
       ========================================================================== */
    #controls-panel {
		flex: 1 1 0;
		min-height: 0;

		overflow-y: auto;
		overscroll-behavior: contain;
		-webkit-overflow-scrolling: touch;

		background-color: var(--bg-panel);
		border: 1px solid var(--border-subtle);
		border-radius: 22px;
		padding: 12px;

		display: flex;
		flex-direction: column;
		gap: 10px;

		box-shadow: 0 -4px 24px rgba(0, 0, 0, 0.35);
	}

    /* 1. Ligne Tempo (-5, -1, BPM direct, +1, +5, TAP) */
    .tempo-row {
      display: grid;
      grid-template-columns: 1fr 1fr 1.65fr 1fr 0.85fr 1.25fr;
      gap: 6px;
      align-items: stretch;
    }

    .ctrl-btn {
      background-color: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: 12px;
      color: var(--text-primary);
      font-family: var(--font-main);
      font-weight: 700;
      font-size: 0.85rem;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      min-height: 44px;
      transition: background-color 0.1s ease, border-color 0.15s ease, transform 0.08s ease;
    }

    .ctrl-btn:active {
      transform: scale(0.95);
      background-color: var(--bg-card-hover);
    }

    /* Bloc central BPM éditable */
    .bpm-display-box {
      background-color: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 4px 2px;
      cursor: text;
      position: relative;
      transition: border-color 0.15s ease;
    }

    .bpm-display-box:focus-within {
      border-color: var(--accent-green);
    }

    #bpm-input {
      width: 100%;
      background: transparent;
      border: none;
      outline: none;
      color: #FFFFFF;
      font-family: var(--font-main);
      font-size: 1.35rem;
      font-weight: 900;
      text-align: center;
      line-height: 1.05;
      padding: 0;
      -moz-appearance: textfield;
    }

    #bpm-input::-webkit-outer-spin-button,
    #bpm-input::-webkit-inner-spin-button {
      -webkit-appearance: none;
      margin: 0;
    }

    .bpm-unit {
      font-size: 0.62rem;
      font-weight: 800;
      letter-spacing: 0.08em;
      color: var(--accent-green);
      margin-top: 1px;
    }

    #btn-tap {
      font-weight: 800;
      letter-spacing: 0.04em;
    }

    #btn-tap.tapped {
      border-color: var(--accent-blue);
      background-color: var(--accent-blue-bg);
      color: var(--accent-blue);
    }

    /* 2. Curseur (Slider 30 - 260) */
    .slider-container {
      background-color: var(--bg-card);
      border: 1px solid var(--border-subtle);
      border-radius: 12px;
      padding: 8px 12px;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .slider-bound {
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--text-secondary);
      min-width: 22px;
      text-align: center;
    }

    input[type="range"]#bpm-slider {
      -webkit-appearance: none;
      appearance: none;
      flex: 1;
      height: 6px;
      background: #262E3D;
      border-radius: 999px;
      outline: none;
      cursor: pointer;
    }

    input[type="range"]#bpm-slider::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: var(--accent-green);
      border: 3px solid #0B0E14;
      box-shadow: 0 0 0 2px var(--accent-green), 0 0 12px var(--accent-green-glow);
      cursor: pointer;
      transition: transform 0.1s ease;
    }

    input[type="range"]#bpm-slider::-webkit-slider-thumb:active {
      transform: scale(1.15);
    }

    input[type="range"]#bpm-slider::-moz-range-thumb {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      background: var(--accent-green);
      border: 3px solid #0B0E14;
      box-shadow: 0 0 0 2px var(--accent-green), 0 0 12px var(--accent-green-glow);
      cursor: pointer;
    }

    /* 3. Bouton Principal DÉMARRER / ARRÊTER */
    #btn-toggle-play {
      width: 100%;
      min-height: 48px;
      border: none;
      border-radius: 14px;
      background-color: var(--accent-green);
      color: #0B0E14;
      font-family: var(--font-main);
      font-size: 0.98rem;
      font-weight: 900;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      cursor: pointer;
      box-shadow: 0 4px 18px rgba(0, 230, 118, 0.28);
      transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease, transform 0.08s ease;
    }

    #btn-toggle-play:active {
      transform: scale(0.985);
    }

    #btn-toggle-play.playing {
      background-color: var(--accent-red);
      color: #FFFFFF;
      box-shadow: 0 4px 18px rgba(255, 59, 92, 0.35);
    }

    /* Groupes de sections (Signature Rythmique, Subdivisions) */
    .control-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .section-title {
      font-size: 0.68rem;
      font-weight: 800;
      letter-spacing: 0.1em;
      color: var(--text-secondary);
      text-transform: uppercase;
    }

    /* 4. Signature Rythmique */
    .sig-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 6px;
    }

    .sig-btn {
      min-height: 36px;
      border-radius: 10px;
      font-size: 0.84rem;
    }

    .sig-btn.active {
      border-color: var(--accent-green);
      background-color: var(--accent-green-bg);
      color: var(--accent-green);
    }

    #btn-perso {
      width: 100%;
      min-height: 36px;
      border-radius: 10px;
      font-size: 0.84rem;
    }

    #btn-perso.active {
      border-color: var(--accent-green);
      background-color: var(--accent-green-bg);
      color: var(--accent-green);
    }

    /* Tiroir de configuration Perso (1 à 16 temps + accents cliquables) */
    #perso-drawer {
      display: none;
      flex-direction: column;
      gap: 8px;
      background-color: #0F131B;
      border: 1px solid var(--border-strong);
      border-radius: 12px;
      padding: 10px;
    }

    #perso-drawer.open {
      display: flex;
    }

    .perso-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .perso-count-controls {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .perso-step-btn {
      width: 32px;
      height: 32px;
      min-height: 32px;
      border-radius: 8px;
      font-size: 1rem;
      font-weight: 900;
    }

    #perso-count-label {
      font-size: 0.84rem;
      font-weight: 800;
      color: #FFFFFF;
      min-width: 66px;
      text-align: center;
    }

    .perso-legend {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.65rem;
      font-weight: 700;
      color: var(--text-secondary);
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .legend-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    .perso-beats-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      justify-content: center;
    }

    .perso-beat-pill {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      border: 2px solid transparent;
      font-family: var(--font-main);
      font-size: 0.8rem;
      font-weight: 800;
      line-height: 1;
      font-variant-numeric: tabular-nums;
      padding: 0;
      margin: 0;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.08s ease;
    }

    .perso-beat-pill > span {
      display: block;
      line-height: 1;
      transform: translateY(-0.03em);
    }

    .perso-beat-pill:active {
      transform: scale(0.9);
    }

    .perso-beat-pill[data-state="accent"] {
      background-color: rgba(255, 59, 92, 0.2);
      border-color: var(--accent-red);
      color: var(--accent-red);
    }

    .perso-beat-pill[data-state="normal"] {
      background-color: rgba(0, 230, 118, 0.16);
      border-color: var(--accent-green);
      color: var(--accent-green);
    }

    .perso-beat-pill[data-state="mute"] {
      background-color: rgba(100, 116, 139, 0.16);
      border-color: var(--beat-mute);
      color: #94A3B8;
    }

    /* 5. Subdivisions */
    .sub-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
    }

    .sub-btn {
      min-height: 36px;
      border-radius: 10px;
      font-size: 0.82rem;
    }

    .sub-btn.active {
      border-color: var(--accent-blue);
      background-color: var(--accent-blue-bg);
      color: var(--accent-blue);
    }

    /* 6. Bascules Audio & Visuelles (Bip ON, Croche ON, Halo ON) */
    .toggles-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
    }

    .toggle-btn {
      min-height: 38px;
      border-radius: 10px;
      font-size: 0.78rem;
      font-weight: 800;
      color: var(--text-secondary);
    }

    .toggle-btn.active {
      border-color: rgba(0, 230, 118, 0.55);
      background-color: var(--accent-green-bg);
      color: var(--accent-green);
    }

    /* ==========================================================================
       RESPONSIVE & ROTATION D'ÉCRAN (MODE PAYSAGE / LANDSCAPE)
       - 55% gauche : Zone visuelle (Mesure, pastilles, pad rond, subdivisions)
       - 45% droite : Panneau de configuration dans le même ordre
       ========================================================================== */
    @media (orientation: landscape) and (min-width: 560px) {
      #app {
        max-width: 100%;
        padding: 6px 14px;
      }

      header {
        padding: 2px 0 4px;
      }

      .logo {
        font-size: 1.2rem;
      }

      main {
        flex-direction: row;
        align-items: stretch;
        gap: 14px;
        padding-top: 6px;
      }

      /* 55% gauche attribués à la zone visuelle */
      #visual-stage {
        flex: 0 0 55%;
        width: 55%;
        height: 100%;
        justify-content: center;
        gap: clamp(6px, 2vh, 14px);
      }

      #central-pad {
        width: clamp(120px, 44vh, 250px);
        height: clamp(120px, 44vh, 250px);
      }

      #central-pad-number {
        font-size: clamp(3.2rem, 16vh, 6.2rem);
      }

      /* 45% droite attribués aux contrôles */
      #controls-panel {
        flex: 1 1 45%;
        width: 45%;
        height: 100%;
        overflow-y: auto;
        justify-content: space-between;
        padding: 10px 12px;
        gap: 6px;
        border-radius: 18px;
      }

      .ctrl-btn {
        min-height: 36px;
        font-size: 0.8rem;
      }

      #bpm-input {
        font-size: 1.15rem;
      }

      .slider-container {
        padding: 5px 10px;
      }

      #btn-toggle-play {
        min-height: 40px;
        font-size: 0.9rem;
      }

      .sig-btn, #btn-perso, .sub-btn {
        min-height: 31px;
        font-size: 0.78rem;
      }

      .toggle-btn {
        min-height: 33px;
        font-size: 0.74rem;
      }

      .section-title {
        font-size: 0.62rem;
      }
    }

    /* Ajustement petits écrans portrait (hauteur < 680px) */
    @media (orientation: portrait) and (max-height: 680px) {
      header {
        padding: 4px 0;
      }
      .logo {
        font-size: 1.25rem;
      }
      #central-pad {
        width: 125px;
        height: 125px;
      }
      #central-pad-number {
        font-size: 3.4rem;
      }
      #controls-panel {
        padding: 9px;
        gap: 7px;
      }
      .ctrl-btn {
        min-height: 38px;
      }
      #btn-toggle-play {
        min-height: 42px;
      }
      .sig-btn, #btn-perso, .sub-btn, .toggle-btn {
        min-height: 32px;
      }
    }
