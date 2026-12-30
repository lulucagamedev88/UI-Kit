# MOLIMO — A Luz Eterna (Desktop HD Web & Unity 6.5 UI Kit)

Desktop HD **Web** workbench (**React + Vite + TypeScript**, **16:9 — 1920×1080**) for the **MOLIMO — Royal Fantasy Futurism UI Kit**, aligned with **Unity 6.5** (`MolimoByLulucaGameDev`).

## Included Screens & Modules
- **Main Menu**: Desolate solar ruins backdrop, 4 persistent Save Slots (`localStorage`), 4-tab Settings (Controlo, Áudio, Idioma, Ecrã), editable Credits, and Quit confirmation modal.
- **Player Registration**: "ENTER NAME" flow with interactive virtual keyboard (`Q–P`, `A–L`, `Z–M`, `-`, `ENT`), live validation, and blinking caret.
- **Cutscene System**: 3-cue cinematic sequence with replaceable media mode toggle, configurable subtitles, synthesized royal drone chord (**Web Audio API**), and silent **The Veins** curtain transitions.
- **World Map**: Interactive pan/zoom cartography, 5 demo regions with cycleable exploration states, crisp pixel-art markers, and filterable legend.
- **Transition Canvas**: Live 16×9 **The Veins** progressive curtain preview with 6 propagation directions, gold/background presets, and strict silent transitions.
- **Sound Kit**: Live Web Audio audition for `UI_Select.wav`, `UI_Enter.wav`, and `UI_Exit.wav` with master/UI volume sliders and mute toggle.
- **HUD & Dialogue**: Compact top-left HUD with Kim portrait, Ruby HP bar with delayed damage trail, Stamina auto-recovery, Gold XP bar, and toggleable dialogue overlay.
- **Inventory, Equipment & Shop**: Category-filtered 20-slot inventory grid, Guardian silhouette equipment screen with live stat calculation & quick-swap, and merchant shop with Aurum balance and confirmation modal.
- **Palette & Unity 6.5 Hub**: 60-30-10 color palette with click-to-copy hex values, button/bar/dialogue states, C# Inspector snippets (`MolimoByLulucaGameDev`), and Unity 6.5 package overview.
- **Checklist Modal**: Interactive 6-pillar Art Direction validation checklist (`Validar`).

## Desktop Workbench & Keyboard Shortcuts
- **3-Pane 16:9 Layout**: Collapsible `HIERARQUIA` dock (`H`), wide Center 16:9 Viewport, collapsible `INSPECTOR · UNITY 6.5` panel (`I`), Top Menu Bar, and Bottom Status Bar.
- **Shortcuts**: `1–9`, `0` (All), `L` (Shop), `P` (Palette), `U` (Unity 6.5 Hub), `G` (4px Grid), `V` (The Veins overlay), `H` (Hierarchy), `I` (Inspector), `Esc` (Close modal / Main Menu).

## Tech Stack & Build
- **Stack**: React 18 + Vite 6 + TypeScript 5 (`index.html`, `vite.config.ts`, `tsconfig.json`, `src/`)
- **Typography**: Cinzel, Plus Jakarta Sans, and JetBrains Mono (loaded via Google Fonts in `index.html`)
- **Assets**: Crisp pixel-art sprites in `public/assets/molimo/` and official WAV sound kit in `public/MOLIMO_UI_SoundKit/Audio/`
- **Browser APIs**: `localStorage` (save slots & settings persistence) and **Web Audio API** / HTML5 Audio (UI sound kit & cutscene drone)

## Commands
```bash
npm install
npm run dev      # Starts Vite dev server on http://localhost:3000
npm run build    # Type-checks (tsc --noEmit) and builds to dist/
npm run preview  # Previews the production build on http://localhost:4173
```
