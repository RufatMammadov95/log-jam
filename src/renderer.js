import { assets } from "./assets.js";
import { formatTime, Stage } from "./game.js";

const W = 320;
const H = 240;

function drawImage(ctx, image, x, y, w, h) {
  if (image?.complete && image.naturalWidth > 0) ctx.drawImage(image, x, y, w, h);
}

function drawBackdrop(ctx, image) {
  drawImage(ctx, image, 0, 0, W, H);
}

function drawText(ctx, text, x, y, size, align = "left", color = "#fff", font = "Vonnes Extra Condensed") {
  ctx.save();
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  ctx.font = `800 ${size}px "${font}", Impact, sans-serif`;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function drawTimer(ctx, time, best) {
  // frame_53 and frame_65 include static timer artwork. Copy the clean sky
  // strip between the HUDs over both complete HUD bounds, including the
  // low bitmap residue below the labels. This keeps the original backdrop.
  ctx.drawImage(assets.gameplay, 105, 0, 110, 64, 0, 0, 100, 64);
  ctx.drawImage(assets.gameplay, 105, 0, 110, 64, 220, 0, 100, 64);

  const drawClock = (milliseconds, centerX) => {
    const value = formatTime(milliseconds);
    const cellWidth = 12;
    const firstCell = centerX - ((value.length - 1) * cellWidth) / 2;
    ctx.save();
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.font = '700 24px "Vonnes Compressed", Impact, sans-serif';
    for (let index = 0; index < value.length; index += 1) {
      ctx.fillText(value[index], firstCell + index * cellWidth, 3);
    }
    ctx.restore();
  };

  // A fixed character cell keeps each digit in place as the time advances.
  drawClock(time, 50);
  drawText(ctx, "TIME", 10, 28, 12, "left", "#4e87bd", "Vonnes Extra Condensed");
  drawClock(best, 270);
  drawText(ctx, "BEST", 310, 28, 12, "right", "#4e87bd", "Vonnes Extra Condensed");
}

function drawActor(ctx, game) {
  const log = assets.log[game.logFrame];
  const character = assets.character[game.characterFrame];
  drawImage(ctx, log, 2, 148, 242, 167);

  ctx.save();
  // The Flash clip rotates around its lower center, where the feet meet the log.
  ctx.translate(160, 151);
  ctx.rotate((game.angle * Math.PI) / 180);
  drawImage(ctx, character, -85, -151, 170, 162);
  ctx.restore();
}

function drawCountdown(ctx, game) {
  drawImage(ctx, assets.countdown[game.countdownIndex], 129, 55, 63, 63);
}

function drawGameOver(ctx, game) {
  drawBackdrop(ctx, assets.gameOver);
  drawTimer(ctx, game.elapsed * 1000, game.best * 1000);
  if (!game.isNewBest) {
    // The exported result card already contains the exact best-time title and
    // buttons. Only replace that title for the alternate ActionScript result.
    ctx.drawImage(assets.gameplay, 85, 42, 150, 31, 82, 24, 156, 40);
    drawText(ctx, "BAD LUCK!", 160, 28, 26, "center", "#4d88c0");
  }
}

export function render(ctx, game) {
  ctx.clearRect(0, 0, W, H);

  if (game.stage === Stage.MENU) {
    drawBackdrop(ctx, assets.menu);
    return;
  }
  if (game.stage === Stage.INSTRUCTIONS) {
    drawBackdrop(ctx, assets.instructions);
    return;
  }
  if (game.stage === Stage.GAME_OVER) {
    drawGameOver(ctx, game);
    return;
  }

  drawBackdrop(ctx, assets.gameplay);
  drawTimer(ctx, game.elapsed * 1000, game.best * 1000);
  drawActor(ctx, game);
  if (game.stage === Stage.COUNTDOWN) drawCountdown(ctx, game);
}
