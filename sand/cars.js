const VEHICLE_SHADOW = 'rgba(59, 46, 90, 0.18)';
const VEHICLE_OUTLINE = 'rgba(59, 46, 90, 0.22)';
const VEHICLE_GLASS = 'rgba(52, 60, 96, 0.55)';
const VEHICLE_WHEEL = '#4A3F5C';
const VEHICLE_LIGHT = '#FFF4C2';
const VEHICLE_ARROW = '#FFFFFF';
const VEHICLE_ARROW_OUTLINE = 'rgba(59, 46, 90, 0.35)';
const CARGO_TRACK = '#493C62';
const CARGO_FILL = '#FFF5D5';
const CARGO_GLOW = '#FFE48A';

const DIRECTION_ANGLES = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
const DIRECTION_VECTORS = { right: [1, 0], down: [0, 1], left: [-1, 0], up: [0, -1] };

function drawVehicle(ctx, vehicle) {
  const length = vehicle.length;
  const width = vehicle.width;
  const radius = width * (vehicle.size >= 3 ? 0.24 : 0.34);
  const left = -length / 2;
  const top = -width / 2;

  ctx.save();
  ctx.translate(vehicle.x, vehicle.y);
  ctx.rotate(vehicle.angle);

  ctx.fillStyle = VEHICLE_SHADOW;
  ctx.beginPath();
  ctx.roundRect(left + 1, top + 3, length, width, radius);
  ctx.fill();

  drawWheels(ctx, vehicle, left, top);

  ctx.fillStyle = vehicle.color;
  ctx.strokeStyle = VEHICLE_OUTLINE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(left, top, length, width, radius);
  ctx.fill();
  ctx.stroke();

  if (vehicle.flash > 0) {
    ctx.save();
    ctx.globalAlpha = vehicle.flash;
    ctx.strokeStyle = '#843C26';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.strokeStyle = '#FFE36E';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  drawLights(ctx, vehicle, left, top);
  if (vehicle.size >= 3) {
    drawBus(ctx, vehicle, left, top);
  } else if (vehicle.size === 2) {
    drawVan(ctx, vehicle, left, top);
  } else {
    drawCar(ctx, vehicle, left, top);
  }

  if (vehicle.arrow) {
    const compactWithSymbol = vehicle.size === 1 && vehicle.roofSymbol;
    const arrowSize = Math.min(width * 0.55, length * 0.4);
    ctx.save();
    if (compactWithSymbol) {
      ctx.translate(-width * 0.17, 0);
    }
    drawArrow(ctx, compactWithSymbol ? arrowSize * 0.85 : arrowSize);
    ctx.restore();
  }

  if (vehicle.roofSymbol) {
    drawRoofSymbol(ctx, vehicle.roofSymbol, length / 2 - width * 0.24, width);
  }

  ctx.restore();
}

function drawWheels(ctx, vehicle, left, top) {
  const length = vehicle.length;
  const width = vehicle.width;
  const wheelLength = Math.min(length * 0.2, width * 0.36);
  const wheelWidth = width * 0.14;
  const inset = length * 0.12;
  const positions = [left + inset, left + length - inset - wheelLength];

  ctx.fillStyle = VEHICLE_WHEEL;
  positions.forEach(function (x) {
    ctx.beginPath();
    ctx.roundRect(x, top - wheelWidth * 0.45, wheelLength, wheelWidth, wheelWidth * 0.4);
    ctx.roundRect(x, top + width - wheelWidth * 0.55, wheelLength, wheelWidth, wheelWidth * 0.4);
    ctx.fill();
  });
}

function drawLights(ctx, vehicle, left, top) {
  const width = vehicle.width;
  const front = left + vehicle.length;
  const size = width * 0.13;

  ctx.fillStyle = VEHICLE_LIGHT;
  ctx.beginPath();
  ctx.arc(front - size * 1.1, top + width * 0.22, size * 0.6, 0, Math.PI * 2);
  ctx.arc(front - size * 1.1, top + width * 0.78, size * 0.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawCar(ctx, vehicle, left, top) {
  const length = vehicle.length;
  const width = vehicle.width;
  const roofLeft = left + length * 0.24;
  const roofLength = length * 0.5;

  ctx.fillStyle = mixColor(vehicle.color, 0.32);
  ctx.beginPath();
  ctx.roundRect(roofLeft, top + width * 0.17, roofLength, width * 0.66, width * 0.18);
  ctx.fill();

  ctx.fillStyle = VEHICLE_GLASS;
  ctx.beginPath();
  ctx.roundRect(roofLeft + roofLength * 0.72, top + width * 0.2, roofLength * 0.22, width * 0.6, width * 0.08);
  if (vehicle.fill === undefined) {
    ctx.roundRect(roofLeft + roofLength * 0.04, top + width * 0.24, roofLength * 0.14, width * 0.52, width * 0.06);
  }
  ctx.fill();

  if (vehicle.fill !== undefined) {
    drawCargo(ctx, vehicle, roofLeft + roofLength * 0.04, top + width * 0.34, roofLength * 0.64, width * 0.32);
  }
}

function drawVan(ctx, vehicle, left, top) {
  const length = vehicle.length;
  const width = vehicle.width;
  const boxLeft = left + length * 0.06;
  const boxLength = length * 0.64;
  const cabLeft = boxLeft + boxLength + length * 0.03;

  ctx.fillStyle = mixColor(vehicle.color, 0.3);
  ctx.beginPath();
  ctx.roundRect(boxLeft, top + width * 0.12, boxLength, width * 0.76, width * 0.14);
  ctx.fill();

  ctx.fillStyle = VEHICLE_GLASS;
  ctx.beginPath();
  ctx.roundRect(cabLeft, top + width * 0.18, length * 0.1, width * 0.64, width * 0.08);
  ctx.fill();

  if (vehicle.fill !== undefined) {
    drawCargo(ctx, vehicle, boxLeft + boxLength * 0.08, top + width * 0.32, boxLength * 0.84, width * 0.36);
  } else {
    ctx.strokeStyle = mixColor(vehicle.color, -0.12);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let index = 1; index < 4; index++) {
      const x = boxLeft + boxLength * index / 4;
      ctx.moveTo(x, top + width * 0.2);
      ctx.lineTo(x, top + width * 0.8);
    }
    ctx.stroke();
  }
}

function drawBus(ctx, vehicle, left, top) {
  const length = vehicle.length;
  const width = vehicle.width;
  const roofLeft = left + length * 0.05;
  const roofLength = length * 0.8;
  const windows = 5;
  const step = roofLength / windows;

  ctx.fillStyle = mixColor(vehicle.color, 0.3);
  ctx.beginPath();
  ctx.roundRect(roofLeft, top + width * 0.2, roofLength, width * 0.6, width * 0.12);
  ctx.fill();

  ctx.fillStyle = VEHICLE_GLASS;
  ctx.beginPath();
  for (let index = 0; index < windows; index++) {
    const x = roofLeft + index * step + step * 0.18;
    ctx.roundRect(x, top + width * 0.05, step * 0.64, width * 0.11, width * 0.04);
    ctx.roundRect(x, top + width * 0.84, step * 0.64, width * 0.11, width * 0.04);
  }
  ctx.roundRect(roofLeft + roofLength + length * 0.03, top + width * 0.16, length * 0.06, width * 0.68, width * 0.06);
  ctx.fill();

  if (vehicle.fill !== undefined) {
    drawCargo(ctx, vehicle, roofLeft + roofLength * 0.06, top + width * 0.34, roofLength * 0.88, width * 0.32);
  }
}

function drawCargo(ctx, vehicle, x, y, length, height) {
  const radius = height / 2;
  ctx.beginPath();
  ctx.roundRect(x, y, length, height, radius);

  if (vehicle.cargoGlow > 0) {
    ctx.save();
    ctx.strokeStyle = CARGO_GLOW;
    ctx.globalAlpha = vehicle.cargoGlow * 0.35;
    ctx.lineWidth = height * 1.25;
    ctx.stroke();
    ctx.globalAlpha = vehicle.cargoGlow;
    ctx.lineWidth = height * 0.65;
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = CARGO_TRACK;
  ctx.fill();

  if (vehicle.fill > 0) {
    const inset = height * 0.16;
    const fillHeight = height - inset * 2;
    const fillLength = (length - inset * 2) * Math.min(1, vehicle.fill);
    ctx.fillStyle = CARGO_FILL;
    ctx.beginPath();
    ctx.roundRect(x + inset, y + inset, fillLength, fillHeight, Math.min(fillLength, fillHeight) / 2);
    ctx.fill();
  }
}

function drawArrow(ctx, size) {
  ctx.beginPath();
  ctx.moveTo(size * 0.5, 0);
  ctx.lineTo(0, -size * 0.42);
  ctx.lineTo(0, -size * 0.16);
  ctx.lineTo(-size * 0.45, -size * 0.16);
  ctx.lineTo(-size * 0.45, size * 0.16);
  ctx.lineTo(0, size * 0.16);
  ctx.lineTo(0, size * 0.42);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.lineWidth = 2;
  ctx.strokeStyle = VEHICLE_ARROW_OUTLINE;
  ctx.stroke();
  ctx.fillStyle = VEHICLE_ARROW;
  ctx.fill();
}

function drawRoofSymbol(ctx, symbol, x, width) {
  const radius = width * 0.2;
  ctx.fillStyle = CARGO_TRACK;
  ctx.beginPath();
  ctx.arc(x, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  const mark = radius * 0.67;
  ctx.fillStyle = VEHICLE_ARROW;
  ctx.beginPath();
  if (symbol === 'circle') {
    ctx.arc(x, 0, mark * 0.82, 0, Math.PI * 2);
  } else {
    ctx.moveTo(x, -mark);
    ctx.lineTo(x + mark, 0);
    ctx.lineTo(x, mark);
    ctx.lineTo(x - mark, 0);
    ctx.closePath();
  }
  ctx.fill();
}

function mixColor(hex, amount) {
  const rgb = hexToRgb(hex);
  const target = amount < 0 ? 0 : 255;
  const weight = Math.abs(amount);
  return 'rgb(' + rgb.map(function (channel) {
    return Math.round(channel + (target - channel) * weight);
  }).join(', ') + ')';
}
