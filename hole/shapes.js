const CUPCAKE_WRAPPER_COLOR = '#A0C4FF';
const DOUGH_COLOR = '#E8B98A';
const SPRINKLE_COLOR = '#FFFDF7';
const GLASS_COLOR = '#E3F2F8';
const CHERRY_COLOR = '#FF8FA3';
const MUSHROOM_STEM_COLOR = '#FFF8EC';
const LEAF_COLOR = '#8FCFA8';
const BALL_STRIPE_COLOR = '#FFFDF7';
const BALL_ACCENT_COLOR = '#A0C4FF';
const BEAK_COLOR = '#FF9F7A';
const EYE_COLOR = '#3B2E5A';
const SPRINKLES = [[-0.45, -0.1], [-0.15, 0.3], [0.2, -0.35], [0.5, 0.05], [0.05, 0.45], [-0.5, 0.35]];
const MUSHROOM_DOTS = [[-0.45, -1.35, 0.15], [0.15, -1.62, 0.18], [0.55, -1.25, 0.12]];
const PLANT_LEAF_ANGLES = [-0.9, -0.45, 0, 0.45, 0.9];
const BOMB_COLOR = '#5B4A7E';
const FUSE_COLOR = '#C9B8A0';
const SPARK_COLOR = '#FF8FA3';
const SPARK_CENTER_COLOR = '#FFE5A0';

