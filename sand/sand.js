const COLLECT_ROWS = 3;
const EMPTY_SAND_COLOR = '#EADCC6';
const SHADE_STEP = 0.06;
const SAND_SAVE_BASE = 48;

class SandGrid {
  constructor(level) {
    this.cells = level.cells.slice();
    this.shades = level.shades.slice();
    this.remaining = this.cells.length;
    this.settled = true;
    this.flip = 0;
    this.revision = 0;
  }

  save() {
    const codes = new Array(this.cells.length);
    for (let index = 0; index < codes.length; index++) {
      codes[index] = String.fromCharCode(SAND_SAVE_BASE + this.cells[index] * SAND_SHADES + this.shades[index]);
    }
    return codes.join('');
  }

  load(text) {
    this.remaining = 0;
    for (let index = 0; index < this.cells.length; index++) {
      const code = text.charCodeAt(index) - SAND_SAVE_BASE;
      this.cells[index] = Math.floor(code / SAND_SHADES);
      this.shades[index] = code % SAND_SHADES;
      if (this.cells[index] > 0) {
        this.remaining++;
      }
    }
    this.settled = false;
    this.revision++;
  }

  step(random) {
    const pick = random || Math.random;
    const cells = this.cells;
    let moved = false;
    this.flip = 1 - this.flip;

    for (let y = SAND_ROWS - 2; y >= 0; y--) {
      const leftFirst = (y + this.flip) % 2 === 0;
      for (let column = 0; column < SAND_COLS; column++) {
        const x = leftFirst ? column : SAND_COLS - 1 - column;
        const index = y * SAND_COLS + x;
        if (cells[index] === 0) {
          continue;
        }
        const below = index + SAND_COLS;
        if (cells[below] === 0) {
          this.move(index, below);
          moved = true;
          continue;
        }
        const side = pick() < 0.5 ? -1 : 1;
        if (this.tryDiagonal(index, x, side) || this.tryDiagonal(index, x, -side)) {
          moved = true;
        }
      }
    }

    this.settled = !moved;
    if (moved) {
      this.revision++;
    }
  }

  tryDiagonal(index, x, side) {
    const target = x + side;
    if (target < 0 || target >= SAND_COLS) {
      return false;
    }
    const diagonal = index + SAND_COLS + side;
    if (this.cells[diagonal] !== 0 || this.cells[index + side] !== 0) {
      return false;
    }
    this.move(index, diagonal);
    return true;
  }

  move(from, to) {
    this.cells[to] = this.cells[from];
    this.shades[to] = this.shades[from];
    this.cells[from] = 0;
  }

  findBottom(color, rows) {
    const matches = [];
    const value = color + 1;
    for (let y = SAND_ROWS - (rows || COLLECT_ROWS); y < SAND_ROWS; y++) {
      for (let x = 0; x < SAND_COLS; x++) {
        const index = y * SAND_COLS + x;
        if (this.cells[index] === value) {
          matches.push(index);
        }
      }
    }
    return matches;
  }

  findBottomNear(color, center, reach) {
    const matches = [];
    const value = color + 1;
    const first = Math.max(0, center - reach);
    const last = Math.min(SAND_COLS - 1, center + reach);
    for (let y = SAND_ROWS - COLLECT_ROWS; y < SAND_ROWS; y++) {
      for (let x = first; x <= last; x++) {
        const index = y * SAND_COLS + x;
        if (this.cells[index] === value) {
          matches.push(index);
        }
      }
    }
    return matches;
  }

  take(index) {
    this.cells[index] = 0;
    this.remaining--;
    this.settled = false;
    this.revision++;
  }
}

class SandPainter {
  constructor(colors) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = SAND_COLS;
    this.canvas.height = SAND_ROWS;
    this.ctx = this.canvas.getContext('2d');
    this.image = this.ctx.createImageData(SAND_COLS, SAND_ROWS);
    this.empty = hexToRgb(EMPTY_SAND_COLOR);
    this.paintedRevision = -1;
    this.palette = colors.map(function (hex) {
      const base = hexToRgb(hex);
      const shades = [];
      for (let shade = 0; shade < SAND_SHADES; shade++) {
        const amount = 1 + (shade - 1) * SHADE_STEP;
        shades.push(base.map(function (channel) {
          return Math.max(0, Math.min(255, Math.round(channel * amount)));
        }));
      }
      return shades;
    });
  }

  paint(grid) {
    if (this.paintedRevision === grid.revision) {
      return this.canvas;
    }
    const data = this.image.data;
    for (let index = 0; index < grid.cells.length; index++) {
      const value = grid.cells[index];
      const rgb = value === 0 ? this.empty : this.palette[value - 1][grid.shades[index]];
      const offset = index * 4;
      data[offset] = rgb[0];
      data[offset + 1] = rgb[1];
      data[offset + 2] = rgb[2];
      data[offset + 3] = 255;
    }
    this.ctx.putImageData(this.image, 0, 0);
    this.paintedRevision = grid.revision;
    return this.canvas;
  }
}

function hexToRgb(hex) {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function paintSandThumbnail(name, easy, width, height) {
  const { cells, palette } = paintSandPicture(name, width, height, easy);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(width, height);
  const colors = palette.map(function (swatch) {
    return hexToRgb(SAND_PALETTE[swatch]);
  });

  canvas.width = width;
  canvas.height = height;
  cells.forEach(function (value, index) {
    image.data.set(colors[value - 1], index * 4);
    image.data[index * 4 + 3] = 255;
  });
  ctx.putImageData(image, 0, 0);
  return canvas;
}
