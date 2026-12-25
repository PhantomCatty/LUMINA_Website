# LUMINA: Echoes of Astalia — Technical Portfolio Dossier

A static, GitHub Pages-ready project portfolio website for **LUMINA: Echoes of Astalia** (LEoA), designed for graduate admissions (CMU ETC, NTU GDAT) and engineering/design review.

## Local Preview

```powershell
node serve.cjs
```

Then open **http://127.0.0.1:4180/** in your browser.
> Do not open `index.html` directly via `file://` — `<model-viewer>` (GLB + Draco WASM) and byte-range video/audio seeking require an HTTP server.

## Structure

- `index.html` — Semantic 6-chapter project dossier (`00 Overview`, `01 Footage`, `02 Systems`, `03 3D Asset`, `04 Origin`, `05 Credits & OST`).
- `styles/tokens.css` & `styles/main.css` — Dual-theme design system (**DAY // OMNI** industrial archive ⇄ **NIGHT // STARFALL** Luciarion celestial observatory).
- `js/data.js` — All gameplay clips, interactive OS/IPC layers, Character AI state machine data, source-defined tick budgets, verified C#/HLSL code excerpts, and OST playlist.
- `js/app.js` — Theme switcher, coordinate scroll-spy rail, footage deck, interactive OS/IPC stack inspector, AI state & budget simulator, code slice viewer, lazy-mounted `<model-viewer>` 3D stage, lightbox, and soundtrack dock.
- `js/starfield.js` — Restrained astrolabe orbital ring & night pinpoint starfield canvas.
- `media/` — Curated LEoA screenshots (`media/shots/`), gameplay videos (`trailer-en.mp4`, `idle.mp4`, `streaming.mp4`, `time.mp4`), 3D GLB models (`astalia-web.glb`, `astalia-web2.glb`), and 4 OST tracks (`media/music/`).
- `vendor/` — Locally hosted `<model-viewer>` and Draco WASM decoder.
- `assets/` — Original `Astalia_Stellaris` concept archive assets preserved intact.

## Swapping or Adding Media

1. **Replace or add gameplay screenshots**: drop images into `media/shots/` and update paths in `index.html` or `js/data.js`.
2. **Swap trailer or footage clips**: replace `media/trailer-en.mp4`, `media/idle.mp4`, `media/streaming.mp4`, or `media/time.mp4` (keep individual files under 100 MB for GitHub Pages).
3. **Update 3D models**: replace `media/astalia-web.glb` or `media/astalia-web2.glb`.
4. **Update OST tracks**: place `.mp3` and `.webp` covers in `media/music/` and edit `window.LUMINA_DATA.tracks` in `js/data.js`.
