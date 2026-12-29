export const Stage = Object.freeze({
  MENU: "menu",
  INSTRUCTIONS: "instructions",
  COUNTDOWN: "countdown",
  PLAYING: "playing",
  GAME_OVER: "game-over",
});

const BEST_KEY = "log-jam-best-time";
const frameRate = 30;

function readBest() {
  const storedMilliseconds = Number(localStorage.getItem(BEST_KEY));
  return Number.isFinite(storedMilliseconds) && storedMilliseconds > 0 ? storedMilliseconds / 1000 : 0;
}

export function makeGame() {
  return {
    stage: Stage.MENU,
    speed: 1,
    gravity: 0.92,
    angle: 0,
    elapsed: 0,
    best: readBest(),
    isNewBest: false,
    countdownElapsed: 0,
    countdownIndex: 0,
    characterFrame: 0,
    logFrame: 0,
    animationClock: 0,
    physicsAccumulator: 0,
    physicsFrames: 0,
    currentKeys: new Set(),
  };
}

export function startCountdown(game) {
  game.stage = Stage.COUNTDOWN;
  game.speed = 1;
  game.gravity = 0.92;
  game.angle = 0;
  game.elapsed = 0;
  game.countdownElapsed = 0;
  game.countdownIndex = 0;
  game.animationClock = 0;
  game.physicsAccumulator = 0;
  game.physicsFrames = 0;
  game.isNewBest = false;
}

function finishGame(game) {
  game.stage = Stage.GAME_OVER;
  game.isNewBest = game.elapsed > game.best;
  if (game.isNewBest) {
    game.best = game.elapsed;
    localStorage.setItem(BEST_KEY, String(Math.round(game.best * 1000)));
  }
}

function stepPhysics(game) {
  // A 30 fps fixed step preserves the frame-48 ActionScript recurrence at
  // every display refresh rate: speed /= gravity; rotation += speed.
  const safeGravity = Math.max(0.08, game.gravity);
  game.speed /= safeGravity;
  game.angle += game.speed;

  // The timer sprite executes its gravity update every two timeline frames.
  game.physicsFrames += 1;
  if (game.physicsFrames % 2 === 0) game.gravity -= game.elapsed / 50000;

  if (Math.abs(game.angle) > 70) finishGame(game);
}

export function updateGame(game, deltaSeconds) {
  const dt = Math.min(deltaSeconds, 0.1);
  game.animationClock += dt;

  if (game.stage === Stage.COUNTDOWN) {
    game.countdownElapsed += dt;
    game.countdownIndex = Math.min(Math.floor(game.countdownElapsed * frameRate), 34);
    if (game.countdownElapsed >= 35 / frameRate) {
      game.stage = Stage.PLAYING;
      game.elapsed = 0;
      game.animationClock = 0;
      game.physicsAccumulator = 0;
      game.physicsFrames = 0;
    }
    return;
  }

  if (game.stage !== Stage.PLAYING) return;

  game.physicsAccumulator += dt;
  const fixedStep = 1 / frameRate;
  while (game.physicsAccumulator >= fixedStep && game.stage === Stage.PLAYING) {
    game.physicsAccumulator -= fixedStep;
    game.elapsed += fixedStep;
    stepPhysics(game);
  }

  const quick = Math.abs(game.angle) > 20;
  const charSequence = quick ? [6, 7] : [1, 2, 3, 4];
  const logSequence = quick ? [6, 7] : [1, 2, 3, 4];
  const animationFrame = Math.floor(game.animationClock * frameRate);
  game.characterFrame = charSequence[animationFrame % charSequence.length];
  game.logFrame = logSequence[animationFrame % logSequence.length];
}

export function pressLeft(game) {
  if (game.stage === Stage.PLAYING) game.speed -= 1;
}

export function pressRight(game) {
  if (game.stage === Stage.PLAYING) game.speed += 1;
}

export function activate(game) {
  if (game.stage === Stage.MENU) {
    game.stage = Stage.INSTRUCTIONS;
  } else if (game.stage === Stage.INSTRUCTIONS) {
    startCountdown(game);
  } else if (game.stage === Stage.GAME_OVER) {
    startCountdown(game);
  }
}

export function formatTime(milliseconds) {
  const totalMs = Math.max(0, Math.floor(milliseconds));
  const minutes = Math.floor(totalMs / 60000);
  const seconds = Math.floor(totalMs / 1000) % 60;
  const centiseconds = Math.floor((totalMs % 1000) / 10);
  return `${minutes}:${String(seconds).padStart(2, "0")}:${String(centiseconds).padStart(2, "0")}`;
}
