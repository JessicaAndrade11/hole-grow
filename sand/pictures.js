const SAND_PALETTE = {
  cream: '#FFF3D8',
  coral: '#F87291',
  mint: '#25BFA5',
  sky: '#55BCEC',
  gold: '#F8CA51',
  lilac: '#A77AE8',
  orange: '#F3914D',
  wood: '#A55B45',
  leaf: '#69B952',
  ink: '#385282'
};
const SAND_SWATCHES = Object.keys(SAND_PALETTE);
const SAND_PALETTE_SIZE = SAND_SWATCHES.length;

const SAND_PICTURE_ORDER = ['heart', 'sun', 'flower', 'cat', 'house', 'mushroom', 'cake', 'boat'];
const SAND_HARD_PICTURE_ORDER = ['rainbow', 'fish', 'tree', 'icecream', 'butterfly', 'castle', 'cat', 'house', 'boat', 'cake'];

// Paint directly into the sand grid. Every detail uses a color the cars can collect.
function paintSandPicture(name, width, height, easy = false) {
  const palette = SAND_SWATCHES;
  const cells = new Uint8Array(width * height);

  function fill(color) {
    cells.fill(palette.indexOf(color) + 1);
  }

  function shape(color, contains) {
    const value = palette.indexOf(color) + 1;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (contains((x + 0.5) * 160 / width, (y + 0.5) * 120 / height)) {
          cells[y * width + x] = value;
        }
      }
    }
  }

  function oval(color, cx, cy, rx, ry) {
    shape(color, function (x, y) {
      return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    });
  }

  function polygon(color, ...points) {
    shape(color, function (x, y) {
      let inside = false;
      for (let i = 0, j = points.length - 2; i < points.length; j = i, i += 2) {
        const ax = points[i];
        const ay = points[i + 1];
        const bx = points[j];
        const by = points[j + 1];
        if ((ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay)) {
          inside = !inside;
        }
      }
      return inside;
    });
  }

  function band(color, top, amplitude, period) {
    shape(color, function (x, y) {
      return y >= top + amplitude * Math.sin(x / period);
    });
  }

  function cloud(color, x, y, size) {
    oval(color, x, y, size, size * 0.26);
    oval(color, x - size * 0.32, y - size * 0.14, size * 0.37, size * 0.28);
    oval(color, x + size * 0.15, y - size * 0.25, size * 0.4, size * 0.32);
  }

  function star(color, x, y, size) {
    polygon(color, x, y - size, x + size * 0.23, y - size * 0.24,
      x + size * 0.72, y, x + size * 0.23, y + size * 0.24,
      x, y + size, x - size * 0.23, y + size * 0.24,
      x - size * 0.72, y, x - size * 0.23, y - size * 0.24);
  }

  function heart(color, x, y, size) {
    oval(color, x - size * 0.42, y - size * 0.22, size * 0.56, size * 0.54);
    oval(color, x + size * 0.42, y - size * 0.22, size * 0.56, size * 0.54);
    polygon(color, x - size * 0.93, y, x - size * 0.63, y + size * 0.43,
      x, y + size, x + size * 0.63, y + size * 0.43, x + size * 0.93, y);
  }

  const pictures = {
    heart() {
      fill('lilac');
      band('sky', 91, 6, 26);
      oval('ink', 80, 101, 42, 6);
      heart('ink', 81, 56, 38);
      heart('coral', 78, 50, 37);
      oval('cream', 63, 35, 10, 4);
      star('cream', 25, 32, 9);
      star('cream', 130, 62, 11);
      star('cream', 127, 23, 5);
    },
    sun() {
      fill('sky');
      oval('gold', 79, 58, 32, 32);
      oval('orange', 81, 73, 27, 17);
      cloud('cream', 41, 58, 26);
      cloud('cream', 122, 42, 24);
      band('mint', 89, 10, 21);
      band('ink', 105, 5, 19);
      oval('sky', 82, 101, 26, 2);
      oval('gold', 82, 92, 14, 2);
    },
    flower() {
      fill('cream');
      band('lilac', 101, 5, 22);
      oval('ink', 81, 107, 33, 5);
      polygon('mint', 76, 48, 83, 48, 87, 94, 77, 94);
      oval('mint', 66, 78, 18, 7);
      oval('mint', 94, 72, 17, 7);
      for (let angle = 0; angle < 8; angle++) {
        const radians = angle * Math.PI / 4;
        oval('coral', 80 + 20 * Math.cos(radians), 43 + 19 * Math.sin(radians), 12, 12);
      }
      oval('orange', 81, 45, 17, 17);
      oval('gold', 78, 41, 13, 13);
      polygon('orange', 61, 88, 101, 88, 95, 108, 67, 108);
      polygon('gold', 60, 85, 102, 85, 102, 92, 60, 92);
      star('gold', 34, 29, 8);
      star('coral', 129, 64, 7);
    },
    cat() {
      fill('lilac');
      band('ink', 98, 5, 22);
      oval('orange', 114, 86, 15, 11);
      oval('cream', 119, 81, 9, 6);
      oval('orange', 79, 88, 34, 20);
      polygon('orange', 44, 52, 47, 17, 68, 35, 94, 35, 116, 17, 119, 53);
      polygon('coral', 51, 40, 52, 26, 63, 36);
      polygon('coral', 101, 36, 111, 26, 113, 40);
      oval('orange', 81, 56, 39, 27);
      oval('cream', 81, 65, 26, 16);
      oval('ink', 65, 54, 4, 6);
      oval('ink', 97, 54, 4, 6);
      polygon('wood', 76, 62, 86, 62, 81, 68);
      oval('cream', 65, 101, 11, 7);
      oval('cream', 97, 101, 11, 7);
      star('cream', 25, 29, 8);
      star('cream', 137, 55, 6);
    },
    house() {
      fill('sky');
      oval('gold', 125, 28, 15, 15);
      cloud('cream', 32, 35, 20);
      band('mint', 82, 7, 19);
      band('leaf', 100, 7, 24);
      polygon('gold', 79, 91, 92, 91, 114, 120, 66, 120);
      polygon('coral', 92, 22, 103, 22, 103, 49, 92, 49);
      polygon('cream', 48, 54, 79, 32, 112, 55, 112, 98, 48, 98);
      polygon('gold', 80, 39, 112, 55, 112, 98, 99, 98, 99, 54);
      polygon('coral', 39, 59, 79, 27, 121, 57, 114, 63, 79, 38, 46, 65);
      polygon('coral', 75, 77, 91, 77, 91, 98, 75, 98);
      oval('coral', 83, 77, 8, 7);
      polygon('sky', 55, 64, 69, 64, 69, 79, 55, 79);
      polygon('cream', 61, 64, 63, 64, 63, 79, 61, 79);
      oval('leaf', 41, 94, 15, 8);
      oval('leaf', 119, 94, 13, 8);
    },
    mushroom() {
      fill('lilac');
      oval('cream', 127, 27, 12, 12);
      band('mint', 85, 8, 26);
      band('leaf', 104, 4, 17);
      oval('mint', 81, 106, 37, 5);
      oval('gold', 81, 79, 18, 25);
      oval('cream', 77, 76, 13, 25);
      oval('wood', 80, 60, 46, 14);
      oval('coral', 80, 46, 46, 26);
      polygon('coral', 34, 51, 126, 51, 126, 59, 106, 65, 58, 66, 35, 60);
      oval('cream', 63, 38, 10, 7);
      oval('cream', 93, 30, 7, 5);
      oval('cream', 107, 48, 9, 7);
      oval('cream', 48, 53, 6, 4);
      star('gold', 28, 36, 7);
      star('gold', 135, 67, 7);
    },
    cake() {
      fill('lilac');
      band('cream', 96, 4, 24);
      oval('wood', 80, 105, 49, 8);
      oval('sky', 80, 100, 53, 7);
      oval('wood', 80, 85, 37, 17);
      polygon('wood', 43, 58, 117, 58, 117, 86, 43, 86);
      oval('cream', 80, 75, 37, 13);
      oval('coral', 80, 59, 37, 15);
      oval('coral', 59, 68, 8, 9);
      oval('coral', 97, 66, 10, 11);
      oval('cream', 80, 54, 33, 8);
      polygon('sky', 76, 27, 84, 27, 84, 51, 76, 51);
      polygon('cream', 76, 38, 84, 34, 84, 38, 76, 42);
      polygon('gold', 80, 11, 86, 22, 84, 26, 76, 26, 74, 22);
      star('cream', 29, 42, 8);
      star('gold', 133, 55, 8);
    },
    boat() {
      const shadow = easy ? 'sky' : 'ink';
      fill('sky');
      oval('gold', 129, 25, 13, 13);
      cloud('cream', 29, 27, 19);
      band('mint', 78, 5, 20);
      band('sky', 107, 5, 21);
      oval(shadow, 86, 98, 50, 8);
      oval('cream', 30, 96, 13, 1.5);
      oval('cream', 126, 109, 18, 1.5);
      polygon(shadow, 76, 22, 80, 22, 87, 85, 82, 85);
      polygon('cream', 73, 24, 65, 41, 56, 53, 42, 65, 29, 72,
        51, 75, 70, 74, 79, 71, 75, 53);
      polygon('gold', 64, 49, 60, 59, 50, 67, 37, 72, 54, 73, 72, 70, 72, 61);
      polygon('gold', 83, 30, 98, 41, 108, 52, 119, 69, 105, 71, 88, 67);
      polygon(shadow, 99, 45, 108, 53, 119, 69, 109, 70, 104, 58);
      polygon(shadow, 34, 81, 59, 84, 102, 82, 133, 75, 125, 91, 108, 99, 59, 97, 44, 91);
      polygon('coral', 36, 81, 63, 83, 101, 81, 133, 75, 125, 85, 103, 91, 60, 91, 43, 87);
      oval('cream', 64, 87, 3, 2);
      oval('cream', 80, 87, 3, 2);
      oval('cream', 96, 86, 3, 2);
    },
    rainbow() {
      fill('sky');
      oval('coral', 80, 86, 59, 64);
      oval('orange', 80, 86, 52, 57);
      oval('gold', 80, 86, 45, 50);
      oval('mint', 80, 86, 38, 43);
      oval('lilac', 80, 86, 31, 36);
      oval('sky', 80, 86, 24, 29);
      band('mint', 91, 6, 24);
      cloud('cream', 35, 85, 31);
      cloud('cream', 121, 83, 31);
      star('cream', 118, 23, 7);
      star('cream', 27, 32, 6);
      oval('sky', 82, 108, 19, 3);
    },
    fish() {
      fill('sky');
      band('mint', 89, 7, 18);
      band('gold', 108, 5, 20);
      oval('cream', 129, 31, 6, 6);
      oval('cream', 140, 17, 3, 3);
      polygon('coral', 59, 62, 23, 42, 28, 63, 24, 82);
      oval('orange', 89, 62, 37, 25);
      polygon('gold', 69, 43, 80, 34, 96, 36, 106, 45, 96, 43);
      oval('cream', 105, 57, 8, 8);
      oval('ink', 108, 58, 4, 5);
      oval('coral', 112, 70, 5, 3);
      polygon('coral', 93, 62, 67, 57, 70, 72, 83, 70);
      polygon('ink', 18, 112, 12, 95, 22, 102, 24, 86, 29, 106, 34, 99, 30, 114);
      polygon('ink', 129, 112, 126, 97, 134, 103, 142, 89, 140, 108, 147, 103, 144, 116);
    },
    tree() {
      fill('cream');
      oval('gold', 126, 28, 14, 14);
      cloud('sky', 30, 32, 19);
      band('mint', 87, 8, 20);
      band('leaf', 103, 7, 25);
      oval('mint', 81, 104, 32, 5);
      polygon('wood', 67, 103, 75, 81, 72, 54, 84, 51, 87, 87, 97, 103);
      polygon('orange', 80, 96, 81, 67, 86, 75, 87, 91, 91, 100);
      oval('mint', 81, 47, 35, 33);
      oval('mint', 56, 55, 22, 24);
      oval('mint', 105, 56, 25, 25);
      oval('leaf', 74, 40, 29, 22);
      oval('leaf', 101, 46, 21, 18);
      oval('leaf', 53, 48, 16, 15);
      for (const [x, y] of [[52, 56], [68, 36], [85, 59], [104, 43], [110, 64], [71, 69]]) {
        oval('coral', x, y, 5, 5);
        oval('cream', x - 1, y - 2, 1.5, 1.3);
      }
    },
    icecream() {
      fill('sky');
      band('lilac', 92, 5, 19);
      oval('ink', 81, 110, 30, 5);
      polygon('wood', 56, 60, 106, 60, 85, 111, 77, 111);
      polygon('gold', 56, 60, 100, 60, 79, 108);
      polygon('orange', 63, 76, 74, 66, 79, 66, 65, 82);
      polygon('orange', 69, 91, 93, 69, 97, 70, 72, 96);
      polygon('orange', 63, 71, 89, 89, 87, 93, 65, 77);
      oval('mint', 81, 57, 31, 17);
      oval('coral', 81, 42, 26, 20);
      oval('cream', 73, 34, 11, 5);
      oval('wood', 88, 21, 4, 7);
      oval('coral', 83, 18, 8, 7);
      star('cream', 31, 42, 8);
      star('gold', 129, 59, 10);
    },
    butterfly() {
      fill('cream');
      band('mint', 101, 9, 22);
      oval('lilac', 49, 77, 23, 22);
      oval('lilac', 111, 77, 23, 22);
      oval('coral', 46, 48, 31, 27);
      oval('coral', 114, 48, 31, 27);
      oval('gold', 42, 46, 16, 13);
      oval('gold', 118, 46, 16, 13);
      oval('cream', 41, 42, 7, 5);
      oval('cream', 119, 42, 7, 5);
      oval('coral', 48, 80, 11, 9);
      oval('coral', 112, 80, 11, 9);
      polygon('ink', 77, 49, 67, 29, 69, 27, 80, 44, 91, 27, 93, 29, 83, 49);
      oval('ink', 80, 68, 7, 25);
      oval('ink', 80, 47, 8, 9);
      star('gold', 22, 91, 6);
      star('gold', 138, 91, 6);
    },
    castle() {
      fill('lilac');
      oval('gold', 125, 23, 14, 14);
      cloud('cream', 36, 34, 20);
      band('mint', 90, 8, 24);
      polygon('gold', 75, 89, 91, 89, 117, 120, 57, 120);
      polygon('cream', 32, 62, 58, 62, 58, 45, 102, 45, 102, 61, 128, 61,
        128, 101, 32, 101);
      polygon('gold', 50, 64, 58, 64, 58, 101, 50, 101);
      polygon('gold', 94, 47, 102, 47, 102, 101, 94, 101);
      polygon('gold', 120, 65, 128, 65, 128, 101, 120, 101);
      polygon('coral', 24, 63, 45, 38, 66, 63);
      polygon('coral', 51, 48, 80, 17, 109, 48);
      polygon('coral', 94, 63, 115, 38, 136, 63);
      polygon('ink', 79, 8, 98, 13, 79, 20);
      oval('ink', 44, 77, 4, 7);
      oval('ink', 116, 77, 4, 7);
      oval('ink', 80, 60, 5, 8);
      oval('wood', 81, 86, 12, 12);
      polygon('wood', 69, 86, 93, 86, 93, 101, 69, 101);
    }
  };

  pictures[name]();
  return { cells, palette };
}
