# Log Jam HTML5

This vanilla JavaScript port uses the exported PNG, SVG, and TTF files in this repository. The original export folders stay unchanged.

## Run locally

Install Node.js if it is not already installed, open a terminal in `html5-game`, then run:

```powershell
node serve.mjs
```

Open `http://127.0.0.1:8765/` in a browser. The previous `http://127.0.0.1:8765/html5-game/` address also works. The local server is needed because the game loads JavaScript modules and assets.

Use **↓** or **Space** to proceed through the menu and start. During play, each press of **←** lowers the angular speed and each press of **→** raises it. The best time is stored in `localStorage`.
