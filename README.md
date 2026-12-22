# RaceSync Studio

Use Node.js 22.12+ or 24 LTS and npm. Run these commands from the extracted project directory.

```sh
npm ci
npm run dev
```

Open http://localhost:5173 for development. Vite reloads changes automatically.

## Offline build

Run `npm run build` to generate a self-contained `dist/index.html`. Open that file directly in a modern browser or use `npm run preview` at http://localhost:4173.

## Your library

Before moving from a previous version, export a backup from Library. Restore the JSON in the new app. Each browser profile and origin has its own IndexedDB storage, including separate stores for development and preview ports. Restore replaces the current library.

The app ships with no telemetry. Import your own VBO recordings from the Library tab, or restore a backup. Keep the project and build private if your library contains recordings you do not want shared.

## Source

- src/main.jsx mounts the app once the library has loaded.
- src/lib/ holds non-UI logic: bootstrap.js (saved library loading), storage.js (IndexedDB, backup and restore), overlay.js and profiles.js (chart data), passes.js, format.js and constants.js.
- src/hooks/ has useLibrary (tracks, selection, saving) and useImportFlow (VBO import queue and drafts).
- src/components/library/ covers the Library tab: toolbar, session list, import review, session fields and the gate editor.
- src/components/analysis/ renders the dashboards and charts, with src/components/analysis/traces/ for the pass comparison view.
- src/components/layout/ has the shared header and tab bar.
- src/telemetry.js contains GPS processing and clustering.
- src/styles.css controls layout and colours.
