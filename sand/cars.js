const VEHICLE_SHADOW = 'rgba(41, 31, 63, 0.22)';
const VEHICLE_OUTLINE = 'rgba(41, 31, 63, 0.36)';
const VEHICLE_SIDE_SHADE = 'rgba(41, 31, 63, 0.23)';
const VEHICLE_REFLECTION = 'rgba(255, 255, 255, 0.36)';
const VEHICLE_GLASS = '#435675';
const VEHICLE_WHEEL = '#352F49';
const VEHICLE_WHEEL_HIGHLIGHT = '#766B87';
const VEHICLE_LIGHT = '#FFF4C2';
const VEHICLE_TAIL_LIGHT = '#B84559';
const VEHICLE_ARROW = '#FFFFFF';
const VEHICLE_ARROW_OUTLINE = 'rgba(59, 46, 90, 0.35)';
const CARGO_TRACK = '#493C62';
const CARGO_FILL = '#FFF5D5';
const CARGO_GLOW = '#FFE48A';

const DIRECTION_ANGLES = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
const DIRECTION_VECTORS = { right: [1, 0], down: [0, 1], left: [-1, 0], up: [0, -1] };
const CARGO_LAYOUTS = [
  { start: 0.27, length: 0.34, height: 0.32 },
  { start: 0.12, length: 0.48, height: 0.36 },
  { start: 0.10, length: 0.64, height: 0.34 }
];
const roofPaints = new Map();

function drawVehicle(ctx, vehicle) {
  const length = vehicle.length;
  const width = vehicle.width;
  const left = -length / 2;
  const top = -width / 2;

  ctx.save();
  ctx.translate(vehicle.x, vehicle.y);
  ctx.save();
  ctx.translate(1, 2.5);
  ctx.rotate(vehicle.angle);
  ctx.fillStyle = VEHICLE_SHADOW;
  traceVehicleBody(ctx, vehicle, left, top);
  ctx.fill();
  ctx.restore();

  ctx.rotate(vehicle.angle);
  drawWheels(ctx, vehicle, left, top);
  traceVehicleBody(ctx, vehicle, left, top);
  ctx.fillStyle = vehicle.color;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = VEHICLE_SIDE_SHADE;
  ctx.fillRect(left, top + width * 0.76, length, width * 0.24);
  ctx.fillStyle = VEHICLE_REFLECTION;
  ctx.fillRect(left, top, length, width * 0.13);
  ctx.restore();
  ctx.strokeStyle = VEHICLE_OUTLINE;
  ctx.lineWidth = 1;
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

  if (!roofPaints.has(vehicle.color)) {
    roofPaints.set(vehicle.color, mixColor(vehicle.color, 0.35));
  }
  const roof = roofPaints.get(vehicle.color);
  if (vehicle.size >= 3) {
    drawBus(ctx, vehicle, left, top, roof);
  } else if (vehicle.size === 2) {
    drawVan(ctx, vehicle, left, top, roof);
  } else {
    drawCar(ctx, vehicle, left, top, roof);
  }
  drawLights(ctx, vehicle, left, top);

  if (vehicle.fill !== undefined) {
    const cargo = vehicle.cargo || getCargoBounds(vehicle);
    drawCargo(ctx, vehicle, cargo.x, cargo.y, cargo.length, cargo.height);
  }

  if (vehicle.arrow) {
    const compactWithSymbol = vehicle.size === 1 && vehicle.roofSymbol;
    const arrowSize = Math.min(width * 0.55, length * 0.4);
    ctx.save();
    if (compactWithSymbol) {
      ctx.translate(-width * 0.2, 0);
    }
    drawArrow(ctx, compactWithSymbol ? arrowSize * 0.82 : arrowSize);
    ctx.restore();
  }

  if (vehicle.roofSymbol) {
    drawRoofSymbol(ctx, vehicle.roofSymbol, length / 2 - width * 0.25, width, vehicle.angle);
  }

  ctx.restore();
}

