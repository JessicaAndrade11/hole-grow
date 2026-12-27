const OBJECT_COLORS = ['#FFB5C2', '#B5EAD7', '#A0C4FF', '#FFE5A0', '#CDB4FF'];
const LIPSTICK_COLORS = ['#FF8FA3', '#E58FB0', '#FFB5C2', '#C9A0E8'];
const LIPSTICK_CASE_COLOR = '#C9B8E8';
const FLOWER_CENTER_COLOR = '#FFD86B';
const STEM_COLOR = '#8FCFA8';
const PAGES_COLOR = '#FFFDF7';
const RIBBON_COLOR = '#FFFDF7';
const SHADOW_COLOR = 'rgba(59, 46, 90, 0.14)';

const POT_COLORS = ['#F4B393', '#FFB5C2', '#A0C4FF'];
const DUCK_COLORS = ['#FFE08A', '#FFD36E', '#FFB5C2'];
const TEDDY_COLORS = ['#D9A97C', '#E8C1A0', '#CDB4FF'];
const SHELL_COLORS = ['#FFD1C1', '#FFB5C2', '#FFE5A0'];
const STARFISH_COLORS = ['#FFA98F', '#FFB5C2', '#CDB4FF'];

const OBJECT_TYPES = [
  { type: 'flower', sizes: [0.028, 0.034], maxLayers: 1, offset: 0, colors: OBJECT_COLORS },
  { type: 'lipstick', sizes: [0.026, 0.03], maxLayers: 1, offset: 0, colors: LIPSTICK_COLORS },
  { type: 'vase', sizes: [0.04, 0.05], maxLayers: 1, offset: 0, colors: OBJECT_COLORS },
  { type: 'cup', sizes: [0.034, 0.04], maxLayers: 3, offset: 0, colors: OBJECT_COLORS },
  { type: 'book', sizes: [0.045, 0.055], maxLayers: 4, offset: 0.35, colors: OBJECT_COLORS },
  { type: 'gift', sizes: [0.04, 0.05], maxLayers: 3, offset: 0.15, colors: OBJECT_COLORS },
  { type: 'cupcake', sizes: [0.032, 0.038], maxLayers: 1, offset: 0, colors: OBJECT_COLORS },
  { type: 'donut', sizes: [0.034, 0.04], maxLayers: 3, offset: 0.2, colors: OBJECT_COLORS },
  { type: 'jar', sizes: [0.036, 0.044], maxLayers: 1, offset: 0, colors: OBJECT_COLORS },
  { type: 'cake', sizes: [0.06, 0.07], maxLayers: 3, offset: 0, colors: OBJECT_COLORS },
  { type: 'mushroom', sizes: [0.03, 0.04], maxLayers: 1, offset: 0, colors: OBJECT_COLORS },
  { type: 'plant', sizes: [0.04, 0.05], maxLayers: 1, offset: 0, colors: POT_COLORS },
  { type: 'shell', sizes: [0.028, 0.034], maxLayers: 1, offset: 0, colors: SHELL_COLORS },
  { type: 'starfish', sizes: [0.032, 0.038], maxLayers: 1, offset: 0, colors: STARFISH_COLORS },
  { type: 'bucket', sizes: [0.04, 0.046], maxLayers: 1, offset: 0, colors: OBJECT_COLORS },
  { type: 'ball', sizes: [0.05, 0.06], maxLayers: 1, offset: 0, colors: OBJECT_COLORS },
  { type: 'duck', sizes: [0.032, 0.038], maxLayers: 1, offset: 0, colors: DUCK_COLORS },
  { type: 'block', sizes: [0.036, 0.042], maxLayers: 3, offset: 0.2, colors: OBJECT_COLORS },
  { type: 'teddy', sizes: [0.06, 0.065], maxLayers: 1, offset: 0, colors: TEDDY_COLORS },
  { type: 'bomb', sizes: [0.026, 0.03], maxLayers: 1, offset: 0, colors: OBJECT_COLORS }
];

