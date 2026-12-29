# Log Jam HTML5

This vanilla JavaScript port uses the exported PNG and TTF files in the parent project folder. The export folders stay unchanged.

## Run locally

Install Node.js if it is not already installed, open a terminal in `html5-game`, then run:

```powershell
node serve.mjs
```

Open `http://127.0.0.1:8765/html5-game/` in a browser. The local server is needed because the game loads JavaScript modules and shared assets from the parent folder.

Use **↓** or **Space** to proceed through the menu and start. During play, each press of **←** lowers the angular speed and each press of **→** raises it. The best time is stored in `localStorage`.
