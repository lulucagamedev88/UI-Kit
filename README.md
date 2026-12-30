# MOLIMO — A Luz Eterna (Android UI Kit)

Android Jetpack Compose rewrite of the **MOLIMO — Royal Fantasy Futurism UI Kit**.

## Included Screens & Modules
- **Main Menu**: Desolate solar ruins backdrop, 4 persistent Save Slots (DataStore), 4-tab Settings (Controlo, Áudio, Idioma, Ecrã), editable Credits, and Quit confirmation modal.
- **Player Registration**: "ENTER NAME" flow with interactive virtual keyboard (`Q–P`, `A–L`, `Z–M`, `-`, `ENT`), live validation, and blinking caret.
- **Cutscene System**: 3-cue cinematic sequence with replaceable media mode toggle, configurable subtitles, synthesized royal drone chord (`AudioTrack`), and silent **The Veins** curtain transitions.
- **World Map**: Interactive pan/zoom cartography, 5 demo regions with cycleable exploration states, crisp pixel-art markers, and filterable legend.
- **Transition Canvas**: Live 16×9 **The Veins** progressive curtain preview with 6 propagation directions, gold/background presets, and strict silent transitions.
- **Sound Kit**: Live `SoundPool` audition for `UI_Select.wav`, `UI_Enter.wav`, and `UI_Exit.wav` with master/UI volume sliders and mute toggle.
- **HUD & Dialogue**: Compact top-left HUD with Kim portrait, Ruby HP bar with delayed damage trail, Stamina auto-recovery, Gold XP bar, and toggleable dialogue overlay.
- **Inventory, Equipment & Shop**: Category-filtered 20-slot inventory grid, Guardian silhouette equipment screen with live stat calculation & quick-swap, and merchant shop with Aurum balance and confirmation modal.
- **Palette & Unity 6.5 Hub**: 60-30-10 color palette with tap-to-copy hex values, button/bar/dialogue states, and Unity 6.5 package overview.
- **Checklist Modal**: Interactive 6-pillar Art Direction validation checklist (`Validar Pacote`).

## Build
- Kotlin + Jetpack Compose + Material 3
- Bundled fonts: Cinzel, Plus Jakarta Sans, JetBrains Mono (`res/font/`)
- Native pixel-art drawables (`res/drawable-nodpi/`) and WAV audio (`res/raw/`)
- Persistent preferences via Jetpack DataStore