const OBJECT_HALF_WIDTHS = {
  flower: 0.97,
  lipstick: 0.6,
  vase: 1.0,
  cup: 0.9,
  book: 1.0,
  gift: 0.85,
  cupcake: 0.85,
  donut: 1.0,
  jar: 0.7,
  cake: 1.0,
  mushroom: 1.0,
  plant: 0.8,
  shell: 0.85,
  starfish: 1.0,
  bucket: 0.85,
  ball: 1.0,
  duck: 1.0,
  block: 0.75,
  teddy: 0.97,
  bomb: 0.85
};

function getObjectHalfWidth(object) {
  const topLayer = Math.max(0, object.layers.length - 1);
  return object.radius * getLayerScale(object.type, topLayer) * OBJECT_HALF_WIDTHS[object.type];
}

const OBJECT_DRAWERS = {
  flower: drawFlower,
  lipstick: drawLipstick,
  vase: drawVase,
  cup: drawCups,
  book: drawBooks,
  gift: drawGifts,
  cupcake: drawCupcake,
  donut: drawDonuts,
  jar: drawJar,
  cake: drawCake,
  mushroom: drawMushroom,
  plant: drawPlant,
  shell: drawShell,
  starfish: drawStarfish,
  bucket: drawBucket,
  ball: drawBall,
  duck: drawDuck,
  block: drawBlocks,
  teddy: drawTeddy,
  bomb: drawBomb
};

const SPRITE_LEFT = 1.7;
const SPRITE_TOP = 4.0;
const SPRITE_WIDTH = 3.4;
const SPRITE_HEIGHT = 4.8;

const spriteCache = new Map();
let spriteScale = 1;

function setSpriteScale(scale) {
  if (scale !== spriteScale) {
    spriteScale = scale;
    spriteCache.clear();
  }
}

function clearSprites() {
  spriteCache.clear();
}

function getObjectDefinition(type) {
  return OBJECT_TYPES.find(function (definition) {
    return definition.type === type;
  });
}

function drawObjectIcon(ctx, type, radius) {
  OBJECT_DRAWERS[type](ctx, {
    radius: radius,
    layers: [{ color: getObjectDefinition(type).colors[0], offset: 0 }]
  });
}

function drawObject(ctx, object) {
  if (object.layers.length === 1) {
    drawSprite(ctx, object);
  } else {
    drawObjectShape(ctx, object, object.x, object.y);
  }
}

function drawSprite(ctx, object) {
  const layer = object.layers[0];
  const r = object.radius;
  const key = object.type + '|' + layer.color + '|' + r.toFixed(2);
  let sprite = spriteCache.get(key);

  if (!sprite) {
    sprite = createSprite(object.type, layer.color, r);
    spriteCache.set(key, sprite);
  }

  ctx.drawImage(sprite, object.x + layer.offset - r * SPRITE_LEFT, object.y - r * SPRITE_TOP, r * SPRITE_WIDTH, r * SPRITE_HEIGHT);
}

function createSprite(type, color, radius) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  canvas.width = Math.max(1, Math.ceil(radius * SPRITE_WIDTH * spriteScale));
  canvas.height = Math.max(1, Math.ceil(radius * SPRITE_HEIGHT * spriteScale));
  ctx.scale(canvas.width / (radius * SPRITE_WIDTH), canvas.height / (radius * SPRITE_HEIGHT));
  drawObjectShape(ctx, {
    type: type,
    radius: radius,
    layers: [{ color: color, offset: 0 }]
  }, radius * SPRITE_LEFT, radius * SPRITE_TOP);

  return canvas;
}

function drawObjectShape(ctx, object, x, y) {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = SHADOW_COLOR;
  ctx.beginPath();
  ctx.ellipse(0, 0, object.radius * 1.1, object.radius * 1.1 * CAMERA_TILT, 0, 0, Math.PI * 2);
  ctx.fill();

  OBJECT_DRAWERS[object.type](ctx, object);

  ctx.restore();
}

function getLayerScale(type, index) {
  if (type === 'gift') {
    return 1 - index * 0.15;
  }
  if (type === 'cake') {
    return 1 - index * 0.22;
  }
  return 1;
}