function drawBomb(ctx, object) {
  const r = object.radius;
  const centerY = -r * 0.85;

  ctx.fillStyle = BOMB_COLOR;
  ctx.beginPath();
  ctx.arc(0, centerY, r * 0.85, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = shade(BOMB_COLOR, -0.25);
  ctx.beginPath();
  ctx.roundRect(-r * 0.28, centerY - r * 1.02, r * 0.56, r * 0.3, r * 0.08);
  ctx.fill();

  ctx.strokeStyle = FUSE_COLOR;
  ctx.lineWidth = r * 0.12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, centerY - r * 1.0);
  ctx.quadraticCurveTo(r * 0.35, centerY - r * 1.5, r * 0.6, centerY - r * 1.35);
  ctx.stroke();

  ctx.fillStyle = SPARK_COLOR;
  ctx.beginPath();
  ctx.arc(r * 0.65, centerY - r * 1.38, r * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = SPARK_CENTER_COLOR;
  ctx.beginPath();
  ctx.arc(r * 0.65, centerY - r * 1.38, r * 0.11, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.beginPath();
  ctx.arc(-r * 0.32, centerY - r * 0.3, r * 0.18, 0, Math.PI * 2);
  ctx.fill();
}

function drawCupcake(ctx, object) {
  const r = object.radius;
  const color = object.layers[0].color;

  ctx.fillStyle = CUPCAKE_WRAPPER_COLOR;
  ctx.beginPath();
  ctx.moveTo(-r * 0.55, 0);
  ctx.lineTo(-r * 0.75, -r * 0.9);
  ctx.lineTo(r * 0.75, -r * 0.9);
  ctx.lineTo(r * 0.55, 0);
  ctx.quadraticCurveTo(0, r * 0.2, -r * 0.55, 0);
  ctx.fill();

  ctx.strokeStyle = shade(CUPCAKE_WRAPPER_COLOR, -0.12);
  ctx.lineWidth = r * 0.08;
  for (let stripe = -2; stripe <= 2; stripe++) {
    ctx.beginPath();
    ctx.moveTo(stripe * r * 0.22, -r * 0.05);
    ctx.lineTo(stripe * r * 0.3, -r * 0.85);
    ctx.stroke();
  }

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -r * 1.05, r * 0.85, r * 0.42, 0, 0, Math.PI * 2);
  ctx.ellipse(0, -r * 1.4, r * 0.6, r * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -r * 1.7, r * 0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = CHERRY_COLOR;
  ctx.beginPath();
  ctx.arc(0, -r * 2.0, r * 0.18, 0, Math.PI * 2);
  ctx.fill();
}

function drawDonuts(ctx, object) {
  const r = object.radius;

  object.layers.forEach(function (layer, index) {
    const y = -index * r * 0.3;
    ctx.save();
    ctx.translate(layer.offset, y);

    ctx.fillStyle = DOUGH_COLOR;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.12, r, r * CAMERA_TILT, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = layer.color;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.3, r * 0.88, r * 0.88 * CAMERA_TILT, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = SPRINKLE_COLOR;
    SPRINKLES.forEach(function (sprinkle) {
      ctx.beginPath();
      ctx.roundRect(sprinkle[0] * r, -r * 0.3 + sprinkle[1] * r * CAMERA_TILT, r * 0.16, r * 0.06, r * 0.03);
      ctx.fill();
    });

    ctx.fillStyle = shade(DOUGH_COLOR, -0.25);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.3, r * 0.28, r * 0.28 * CAMERA_TILT, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  });
}

function drawJar(ctx, object) {
  const r = object.radius;
  const color = object.layers[0].color;

  ctx.fillStyle = GLASS_COLOR;
  ctx.beginPath();
  ctx.roundRect(-r * 0.7, -r * 1.7, r * 1.4, r * 1.7, r * 0.35);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(-r * 0.6, -r * 1.1, r * 1.2, r * 1.0, r * 0.3);
  ctx.fill();

  ctx.fillStyle = shade(color, -0.15);
  ctx.beginPath();
  ctx.roundRect(-r * 0.6, -r * 2.05, r * 1.2, r * 0.4, r * 0.12);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.beginPath();
  ctx.roundRect(-r * 0.5, -r * 1.55, r * 0.16, r * 1.1, r * 0.08);
  ctx.fill();
}

function drawCake(ctx, object) {
  const r = object.radius;
  const lastIndex = object.layers.length - 1;
  let bottom = 0;

  object.layers.forEach(function (layer, index) {
    const scale = getLayerScale('cake', index);
    const halfWidth = r * scale;
    const height = r * 0.75 * scale;

    drawCylinder(ctx, layer.offset, bottom, halfWidth, height, layer.color);

    if (index === lastIndex) {
      ctx.fillStyle = CHERRY_COLOR;
      ctx.beginPath();
      ctx.arc(layer.offset, bottom - height - r * 0.12, r * 0.15, 0, Math.PI * 2);
      ctx.fill();
    }

    bottom -= height;
  });
}

function drawMushroom(ctx, object) {
  const r = object.radius;
  const color = object.layers[0].color;

  ctx.fillStyle = MUSHROOM_STEM_COLOR;
  ctx.beginPath();
  ctx.roundRect(-r * 0.3, -r * 1.1, r * 0.6, r * 1.1, r * 0.2);
  ctx.fill();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -r * 1.05, r, r * 0.85, 0, Math.PI, Math.PI * 2);
  ctx.ellipse(0, -r * 1.05, r, r * 0.25, 0, 0, Math.PI);
  ctx.fill();

  ctx.fillStyle = MUSHROOM_STEM_COLOR;
  MUSHROOM_DOTS.forEach(function (dot) {
    ctx.beginPath();
    ctx.arc(dot[0] * r, dot[1] * r, dot[2] * r, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawPlant(ctx, object) {
  const r = object.radius;
  const color = object.layers[0].color;

  PLANT_LEAF_ANGLES.forEach(function (angle, index) {
    ctx.save();
    ctx.translate(0, -r * 1.0);
    ctx.rotate(angle);
    ctx.fillStyle = index % 2 === 0 ? LEAF_COLOR : shade(LEAF_COLOR, -0.12);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.7, r * 0.25, r * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-r * 0.5, 0);
  ctx.lineTo(-r * 0.7, -r * 1.05);
  ctx.lineTo(r * 0.7, -r * 1.05);
  ctx.lineTo(r * 0.5, 0);
  ctx.quadraticCurveTo(0, r * 0.18, -r * 0.5, 0);
  ctx.fill();

  ctx.fillStyle = shade(color, -0.1);
  ctx.beginPath();
  ctx.roundRect(-r * 0.8, -r * 1.22, r * 1.6, r * 0.28, r * 0.1);
  ctx.fill();
}

function drawShell(ctx, object) {
  const r = object.radius;
  const color = object.layers[0].color;

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-r * 0.25, 0);
  ctx.lineTo(-r * 0.85, -r * 0.75);
  ctx.arc(0, -r * 0.75, r * 0.85, Math.PI, Math.PI * 2);
  ctx.lineTo(r * 0.25, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = shade(color, -0.15);
  ctx.lineWidth = r * 0.08;
  ctx.lineCap = 'round';
  for (let ridge = 1; ridge <= 5; ridge++) {
    const angle = Math.PI + ridge * Math.PI / 6;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.08);
    ctx.lineTo(Math.cos(angle) * r * 0.78, -r * 0.75 + Math.sin(angle) * r * 0.78);
    ctx.stroke();
  }

  ctx.fillStyle = shade(color, -0.1);
  ctx.beginPath();
  ctx.roundRect(-r * 0.35, -r * 0.16, r * 0.7, r * 0.22, r * 0.08);
  ctx.fill();
}

function drawStarfish(ctx, object) {
  const r = object.radius;
  const color = object.layers[0].color;

  ctx.lineJoin = 'round';
  ctx.lineWidth = r * 0.25;

  ctx.fillStyle = shade(color, -0.2);
  ctx.strokeStyle = ctx.fillStyle;
  traceStar(ctx, -r * 0.05, r, r * 0.45);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  traceStar(ctx, -r * 0.2, r, r * 0.45);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = shade(color, 0.4);
  for (let arm = 0; arm < 5; arm++) {
    const angle = -Math.PI / 2 + arm * Math.PI * 2 / 5;
    ctx.beginPath();
    ctx.arc(Math.cos(angle) * r * 0.5, -r * 0.2 + Math.sin(angle) * r * 0.5 * CAMERA_TILT, r * 0.07, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBucket(ctx, object) {
  const r = object.radius;
  const color = object.layers[0].color;
  const rimY = -r * 1.3;

  ctx.strokeStyle = shade(color, -0.25);
  ctx.lineWidth = r * 0.1;
  ctx.beginPath();
  ctx.arc(0, rimY, r * 0.75, Math.PI, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-r * 0.6, 0);
  ctx.lineTo(-r * 0.85, rimY);
  ctx.lineTo(r * 0.85, rimY);
  ctx.lineTo(r * 0.6, 0);
  ctx.quadraticCurveTo(0, r * 0.22, -r * 0.6, 0);
  ctx.fill();

  ctx.fillStyle = shade(color, 0.3);
  ctx.beginPath();
  ctx.ellipse(0, rimY, r * 0.85, r * 0.85 * CAMERA_TILT, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = shade(color, -0.3);
  ctx.beginPath();
  ctx.ellipse(0, rimY, r * 0.72, r * 0.72 * CAMERA_TILT, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBall(ctx, object) {
  const r = object.radius;
  const color = object.layers[0].color;
  const centerY = -r;

  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, centerY, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.clip();

  ctx.fillStyle = BALL_STRIPE_COLOR;
  ctx.beginPath();
  ctx.ellipse(0, centerY, r * 0.42, r, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = BALL_ACCENT_COLOR;
  ctx.beginPath();
  ctx.ellipse(0, centerY, r * 0.16, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.beginPath();
  ctx.arc(-r * 0.4, centerY - r * 0.4, r * 0.16, 0, Math.PI * 2);
  ctx.fill();
}

function drawDuck(ctx, object) {
  const r = object.radius;
  const color = object.layers[0].color;

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.6, r * 0.95, r * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(r * 0.35, -r * 1.35, r * 0.48, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = shade(color, -0.08);
  ctx.beginPath();
  ctx.ellipse(-r * 0.15, -r * 0.7, r * 0.45, r * 0.28, -0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = BEAK_COLOR;
  ctx.beginPath();
  ctx.ellipse(r * 0.85, -r * 1.3, r * 0.28, r * 0.14, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = EYE_COLOR;
  ctx.beginPath();
  ctx.arc(r * 0.48, -r * 1.48, r * 0.08, 0, Math.PI * 2);
  ctx.fill();
}

function drawBlocks(ctx, object) {
  const r = object.radius;
  const width = r * 1.5;
  const height = r * 1.3;
  const depth = r * 1.5;

  object.layers.forEach(function (layer, index) {
    const bottom = depth * CAMERA_TILT / 2 - index * height;
    drawBox(ctx, layer.offset, bottom, width, height, depth, layer.color);

    ctx.fillStyle = shade(layer.color, 0.45);
    ctx.beginPath();
    ctx.roundRect(layer.offset - width * 0.28, bottom - height * 0.78, width * 0.56, height * 0.56, r * 0.12);
    ctx.fill();
  });
}

function drawTeddy(ctx, object) {
  const r = object.radius;
  const color = object.layers[0].color;
  const light = shade(color, 0.35);

  ctx.fillStyle = color;
  [-1, 1].forEach(function (side) {
    ctx.beginPath();
    ctx.arc(side * r * 0.45, -r * 0.25, r * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(side * r * 0.75, -r * 1.0, r * 0.22, r * 0.4, side * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(side * r * 0.45, -r * 2.45, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.beginPath();
  ctx.ellipse(0, -r * 0.9, r * 0.75, r * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -r * 1.95, r * 0.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.85, r * 0.45, r * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -r * 1.8, r * 0.28, r * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  [-1, 1].forEach(function (side) {
    ctx.beginPath();
    ctx.arc(side * r * 0.45, -r * 2.45, r * 0.11, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = EYE_COLOR;
  ctx.beginPath();
  ctx.arc(0, -r * 1.88, r * 0.08, 0, Math.PI * 2);
  ctx.fill();
  [-1, 1].forEach(function (side) {
    ctx.beginPath();
    ctx.arc(side * r * 0.22, -r * 2.05, r * 0.06, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawCylinder(ctx, centerX, bottom, halfWidth, height, color) {
  const radiusY = halfWidth * CAMERA_TILT;

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(centerX, bottom, halfWidth, radiusY, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(centerX - halfWidth, bottom - height, halfWidth * 2, height);

  ctx.fillStyle = shade(color, 0.35);
  ctx.beginPath();
  ctx.ellipse(centerX, bottom - height, halfWidth, radiusY, 0, 0, Math.PI * 2);
  ctx.fill();
}

function traceStar(ctx, centerY, outer, inner) {
  ctx.beginPath();
  for (let point = 0; point < 10; point++) {
    const angle = -Math.PI / 2 + point * Math.PI / 5;
    const radius = point % 2 === 0 ? outer : inner;
    const x = Math.cos(angle) * radius;
    const y = centerY + Math.sin(angle) * radius * CAMERA_TILT;
    if (point === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.closePath();
}