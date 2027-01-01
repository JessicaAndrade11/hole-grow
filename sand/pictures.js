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
const SAND_HARD_PICTURE_ORDER = [
  'rainbow', 'fish', 'tree', 'icecream', 'butterfly', 'castle', 'cat', 'house', 'boat', 'cake',
  'balloon', 'cactus', 'whale', 'rocket', 'penguin', 'turtle', 'watermelon', 'owl', 'lighthouse', 'snowman'
];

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
    },
    balloon() {
      fill('sky');
      cloud('cream', 28, 34, 20);
      cloud('cream', 134, 60, 19);
      band('mint', 95, 6, 23);
      band('leaf', 109, 4, 18);
      oval('coral', 80, 42, 34, 35);
      polygon('coral', 50, 58, 110, 58, 90, 84, 70, 84);
      oval('gold', 80, 42, 21, 35);
      polygon('gold', 60, 54, 100, 54, 88, 84, 72, 84);
      oval('coral', 80, 42, 8, 35);
      polygon('coral', 72, 54, 88, 54, 83, 84, 77, 84);
      polygon('ink', 70, 84, 73, 84, 75, 94, 72, 94);
      polygon('ink', 87, 84, 90, 84, 88, 94, 85, 94);
      polygon('wood', 69, 93, 91, 93, 88, 107, 72, 107);
      polygon('orange', 68, 92, 92, 92, 92, 96, 68, 96);
      star('gold', 24, 70, 6);
    },
    cactus() {
      fill('gold');
      oval('coral', 124, 32, 16, 16);
      band('orange', 84, 7, 24);
      band('wood', 110, 3, 16);
      oval('mint', 80, 54, 15, 36);
      polygon('mint', 65, 54, 95, 54, 95, 92, 65, 92);
      oval('mint', 46, 48, 8, 14);
      polygon('mint', 38, 48, 54, 48, 54, 66, 70, 66, 70, 78, 44, 78, 38, 70);
      oval('mint', 115, 42, 8, 13);
      polygon('mint', 107, 42, 123, 42, 123, 64, 116, 72, 90, 72, 90, 60, 107, 60);
      oval('leaf', 73, 56, 3, 25);
      oval('leaf', 86, 58, 3, 25);
      oval('coral', 80, 19, 9, 7);
      oval('cream', 80, 18, 4, 3);
      polygon('coral', 56, 88, 104, 88, 98, 112, 62, 112);
      polygon('cream', 53, 84, 107, 84, 107, 92, 53, 92);
    },
    whale() {
      fill('cream');
      oval('gold', 28, 28, 14, 14);
      band('sky', 76, 5, 18);
      polygon('ink', 118, 74, 128, 50, 112, 38, 130, 40, 138, 30, 146, 42, 156, 46, 142, 54, 138, 82);
      oval('ink', 78, 74, 52, 30);
      polygon('ink', 96, 52, 134, 68, 130, 92, 98, 98);
      oval('cream', 64, 88, 36, 14);
      oval('sky', 46, 70, 5, 6);
      oval('ink', 47, 71, 2.5, 3);
      oval('coral', 38, 80, 6, 3);
      polygon('lilac', 76, 82, 100, 86, 92, 104, 82, 98);
      polygon('sky', 68, 44, 72, 44, 73, 24, 67, 24);
      oval('sky', 60, 23, 10, 5);
      oval('sky', 81, 21, 11, 5);
      band('mint', 104, 5, 15);
    },
    rocket() {
      fill('ink');
      band('lilac', 78, 7, 21);
      oval('lilac', 132, 30, 17, 17);
      oval('coral', 127, 26, 5, 4);
      oval('coral', 138, 36, 4, 3);
      band('sky', 104, 4, 20);
      polygon('orange', 66, 88, 94, 88, 80, 118);
      polygon('gold', 72, 88, 88, 88, 80, 108);
      polygon('coral', 62, 60, 44, 88, 64, 86);
      polygon('coral', 98, 60, 116, 88, 96, 86);
      oval('cream', 80, 54, 20, 42);
      polygon('cream', 61, 60, 99, 60, 94, 90, 66, 90);
      oval('coral', 80, 20, 12, 12);
      polygon('coral', 80, 5, 93, 26, 67, 26);
      oval('lilac', 80, 48, 12, 12);
      oval('sky', 80, 48, 9, 9);
      polygon('coral', 77, 68, 83, 68, 83, 92, 77, 92);
      star('gold', 28, 30, 9);
      star('cream', 40, 66, 5);
      star('gold', 130, 64, 7);
      star('cream', 22, 96, 5);
    },
    penguin() {
      fill('sky');
      cloud('cream', 30, 32, 20);
      cloud('cream', 134, 44, 18);
      band('cream', 92, 5, 20);
      oval('lilac', 80, 108, 42, 6);
      oval('ink', 80, 66, 32, 42);
      oval('ink', 50, 72, 8, 24);
      oval('ink', 110, 72, 8, 24);
      oval('cream', 80, 76, 22, 29);
      oval('cream', 70, 46, 12, 12);
      oval('cream', 90, 46, 12, 12);
      oval('ink', 72, 46, 3.5, 4.5);
      oval('ink', 88, 46, 3.5, 4.5);
      polygon('orange', 72, 53, 88, 53, 80, 63);
      oval('orange', 66, 106, 11, 5);
      oval('orange', 94, 106, 11, 5);
      polygon('coral', 54, 62, 106, 62, 104, 71, 56, 71);
      polygon('coral', 90, 68, 101, 68, 104, 90, 94, 90);
      polygon('gold', 94, 84, 104, 84, 104, 90, 94, 90);
    },
    turtle() {
      fill('cream');
      oval('coral', 130, 26, 13, 13);
      band('sky', 84, 4, 22);
      band('gold', 97, 4, 17);
      oval('mint', 126, 64, 16, 14);
      polygon('mint', 104, 72, 122, 66, 124, 82, 104, 88);
      oval('ink', 131, 61, 3, 4);
      oval('coral', 133, 71, 5, 2);
      polygon('mint', 28, 82, 14, 92, 34, 92);
      oval('mint', 48, 94, 12, 11);
      oval('mint', 98, 94, 12, 11);
      shape('leaf', function (x, y) {
        return y < 88 && ((x - 72) / 46) ** 2 + ((y - 74) / 38) ** 2 <= 1;
      });
      polygon('gold', 24, 82, 120, 82, 116, 93, 28, 93);
      polygon('wood', 60, 50, 84, 50, 92, 66, 84, 80, 60, 80, 52, 66);
      polygon('orange', 64, 54, 80, 54, 87, 66, 80, 76, 64, 76, 57, 66);
      polygon('wood', 34, 62, 46, 54, 47, 76, 32, 78);
      polygon('wood', 98, 54, 110, 62, 112, 78, 97, 76);
    },
    watermelon() {
      fill('mint');
      band('cream', 92, 4, 24);
      oval('sky', 82, 103, 58, 8);
      shape('leaf', function (x, y) {
        return y > 36 && ((x - 80) / 62) ** 2 + ((y - 36) / 66) ** 2 <= 1;
      });
      shape('cream', function (x, y) {
        return y > 36 && ((x - 80) / 56) ** 2 + ((y - 36) / 59) ** 2 <= 1;
      });
      shape('coral', function (x, y) {
        return y > 36 && ((x - 80) / 51) ** 2 + ((y - 36) / 53) ** 2 <= 1;
      });
      for (const [x, y] of [[48, 48], [66, 50], [86, 48], [108, 50], [58, 64], [78, 66], [98, 64], [70, 79], [90, 78]]) {
        oval('ink', x, y, 2.6, 4);
      }
      star('gold', 22, 24, 7);
      star('gold', 138, 22, 9);
      star('cream', 82, 18, 6);
    },
    owl() {
      fill('ink');
      oval('cream', 130, 26, 15, 15);
      oval('ink', 123, 22, 13, 13);
      star('gold', 26, 26, 7);
      star('cream', 26, 62, 5);
      star('gold', 138, 66, 6);
      band('lilac', 76, 6, 19);
      polygon('leaf', 0, 104, 160, 96, 160, 120, 0, 120);
      polygon('wood', 0, 96, 160, 90, 160, 101, 0, 107);
      polygon('orange', 52, 38, 50, 14, 72, 28, 88, 28, 110, 14, 108, 38);
      oval('orange', 80, 62, 34, 38);
      oval('wood', 50, 70, 9, 23);
      oval('wood', 110, 70, 9, 23);
      oval('gold', 80, 78, 20, 21);
      oval('cream', 66, 46, 15, 15);
      oval('cream', 94, 46, 15, 15);
      oval('ink', 68, 47, 7, 8);
      oval('ink', 92, 47, 7, 8);
      oval('cream', 70, 44, 2.5, 2.5);
      oval('cream', 94, 44, 2.5, 2.5);
      polygon('coral', 74, 55, 86, 55, 80, 66);
      oval('coral', 69, 98, 7, 4);
      oval('coral', 91, 98, 7, 4);
    },
    lighthouse() {
      fill('lilac');
      polygon('gold', 92, 26, 160, 8, 160, 48, 92, 34);
      polygon('gold', 68, 26, 0, 8, 0, 48, 68, 34);
      band('ink', 84, 5, 20);
      band('sky', 100, 5, 16);
      oval('wood', 80, 100, 44, 15);
      oval('orange', 74, 94, 30, 8);
      polygon('cream', 68, 42, 92, 42, 99, 94, 61, 94);
      polygon('coral', 66.7, 52, 93.3, 52, 94.8, 64, 65.2, 64);
      polygon('coral', 63.8, 74, 96.2, 74, 97.6, 86, 62.4, 86);
      polygon('ink', 62, 38, 98, 38, 98, 43, 62, 43);
      polygon('gold', 70, 22, 90, 22, 90, 38, 70, 38);
      polygon('coral', 64, 23, 80, 7, 96, 23);
      oval('ink', 80, 69, 3.5, 5);
      star('cream', 30, 66, 6);
      star('cream', 132, 64, 6);
    },
    snowman() {
      fill('sky');
      band('cream', 90, 5, 24);
      polygon('leaf', 22, 30, 40, 66, 34, 66, 46, 92, 0, 92, 10, 66, 5, 66);
      polygon('wood', 19, 92, 26, 92, 26, 101, 19, 101);
      polygon('leaf', 140, 42, 154, 70, 149, 70, 158, 92, 122, 92, 131, 70, 126, 70);
      polygon('wood', 137, 92, 143, 92, 143, 100, 137, 100);
      oval('lilac', 82, 110, 38, 6);
      oval('lilac', 82, 86, 31, 25);
      oval('cream', 79, 85, 30, 25);
      oval('lilac', 82, 48, 21, 20);
      oval('cream', 79, 47, 20, 20);
      polygon('ink', 60, 30, 98, 30, 98, 36, 60, 36);
      polygon('ink', 66, 10, 92, 10, 92, 32, 66, 32);
      polygon('coral', 66, 24, 92, 24, 92, 30, 66, 30);
      oval('ink', 72, 44, 3, 3.5);
      oval('ink', 87, 44, 3, 3.5);
      polygon('orange', 78, 48, 80, 54, 100, 54);
      polygon('coral', 60, 61, 98, 61, 96, 70, 62, 70);
      polygon('coral', 88, 67, 98, 67, 101, 88, 91, 88);
      oval('ink', 78, 80, 3, 3);
      oval('ink', 78, 92, 3, 3);
      polygon('wood', 108, 78, 128, 62, 130, 65, 109, 82);
      polygon('wood', 50, 78, 30, 64, 28, 67, 49, 82);
    }
  };

  pictures[name]();
  return { cells, palette };
}