function getLayerLift(object, index) {
  const r = object.radius;
  const steps = { book: 0.42, cup: 0.38, donut: 0.3, block: 1.3 };
  if (object.type in steps) {
    return index * r * steps[object.type];
  }
  if (object.type === 'cake') {
    let cakeLift = 0;
    for (let layer = 0; layer < index; layer++) {
      cakeLift += r * 0.75 * getLayerScale('cake', layer);
    }
    return cakeLift;
  }
  if (object.type !== 'gift') {
    return 0;
  }

  let lift = 0;
  for (let layer = 0; layer < index; layer++) {
    const scale = getLayerScale('gift', layer);
    const top = r * 1.5 * scale * CAMERA_TILT;
    const nextTop = r * 1.5 * (scale - 0.15) * CAMERA_TILT;
    lift += r * 1.1 * scale + (top - nextTop) / 2;
  }
  return lift;
}

function floorDistance(first, second) {
  return Math.hypot(first.x - second.x, (first.y - second.y) / CAMERA_TILT);
}

function drawFlower(ctx, object) {
  const r = object.radius;
  const headY = -r * 2.6;
  const color = object.layers[0].color;

  ctx.strokeStyle = STEM_COLOR;
  ctx.lineWidth = r * 0.22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(r * 0.25, headY / 2, 0, headY);
  ctx.stroke();

  ctx.fillStyle = STEM_COLOR;
  ctx.beginPath();
  ctx.ellipse(r * 0.38, -r * 1.2, r * 0.42, r * 0.18, -0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = color;
  for (let petal = 0; petal < 5; petal++) {
    const angle = petal * Math.PI * 2 / 5 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(Math.cos(angle) * r * 0.55, headY + Math.sin(angle) * r * 0.55, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = FLOWER_CENTER_COLOR;
  ctx.beginPath();
  ctx.arc(0, headY, r * 0.32, 0, Math.PI * 2);
  ctx.fill();
}

function drawLipstick(ctx, object) {
  const r = object.radius;

  ctx.fillStyle = object.layers[0].color;
  ctx.beginPath();
  ctx.moveTo(-r * 0.36, -r * 1.45);
  ctx.lineTo(-r * 0.36, -r * 2.2);
  ctx.quadraticCurveTo(-r * 0.3, -r * 2.5, r * 0.36, -r * 2.65);
  ctx.lineTo(r * 0.36, -r * 1.45);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = LIPSTICK_CASE_COLOR;
  ctx.beginPath();
  ctx.roundRect(-r * 0.55, -r * 1.3, r * 1.1, r * 1.3, r * 0.15);
  ctx.fill();

  ctx.fillStyle = shade(LIPSTICK_CASE_COLOR, -0.15);
  ctx.beginPath();
  ctx.roundRect(-r * 0.6, -r * 1.5, r * 1.2, r * 0.24, r * 0.08);
  ctx.fill();
}

function drawVase(ctx, object) {
  const r = object.radius;
  const color = object.layers[0].color;
  const neckY = -r * 2.4;

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-r * 0.6, 0);
  ctx.bezierCurveTo(-r * 1.25, -r * 0.6, -r * 1.1, -r * 1.6, -r * 0.42, -r * 2.0);
  ctx.lineTo(-r * 0.42, neckY);
  ctx.lineTo(r * 0.42, neckY);
  ctx.lineTo(r * 0.42, -r * 2.0);
  ctx.bezierCurveTo(r * 1.1, -r * 1.6, r * 1.25, -r * 0.6, r * 0.6, 0);
  ctx.quadraticCurveTo(0, r * 0.3, -r * 0.6, 0);
  ctx.fill();

  ctx.fillStyle = shade(color, -0.2);
  ctx.beginPath();
  ctx.ellipse(0, neckY, r * 0.55, r * 0.55 * CAMERA_TILT, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = shade(color, -0.45);
  ctx.beginPath();
  ctx.ellipse(0, neckY, r * 0.36, r * 0.36 * CAMERA_TILT, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.5, -r * 1.15, r * 0.12, r * 0.4, 0.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawCups(ctx, object) {
  const r = object.radius;
  const height = r * 1.2;
  const topHalf = r * 0.8;
  const bottomHalf = r * 0.58;
  const step = r * 0.38;
  const lastIndex = object.layers.length - 1;

  object.layers.forEach(function (layer, index) {
    const bottom = -index * step;
    const rimY = bottom - height;

    ctx.strokeStyle = shade(layer.color, -0.12);
    ctx.lineWidth = r * 0.16;
    ctx.beginPath();
    ctx.arc(r * 0.72, bottom - height * 0.5, r * 0.3, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();

    ctx.fillStyle = layer.color;
    ctx.beginPath();
    ctx.moveTo(-bottomHalf, bottom);
    ctx.lineTo(-topHalf, rimY);
    ctx.lineTo(topHalf, rimY);
    ctx.lineTo(bottomHalf, bottom);
    ctx.quadraticCurveTo(0, bottom + r * 0.25, -bottomHalf, bottom);
    ctx.fill();

    ctx.fillStyle = shade(layer.color, 0.3);
    ctx.beginPath();
    ctx.ellipse(0, rimY, topHalf, topHalf * CAMERA_TILT, 0, 0, Math.PI * 2);
    ctx.fill();

    if (index === lastIndex) {
      ctx.fillStyle = shade(layer.color, -0.35);
      ctx.beginPath();
      ctx.ellipse(0, rimY, topHalf * 0.82, topHalf * 0.82 * CAMERA_TILT, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function drawBooks(ctx, object) {
  const r = object.radius;
  const width = r * 2;
  const height = r * 0.42;
  const depth = r * 1.3;

  object.layers.forEach(function (layer, index) {
    const bottom = depth * CAMERA_TILT / 2 - index * height;
    drawBox(ctx, layer.offset, bottom, width, height, depth, layer.color);

    ctx.fillStyle = PAGES_COLOR;
    ctx.fillRect(layer.offset - width / 2 + r * 0.18, bottom - height * 0.75, width - r * 0.24, height * 0.5);
  });
}

function drawGifts(ctx, object) {
  const r = object.radius;
  const lastIndex = object.layers.length - 1;
  let bottom = r * 1.5 * CAMERA_TILT / 2;

  object.layers.forEach(function (layer, index) {
    const scale = 1 - index * 0.15;
    const width = r * 1.7 * scale;
    const height = r * 1.1 * scale;
    const depth = r * 1.5 * scale;
    const top = depth * CAMERA_TILT;
    const band = width * 0.14;

    drawBox(ctx, layer.offset, bottom, width, height, depth, layer.color);

    ctx.fillStyle = RIBBON_COLOR;
    ctx.fillRect(layer.offset - band / 2, bottom - height - top, band, height + top);
    ctx.fillRect(layer.offset - width / 2, bottom - height - top / 2 - band * CAMERA_TILT / 2, width, band * CAMERA_TILT);

    if (index === lastIndex) {
      drawBow(ctx, layer.offset, bottom - height - top / 2, width * 0.2);
    }

    const nextTop = r * 1.5 * (scale - 0.15) * CAMERA_TILT;
    bottom -= height + (top - nextTop) / 2;
  });
}

function drawBox(ctx, centerX, bottom, width, height, depth, color) {
  const top = depth * CAMERA_TILT;
  const left = centerX - width / 2;
  const corner = Math.min(width, height) * 0.12;

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(left, bottom - height, width, height, corner);
  ctx.fill();

  ctx.fillStyle = shade(color, 0.35);
  ctx.beginPath();
  ctx.roundRect(left, bottom - height - top, width, top, corner);
  ctx.fill();
}

function drawBow(ctx, x, y, size) {
  ctx.fillStyle = RIBBON_COLOR;
  ctx.beginPath();
  ctx.ellipse(x - size * 0.6, y - size * 0.4, size * 0.6, size * 0.35, -0.5, 0, Math.PI * 2);
  ctx.ellipse(x + size * 0.6, y - size * 0.4, size * 0.6, size * 0.35, 0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = shade(RIBBON_COLOR, -0.12);
  ctx.beginPath();
  ctx.arc(x, y - size * 0.3, size * 0.25, 0, Math.PI * 2);
  ctx.fill();
}

function shade(hex, amount) {
  const value = parseInt(hex.slice(1), 16);
  const target = amount < 0 ? 0 : 255;
  const weight = Math.abs(amount);
  const channels = [16, 8, 0].map(function (shift) {
    const channel = (value >> shift) & 255;
    return Math.round(channel + (target - channel) * weight);
  });
  return 'rgb(' + channels.join(', ') + ')';
}