import { assetReport, assetsReady } from "./assets.js";
import { activate, makeGame, pressLeft, pressRight, Stage, updateGame } from "./game.js";
import { createTouchInput } from "./input.js";
import { render } from "./renderer.js";

const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
const game = makeGame();
canvas.focus({ preventScroll: true });
const actionButtons = [
  [document.querySelector("#menu-action"), Stage.MENU],
  [document.querySelector("#instructions-action"), Stage.INSTRUCTIONS],
  [document.querySelector("#restart-action"), Stage.GAME_OVER],
];
const touchControls = document.querySelector("#touch-controls");
function applyDirection(direction) {
  if (game.stage !== Stage.PLAYING) return;
  if (direction === "left") pressLeft(game);
  else pressRight(game);
}

const touchInput = createTouchInput({
  buttons: [
    [document.querySelector("#touch-left"), "left"],
    [document.querySelector("#touch-right"), "right"],
  ],
  isPlaying: () => game.stage === Stage.PLAYING,
  onDirection: applyDirection,
});
let previousTime = 0;

function updateActionButtons() {
  for (const [button, stage] of actionButtons) {
    button.classList.toggle("is-visible", game.stage === stage);
  }
}

function frame(timestamp) {
  const dt = previousTime ? (timestamp - previousTime) / 1000 : 0;
  previousTime = timestamp;
  if (assetsReady()) updateGame(game, dt);
  if (game.stage !== Stage.PLAYING && touchInput.activeCount) touchInput.releaseAll();
  render(ctx, game);
  updateActionButtons();
  touchControls.classList.toggle("is-visible", game.stage === Stage.PLAYING);
  const report = assetReport();
  if (report.failed.length || report.loaded < report.total) {
    ctx.save();
    ctx.fillStyle = "rgba(0, 0, 0, 0.78)";
    ctx.fillRect(4, 4, 312, 43);
    ctx.fillStyle = "white";
    ctx.font = "12px Arial";
    const failure = report.failed[0]?.src;
    ctx.fillText(failure ? `Asset failed: ${failure}` : `Loading game assets ${report.loaded}/${report.total}`, 9, 18);
    if (report.failed.length > 1) ctx.fillText(`${report.failed.length} assets failed`, 9, 36);
    ctx.restore();
  }
  requestAnimationFrame(frame);
}

for (const [button] of actionButtons) {
  button.addEventListener("click", () => {
    activate(game);
    canvas.focus({ preventScroll: true });
  });
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 320,
    y: ((event.clientY - rect.top) / rect.height) * 240,
  };
}

canvas.addEventListener("click", (event) => {
  const { x, y } = canvasPoint(event);
  if (game.stage === Stage.MENU && x > 125 && y > 170) activate(game);
  else if (game.stage === Stage.INSTRUCTIONS && x > 105 && x < 215 && y > 105) activate(game);
  else if (game.stage === Stage.GAME_OVER && x > 95 && x < 225 && y > 90 && y < 145) activate(game);
  else if (game.stage === Stage.GAME_OVER && x < 265 && y < 110) {
    game.stage = Stage.MENU;
  }
});

canvas.addEventListener("pointerdown", () => canvas.focus({ preventScroll: true }));

window.addEventListener("keydown", (event) => {
  const key = event.code || event.key;
  const isDown = key === "ArrowDown" || key === "Down" || event.key === "ArrowDown";
  const isLeft = key === "ArrowLeft" || key === "Left" || event.key === "ArrowLeft";
  const isRight = key === "ArrowRight" || key === "Right" || event.key === "ArrowRight";
  const isSpace = key === "Space" || event.key === " ";
  if (isLeft || isRight || isDown || isSpace) event.preventDefault();
  if (event.repeat) return;
  if (isDown || isSpace || key === "Enter" || event.key === "Enter") {
    activate(game);
  } else if (isLeft) {
    applyDirection("left");
  } else if (isRight) {
    applyDirection("right");
  }
}, { capture: true });

window.addEventListener("blur", () => touchInput.releaseAll());
document.addEventListener("visibilitychange", () => {
  if (document.hidden) touchInput.releaseAll();
});

for (const family of [
  "Vonnes Compressed",
  "Vonnes Extra Condensed",
  "Vonnes Extra",
  "Vonnes Condensed",
]) {
  document.fonts.load(`800 20px "${family}"`).catch(() => {});
}

requestAnimationFrame(frame);