function traceVehicleBody(ctx, { size, length, width }, left, top) {
  const front = left + length;
  const bottom = top + width;
  ctx.beginPath();
  if (size === 1) {
    ctx.moveTo(left + length * 0.24, top + width * 0.04);
    ctx.quadraticCurveTo(left + length * 0.53, top - width * 0.04, front - length * 0.17, top + width * 0.12);
    ctx.quadraticCurveTo(front, top + width * 0.17, front, top + width * 0.4);
    ctx.lineTo(front, top + width * 0.6);
    ctx.quadraticCurveTo(front, bottom - width * 0.17, front - length * 0.17, bottom - width * 0.12);
    ctx.quadraticCurveTo(left + length * 0.53, bottom + width * 0.04, left + length * 0.24, bottom - width * 0.04);
    ctx.quadraticCurveTo(left, bottom - width * 0.1, left, top + width * 0.66);
    ctx.lineTo(left, top + width * 0.34);
    ctx.quadraticCurveTo(left, top + width * 0.1, left + length * 0.24, top + width * 0.04);
    ctx.closePath();
  } else if (size === 2) {
    const rearCorner = width * 0.09;
    const shoulder = left + length * 0.65;
    ctx.moveTo(left + rearCorner, top);
    ctx.lineTo(shoulder, top);
    ctx.quadraticCurveTo(shoulder + length * 0.06, top, shoulder + length * 0.12, top + width * 0.11);
    ctx.lineTo(front - width * 0.16, top + width * 0.14);
    ctx.quadraticCurveTo(front, top + width * 0.16, front, top + width * 0.31);
    ctx.lineTo(front, bottom - width * 0.31);
    ctx.quadraticCurveTo(front, bottom - width * 0.16, front - width * 0.16, bottom - width * 0.14);
    ctx.lineTo(shoulder + length * 0.12, bottom - width * 0.11);
    ctx.quadraticCurveTo(shoulder + length * 0.06, bottom, shoulder, bottom);
    ctx.lineTo(left + rearCorner, bottom);
    ctx.quadraticCurveTo(left, bottom, left, bottom - rearCorner);
    ctx.lineTo(left, top + rearCorner);
    ctx.quadraticCurveTo(left, top, left + rearCorner, top);
    ctx.closePath();
  } else {
    ctx.roundRect(left, top, length, width, [width * 0.12, width * 0.28, width * 0.28, width * 0.12]);
  }
}

function drawWheels(ctx, { size, length, width }, left, top) {
  const wheelLength = Math.min(length * (size === 1 ? 0.24 : 0.16), width * 0.36);
  const wheelWidth = width * 0.15;
  const axles = size === 3 ? [0.15, 0.31, 0.82] : [0.23, 0.76];
  ctx.fillStyle = VEHICLE_WHEEL;
  ctx.beginPath();
  axles.forEach(function (axle) {
    const x = left + length * axle - wheelLength / 2;
    ctx.roundRect(x, top - wheelWidth * 0.39, wheelLength, wheelWidth, wheelWidth * 0.3);
    ctx.roundRect(x, top + width - wheelWidth * 0.61, wheelLength, wheelWidth, wheelWidth * 0.3);
  });
  ctx.fill();

  ctx.fillStyle = VEHICLE_WHEEL_HIGHLIGHT;
  axles.forEach(function (axle) {
    const x = left + length * axle - wheelLength * 0.23;
    ctx.fillRect(x, top - wheelWidth * 0.33, wheelLength * 0.46, wheelWidth * 0.17);
    ctx.fillRect(x, top + width + wheelWidth * 0.16, wheelLength * 0.46, wheelWidth * 0.17);
  });
}

