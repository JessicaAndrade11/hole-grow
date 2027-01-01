// Each floor color has its own scenery. A tile is painted once per level and repeated on the screen.
const FLOOR_STYLES = new Map([
  [FLOOR_CREAM, { columns: 2, height: 0.56, paint: paintWoodFloor }],
  [FLOOR_PINK, { columns: 3, height: 0.55, paint: paintTileFloor }],
  [FLOOR_MINT, { columns: 2, height: 0.8, paint: paintGrassFloor }],
  [FLOOR_SAND, { columns: 2, height: 0.7, paint: paintBeachFloor }],
  [FLOOR_LAVENDER, { columns: 3, height: 0.55, paint: paintPlayFloor }]
]);

function createFloorTile(floor, screenWidth, scale) {
  const style = FLOOR_STYLES.get(floor);
  const width = screenWidth / style.columns;
  const height = width * style.height;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.scale(canvas.width / width, canvas.height / height);
  ctx.fillStyle = floor[0];
  ctx.fillRect(0, 0, width, height);
  style.paint(ctx, width, height, floor, createRandom(7));
  return { canvas: canvas, width: width, height: height };
}

function paintWoodFloor(ctx, width, height, floor) {
  const rows = 4;
  const plank = height / rows;
  const joints = [0.3, 0.8, 0.12, 0.58];
  for (let row = 0; row < rows; row++) {
    const top = row * plank;
    const joint = joints[row] * width;
    ctx.fillStyle = shade(floor[1], row % 2 === 0 ? 0.35 : 0.05);
    ctx.fillRect(0, top, width, plank);
    ctx.fillStyle = shade(floor[1], -0.1);
    ctx.fillRect(0, top + plank - 1.4, width, 1.4);
    ctx.fillRect(joint, top, 1.4, plank);

    ctx.strokeStyle = shade(floor[1], -0.05);
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    [[0.16, 0.34], [0.46, 0.66]].forEach(function (grain) {
      const start = (joint + width * grain[0]) % width;
      const length = width * 0.16;
      if (start + length < width) {
        ctx.beginPath();
        ctx.moveTo(start, top + plank * grain[1]);
        ctx.quadraticCurveTo(start + length / 2, top + plank * (grain[1] - 0.1), start + length, top + plank * grain[1]);
        ctx.stroke();
      }
    });
  }
}

function paintTileFloor(ctx, width, height, floor) {
  const cellWidth = width / 2;
  const cellHeight = height / 2;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  for (let index = 0; index < 4; index++) {
    const column = index % 2;
    const row = Math.floor(index / 2);
    ctx.fillStyle = floor[(column + row) % 2];
    ctx.beginPath();
    ctx.roundRect(column * cellWidth + 1, row * cellHeight + 1, cellWidth - 2, cellHeight - 2, 5);
    ctx.fill();
  }
  ctx.fillStyle = shade(floor[1], -0.07);
  [[1, 1], [0, 0], [2, 0], [0, 2], [2, 2]].forEach(function (corner) {
    const x = corner[0] * cellWidth;
    const y = corner[1] * cellHeight;
    ctx.beginPath();
    ctx.moveTo(x, y - 6);
    ctx.lineTo(x + 10, y);
    ctx.lineTo(x, y + 6);
    ctx.lineTo(x - 10, y);
    ctx.closePath();
    ctx.fill();
  });
}

function paintGrassFloor(ctx, width, height, floor, random) {
  ctx.fillStyle = floor[1];
  ctx.fillRect(0, 0, width / 2, height / 2);
  ctx.fillRect(width / 2, height / 2, width / 2, height / 2);

  ctx.lineCap = 'round';
  ctx.lineWidth = 2;
  for (let index = 0; index < 14; index++) {
    const x = 10 + random() * (width - 20);
    const y = 12 + random() * (height - 18);
    ctx.strokeStyle = shade(floor[1], index % 2 === 0 ? -0.1 : -0.16);
    ctx.beginPath();
    [-4, 0, 4].forEach(function (lean) {
      ctx.moveTo(x + lean * 0.4, y);
      ctx.lineTo(x + lean, y - 7 + Math.abs(lean) * 0.5);
    });
    ctx.stroke();
  }
  for (let index = 0; index < 5; index++) {
    const x = 12 + random() * (width - 24);
    const y = 12 + random() * (height - 24);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    [[-2.6, 0], [2.6, 0], [0, -2], [0, 2]].forEach(function (petal) {
      ctx.moveTo(x + petal[0] + 2, y + petal[1]);
      ctx.arc(x + petal[0], y + petal[1], 2, 0, Math.PI * 2);
    });
    ctx.fill();
    ctx.fillStyle = '#FFE08A';
    ctx.beginPath();
    ctx.arc(x, y, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintBeachFloor(ctx, width, height, floor, random) {
  ctx.lineCap = 'round';
  [0.17, 0.5, 0.83].forEach(function (row, index) {
    [[0, shade(floor[1], -0.02), 9], [4, shade(floor[1], -0.08), 2]].forEach(function (line) {
      ctx.strokeStyle = line[1];
      ctx.lineWidth = line[2];
      ctx.beginPath();
      for (let x = -10; x <= width + 10; x += 5) {
        const y = height * row + line[0] + Math.sin(x / width * Math.PI * 4 + index * 2) * 6;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    });
  });
  for (let index = 0; index < 34; index++) {
    ctx.fillStyle = index % 4 === 0 ? '#FFFFFF' : shade(floor[1], -0.16);
    ctx.beginPath();
    ctx.ellipse(4 + random() * (width - 8), 4 + random() * (height - 8), 1.5, 1, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintPlayFloor(ctx, width, height, floor) {
  const cellWidth = width / 2;
  const cellHeight = height / 2;
  for (let index = 0; index < 4; index++) {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const even = (column + row) % 2 === 0;
    const x = (column + 0.5) * cellWidth;
    const y = (row + 0.5) * cellHeight;
    ctx.fillStyle = floor[even ? 0 : 1];
    ctx.fillRect(column * cellWidth, row * cellHeight, cellWidth, cellHeight);
    ctx.fillStyle = shade(floor[1], even ? -0.04 : 0.45);
    ctx.beginPath();
    if (row === 0) {
      ctx.ellipse(x, y, 10, 10 * CAMERA_TILT, 0, 0, Math.PI * 2);
    } else {
      for (let point = 0; point < 10; point++) {
        const radius = point % 2 === 0 ? 13 : 6;
        const angle = point * Math.PI / 5 - Math.PI / 2;
        ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius * CAMERA_TILT);
      }
      ctx.closePath();
    }
    ctx.fill();
  }

  // Rounded tabs, like the pieces of a foam mat.
  [[cellWidth, cellHeight * 0.5, 0], [cellWidth, cellHeight * 1.5, 1]].forEach(function (tab) {
    ctx.fillStyle = floor[tab[2]];
    ctx.beginPath();
    ctx.ellipse(tab[0], tab[1], 7, 7 * CAMERA_TILT, 0, 0, Math.PI * 2);
    ctx.fill();
  });
}
