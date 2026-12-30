# Afterglow: Cityline Sprint

A browser-based, third-person 3D endless runner set on rain-slick city streets at night.

## Play

Open `index.html` in a modern browser. Three.js is bundled locally, so the game runs without a build step or network access; optional display fonts load from Google Fonts and fall back to system fonts. For local development, serve this directory over HTTP (for example, `python3 -m http.server 8000`) and open `http://localhost:8000`.

## Controls

- **A / D** or **← / →**: change lanes
- **W / ↑ / Space**: jump
- **S / ↓**: slide
- **P / Esc**: pause or resume
- **Enter**: start or restart
- On touch screens, swipe to move; tap to jump.

Avoid buses and cars, jump barriers and cones, slide under gates, collect coins, and grab temporary shield, magnet, and double-score power-ups. Your best score is saved in browser storage.

## Implementation

The city, runner, traffic, weather, lighting, and collectible items are rendered in real-time with Three.js. The road and scenery recycle continuously, so the run has no fixed end. Sounds are synthesized in-browser and do not require downloaded audio assets. The Three.js runtime is distributed under the MIT license in `vendor/THREE-LICENSE.txt`.
