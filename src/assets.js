const image = (path) => {
  const item = new Image();
  item.src = new URL(path, document.baseURI).href;
  return item;
};

const spriteFrames = (folder, count) =>
  Array.from({ length: count }, (_, index) => image(`./sprites/DefineSprite_${folder}/${index + 1}.png`));

export const assets = {
  menu: image("./frames/33.png"),
  instructions: image("./frames/38.png"),
  gameplay: image("./frames/53.png"),
  gameOver: image("./frames/65.png"),
  character: spriteFrames(42, 9),
  log: spriteFrames(51, 9),
  combined: spriteFrames(52, 3),
  countdown: spriteFrames(61, 35),
};

export function assetsReady() {
  return Object.values(assets).flat().every((item) => item.complete && item.naturalWidth > 0);
}

export function assetReport() {
  const items = Object.values(assets).flat();
  const failed = items.filter((item) => item.complete && item.naturalWidth === 0);
  return { loaded: items.filter((item) => item.complete && item.naturalWidth > 0).length, total: items.length, failed };
}
