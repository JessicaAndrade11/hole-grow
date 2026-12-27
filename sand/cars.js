const VEHICLE_SHADOW = 'rgba(59, 46, 90, 0.16)';
const VEHICLE_OUTLINE = 'rgba(59, 46, 90, 0.18)';
const VEHICLE_GLASS = 'rgba(59, 46, 90, 0.28)';
const VEHICLE_ARROW = '#FFFFFF';
const VEHICLE_ARROW_OUTLINE = 'rgba(59, 46, 90, 0.35)';
const CARGO_EMPTY = 'rgba(59, 46, 90, 0.12)';

const DIRECTION_ANGLES = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
const DIRECTION_VECTORS = { right: [1, 0], down: [0, 1], left: [-1, 0], up: [0, -1] };

function drawVehicle(ctx, vehicle) {
  const length = vehicle.length;
  const width = vehicle.width;
  const radius = width * 0.3;
  const left = -length / 2;
  const top = -width / 2;

  ctx.save();
  ctx.translate(vehicle.x, vehicle.y);
  ctx.rotate(vehicle.angle);

  ctx.fillStyle = VEHICLE_SHADOW;
  ctx.beginPath();
  ctx.roundRect(left + 1, top + 3, length, width, radius);
  ctx.fill();

  ctx.fillStyle = vehicle.color;
  ctx.strokeStyle = VEHICLE_OUTLINE;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(left, top, length, width, radius);
  ctx.fill();
  ctx.stroke();

  if (vehicle.fill !== undefined) {
    drawCargo(ctx, vehicle, left, top);
  }
  drawCabin(ctx, vehicle, left, top);

  if (vehicle.arrow) {
    drawArrow(ctx, Math.min(width * 0.55, length * 0.4));
  }

  ctx.restore();
}

function drawCargo(ctx, vehicle, left, top) {
  const width = vehicle.width;
  const cargoLeft = left + width * 0.18;
  const cargoWidth = vehicle.length * 0.58;
  const cargoTop = top + width * 0.2;
  const cargoHeight = width * 0.6;

  ctx.fillStyle = CARGO_EMPTY;
  ctx.beginPath();
  ctx.roundRect(cargoLeft, cargoTop, cargoWidth, cargoHeight, width * 0.12);
  ctx.fill();

  if (vehicle.fill > 0) {
    ctx.fillStyle = mixColor(vehicle.color, -0.22);
    ctx.beginPath();
    ctx.roundRect(cargoLeft, cargoTop, cargoWidth * Math.min(1, vehicle.fill), cargoHeight, width * 0.12);
    ctx.fill();
  }
}

function drawCabin(ctx, vehicle, left, top) {
  const length = vehicle.length;
  const width = vehicle.width;
  const front = left + length;

  ctx.fillStyle = mixColor(vehicle.color, 0.35);
  ctx.beginPath();
  ctx.roundRect(front - length * 0.34, top + width * 0.14, length * 0.24, width * 0.72, width * 0.14);
  ctx.fill();

  ctx.fillStyle = VEHICLE_GLASS;
  ctx.beginPath();
  ctx.roundRect(front - length * 0.12, top + width * 0.16, length * 0.06, width * 0.68, width * 0.05);
  ctx.fill();

  if (vehicle.size >= 3 && vehicle.fill === undefined) {
    const count = 4;
    const step = length * 0.5 / count;
    for (let index = 0; index < count; index++) {
      const x = left + length * 0.1 + index * step;
      ctx.fillRect(x, top + width * 0.06, step * 0.6, width * 0.1);
      ctx.fillRect(x, top + width * 0.84, step * 0.6, width * 0.1);
    }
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

function mixColor(hex, amount) {
  const rgb = hexToRgb(hex);
  const target = amount < 0 ? 0 : 255;
  const weight = Math.abs(amount);
  return 'rgb(' + rgb.map(function (channel) {
    return Math.round(channel + (target - channel) * weight);
  }).join(', ') + ')';
}