function drawLights(ctx, { size, length, width }, left, top) {
  const position = size === 3 ? 0.2 : 0.25;
  const front = left + length - width * 0.19;
  ctx.fillStyle = VEHICLE_LIGHT;
  ctx.beginPath();
  ctx.roundRect(front, top + width * position, width * 0.12, width * 0.11, width * 0.045);
  ctx.roundRect(front, top + width * (0.89 - position), width * 0.12, width * 0.11, width * 0.045);
  ctx.fill();

  ctx.fillStyle = VEHICLE_TAIL_LIGHT;
  ctx.beginPath();
  ctx.roundRect(left + width * 0.055, top + width * 0.23, width * 0.085, width * 0.13, width * 0.035);
  ctx.roundRect(left + width * 0.055, top + width * 0.64, width * 0.085, width * 0.13, width * 0.035);
  ctx.fill();
}

function drawCar(ctx, { length, width }, left, top, roof) {
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.roundRect(left + length * 0.18, top + width * 0.17, length * 0.55, width * 0.66, width * 0.19);
  ctx.fill();

  ctx.fillStyle = VEHICLE_GLASS;
  ctx.beginPath();
  ctx.roundRect(left + length * 0.18, top + width * 0.32, length * 0.11, width * 0.36, width * 0.06);
  ctx.roundRect(left + length * 0.61, top + width * 0.26, length * 0.14, width * 0.48, width * 0.065);
  ctx.fill();

  ctx.fillStyle = VEHICLE_REFLECTION;
  ctx.fillRect(left + length * 0.31, top + width * 0.23, length * 0.29, width * 0.075);
}

function drawVan(ctx, { length, width }, left, top, roof) {
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.roundRect(left + length * 0.065, top + width * 0.15, length * 0.59, width * 0.68, width * 0.1);
  ctx.fill();

  ctx.fillStyle = VEHICLE_GLASS;
  ctx.beginPath();
  ctx.roundRect(left + length * 0.71, top + width * 0.24, length * 0.105, width * 0.52, width * 0.075);
  ctx.fill();

  ctx.fillStyle = VEHICLE_REFLECTION;
  ctx.fillRect(left + length * 0.11, top + width * 0.21, length * 0.46, width * 0.085);
  ctx.fillStyle = VEHICLE_SIDE_SHADE;
  ctx.fillRect(left + length * 0.095, top + width * 0.30, 1, width * 0.43);
}

function drawBus(ctx, { length, width }, left, top, roof) {
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.roundRect(left + length * 0.055, top + width * 0.23, length * 0.72, width * 0.54, width * 0.1);
  ctx.fill();

  ctx.fillStyle = VEHICLE_GLASS;
  ctx.beginPath();
  for (let index = 0; index < 6; index++) {
    const x = left + length * (0.07 + index * 0.115);
    ctx.roundRect(x, top + width * 0.06, length * 0.083, width * 0.14, width * 0.035);
    ctx.roundRect(x, top + width * 0.79, length * 0.083, width * 0.14, width * 0.035);
  }
  ctx.roundRect(left + length * 0.79, top + width * 0.19, length * 0.09, width * 0.62, width * 0.09);
  ctx.fill();

  ctx.fillStyle = VEHICLE_REFLECTION;
  ctx.fillRect(left + length * 0.105, top + width * 0.28, length * 0.57, width * 0.075);
}

function getCargoBounds(vehicle) {
  const layout = CARGO_LAYOUTS[vehicle.size - 1];
  const height = vehicle.width * layout.height;
  return {
    x: vehicle.length * (layout.start - 0.5),
    y: -height / 2,
    length: vehicle.length * layout.length,
    height: height
  };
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

function drawRoofSymbol(ctx, symbol, x, width, angle) {
  const radius = width * 0.2;
  ctx.fillStyle = CARGO_TRACK;
  ctx.beginPath();
  ctx.arc(x, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  if (symbol === 'question') {
    ctx.save();
    ctx.translate(x, 0);
    ctx.rotate(-angle);
    ctx.fillStyle = VEHICLE_ARROW;
    ctx.font = '900 ' + radius * 1.6 + 'px ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', 0, radius * 0.1);
    ctx.restore();
    return;
  }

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
