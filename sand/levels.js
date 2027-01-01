const SAND_LEVEL_COUNT = 50;
const EASY_LEVEL_COUNT = 20;
const MAX_UNITS = 82;
const HARD_PLAN_SLOTS = 4;
const SAND_LEVEL_SALTS = {
  21: 2, 22: 1, 23: 1, 25: 21, 30: 1, 41: 1, 42: 1, 43: 10, 45: 1, 49: 2
};
const SAND_PLAN_SLOT_OVERRIDES = { 7: 4, 8: 4, 15: 4, 43: 4 };
const SAND_COLS = 160;
const SAND_ROWS = 120;
const SAND_SHADES = 3;
const LOT_COLS = 12;
const LOT_ROWS = 11;
const ROAD_SLOTS = 5;
const BASE_UNITS = 30;
const UNITS_PER_LEVEL = 1.15;
const MAX_CAR_SIZE = 3;
const PLACE_ATTEMPTS = 40;
const PLACE_JITTER = 2;
const PLACE_PICKS = 4;
const PLAN_ATTEMPTS = 12;
const PLAN_SLOTS = 3;
const PLAN_TAKE = 24;
const PLAN_ROWS = 5;
const MYSTERY_FIRST_LEVEL = 33;
const MYSTERY_LEVEL_STEP = 3;
const MYSTERY_SHARE = 0.3;
const CAR_DIRECTIONS = ['left', 'right', 'up', 'down'];

function getSandLevelRules(index) {
  const hard = index >= EASY_LEVEL_COUNT;
  const order = hard ? SAND_HARD_PICTURE_ORDER : SAND_PICTURE_ORDER;
  const offset = hard ? index - EASY_LEVEL_COUNT : index;
  return {
    picture: order[offset % order.length],
    units: Math.min(MAX_UNITS, BASE_UNITS + Math.round(index * UNITS_PER_LEVEL)),
    planSlots: SAND_PLAN_SLOT_OVERRIDES[index + 1] || (hard ? HARD_PLAN_SLOTS : PLAN_SLOTS),
    maxCarSize: index < 8 ? 2 : MAX_CAR_SIZE
  };
}

function getSandLevelLabels(index) {
  const { picture } = getSandLevelRules(index);
  const name = picture.charAt(0).toUpperCase() + picture.slice(1);
  return hasMysteryCars(index) ? name + ' · Mystery cars' : name;
}

function hasMysteryCars(index) {
  const level = index + 1;
  return level >= MYSTERY_FIRST_LEVEL && (level - MYSTERY_FIRST_LEVEL) % MYSTERY_LEVEL_STEP === 0;
}

// Only blocked cars hide their color. It shows up as soon as the way out is clear.
function addMysteryCars(index, cars) {
  if (!hasMysteryCars(index)) {
    return cars;
  }
  const occupancy = new Int16Array(LOT_COLS * LOT_ROWS).fill(-1);
  cars.forEach(function (car) {
    markCar(occupancy, car, car.id);
  });
  const blocked = cars.filter(function (car) {
    return findBlockingCar(occupancy, car) >= 0;
  });
  shuffleItems(blocked, createSeededRandom(index + 1)).slice(0, Math.round(cars.length * MYSTERY_SHARE)).forEach(function (car) {
    car.mystery = true;
  });
  return cars;
}

function buildSandLevel(index) {
  const seed = index * 104729 + 7 + (SAND_LEVEL_SALTS[index + 1] || 0) * 7919;
  const random = createSeededRandom(seed);
  const rules = getSandLevelRules(index);
  const pictureName = rules.picture;
  const { cells, palette } = paintSandPicture(pictureName, SAND_COLS, SAND_ROWS, index < EASY_LEVEL_COUNT);
  const shades = new Uint8Array(cells.length);
  const colorIndices = new Map();
  const colors = [];
  const counts = [];

  for (let index = 0; index < cells.length; index++) {
    const swatch = cells[index];
    if (!colorIndices.has(swatch)) {
      colorIndices.set(swatch, colors.length);
      colors.push(SAND_PALETTE[palette[swatch - 1]]);
      counts.push(0);
    }
    const color = colorIndices.get(swatch);
    cells[index] = color + 1;
    shades[index] = Math.floor(random() * SAND_SHADES);
    counts[color]++;
  }

  const key = JSON.stringify([seed, rules, counts]);
  return {
    key: key,
    name: 'Level ' + (index + 1),
    picture: pictureName,
    colors: colors,
    cells: cells,
    shades: shades,
    cars: addMysteryCars(index, loadPreparedCars(index, key) || planCars(index, cells, shades, counts, rules, random))
  };
}

function packSandLevel(level) {
  return {
    key: level.key,
    cars: level.cars.map(function (car) {
      return [car.color, car.size, car.capacity, car.x, car.y, CAR_DIRECTIONS.indexOf(car.dir)];
    })
  };
}

// The key changes with the level rules. An outdated entry is ignored and the level is planned again.
function loadPreparedCars(index, key) {
  const prepared = typeof SAND_PREPARED_LEVELS === 'undefined' ? null : SAND_PREPARED_LEVELS[index];
  if (!prepared || prepared.key !== key) {
    return null;
  }
  return prepared.cars.map(function (car, id) {
    return {
      id: id,
      color: car[0],
      size: car[1],
      len: car[1],
      capacity: car[2],
      x: car[3],
      y: car[4],
      dir: CAR_DIRECTIONS[car[5]]
    };
  });
}

function planCars(index, cells, shades, counts, rules, random) {
  let parked = null;
  for (let attempt = 0; attempt < PLAN_ATTEMPTS && !parked; attempt++) {
    const specs = createCarSpecs(counts, rules, random);
    const planSlots = attempt < PLAN_ATTEMPTS / 2 ? rules.planSlots : ROAD_SLOTS;
    const order = planRemovalOrder(cells, shades, specs, planSlots, random);
    parked = order ? placeCars(order, random) : null;
  }
  if (!parked) {
    throw new Error('Could not build level ' + (index + 1));
  }
  return parked;
}

function planRemovalOrder(cells, shades, specs, planSlots, random) {
  const grid = new SandGrid({ cells: cells, shades: shades });
  const pending = shuffleItems(specs.slice(), random);
  const road = [];
  const order = [];

  while (pending.length > 0 || road.length > 0) {
    while (road.length < planSlots) {
      const next = pickPlannedCar(grid, pending, road);
      if (!next) {
        break;
      }
      order.push(next);
      pending.splice(pending.indexOf(next), 1);
      road.push({ spec: next, need: next.capacity });
    }

    let took = false;
    road.forEach(function (entry) {
      const matches = grid.findBottom(entry.spec.color, PLAN_ROWS);
      for (let take = 0; take < PLAN_TAKE && matches.length > 0 && entry.need > 0; take++) {
        const pick = Math.floor(random() * matches.length);
        grid.take(matches[pick]);
        matches.splice(pick, 1);
        entry.need--;
        took = true;
      }
    });
    for (let index = road.length - 1; index >= 0; index--) {
      if (road[index].need <= 0) {
        road.splice(index, 1);
      }
    }

    if (!grid.settled) {
      grid.step(random);
    }
    if (!took && grid.settled && (pending.length > 0 || road.length > 0)) {
      return null;
    }
  }
  return order;
}

function pickPlannedCar(grid, pending, road) {
  const visible = new Uint16Array(SAND_PALETTE_SIZE);
  const served = new Uint8Array(SAND_PALETTE_SIZE);
  for (let index = (SAND_ROWS - PLAN_ROWS) * SAND_COLS; index < grid.cells.length; index++) {
    const color = grid.cells[index] - 1;
    if (color >= 0) {
      visible[color]++;
    }
  }
  road.forEach(function (entry) {
    served[entry.spec.color]++;
  });

  let best = null;
  let bestScore = 0;
  pending.forEach(function (spec) {
    const score = visible[spec.color] / (1 + served[spec.color] * 4);
    if (score > bestScore) {
      best = spec;
      bestScore = score;
    }
  });
  return best;
}

function createCarSpecs(counts, rules, random) {
  const totalCells = counts.reduce(function (sum, count) {
    return sum + count;
  }, 0);
  const specs = [];

  counts.forEach(function (count, color) {
    const units = Math.max(1, Math.round(count / totalCells * rules.units));
    const sizes = [];
    let left = units;

    while (left > 0) {
      const size = Math.min(left, 1 + Math.floor(random() * rules.maxCarSize));
      sizes.push(size);
      left -= size;
    }

    let given = 0;
    sizes.forEach(function (size, index) {
      const capacity = index === sizes.length - 1 ? count - given : Math.floor(count * size / units);
      given += capacity;
      specs.push({ color: color, size: size, len: size, capacity: capacity });
    });
  });

  return specs;
}

function placeCars(removalOrder, random) {
  for (let attempt = 0; attempt < PLACE_ATTEMPTS; attempt++) {
    const occupancy = new Int16Array(LOT_COLS * LOT_ROWS).fill(-1);
    const order = removalOrder.slice().reverse();
    const cars = [];
    let failed = false;

    for (let index = 0; index < order.length && !failed; index++) {
      const car = placeOneCar(order[index], cars.length, occupancy, random);
      if (car) {
        cars.push(car);
        markCar(occupancy, car, car.id);
      } else {
        failed = true;
      }
    }

    if (!failed) {
      return cars;
    }
  }
  return null;
}

function placeOneCar(spec, id, occupancy, random) {
  const car = {
    id: id,
    color: spec.color,
    size: spec.size,
    len: spec.len,
    capacity: spec.capacity,
    x: 0,
    y: 0,
    dir: 'right'
  };
  const options = [];

  [['left', 'right'], ['up', 'down']].forEach(function (dirs) {
    const horizontal = dirs[0] === 'left';
    const width = horizontal ? spec.len : 1;
    const height = horizontal ? 1 : spec.len;
    for (let y = 0; y + height <= LOT_ROWS; y++) {
      for (let x = 0; x + width <= LOT_COLS; x++) {
        car.x = x;
        car.y = y;
        car.dir = dirs[0];
        if (!isAreaFree(occupancy, car)) {
          continue;
        }
        const distance = Math.abs(x + width / 2 - LOT_COLS / 2) + Math.abs(y + height / 2 - LOT_ROWS / 2);
        dirs.forEach(function (dir) {
          car.dir = dir;
          if (findBlockingCar(occupancy, car) === -1) {
            options.push({ x: x, y: y, dir: dir, score: distance + random() * PLACE_JITTER });
          }
        });
      }
    }
  });

  if (options.length === 0) {
    return null;
  }
  options.sort(function (first, second) {
    return first.score - second.score;
  });
  const pick = options[Math.floor(random() * Math.min(PLACE_PICKS, options.length))];
  car.x = pick.x;
  car.y = pick.y;
  car.dir = pick.dir;
  return car;
}

function getCarSize(car) {
  const horizontal = car.dir === 'left' || car.dir === 'right';
  return { width: horizontal ? car.len : 1, height: horizontal ? 1 : car.len };
}

function isAreaFree(occupancy, car) {
  const size = getCarSize(car);
  for (let dy = 0; dy < size.height; dy++) {
    for (let dx = 0; dx < size.width; dx++) {
      if (occupancy[(car.y + dy) * LOT_COLS + car.x + dx] >= 0) {
        return false;
      }
    }
  }
  return true;
}

function markCar(occupancy, car, value) {
  const size = getCarSize(car);
  for (let dy = 0; dy < size.height; dy++) {
    for (let dx = 0; dx < size.width; dx++) {
      occupancy[(car.y + dy) * LOT_COLS + car.x + dx] = value;
    }
  }
}

function findBlockingCar(occupancy, car) {
  const size = getCarSize(car);
  const step = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[car.dir];
  let x = step[0] > 0 ? car.x + size.width : step[0] < 0 ? car.x - 1 : car.x;
  let y = step[1] > 0 ? car.y + size.height : step[1] < 0 ? car.y - 1 : car.y;
  while (x >= 0 && x < LOT_COLS && y >= 0 && y < LOT_ROWS) {
    const owner = occupancy[y * LOT_COLS + x];
    if (owner >= 0 && owner !== car.id) {
      return owner;
    }
    x += step[0];
    y += step[1];
  }
  return -1;
}

function getExitDistance(car) {
  const size = getCarSize(car);
  if (car.dir === 'right') {
    return LOT_COLS - car.x;
  }
  if (car.dir === 'left') {
    return car.x + size.width;
  }
  if (car.dir === 'up') {
    return car.y + size.height;
  }
  return LOT_ROWS - car.y;
}

function createSeededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6D2B79F5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleItems(items, random) {
  for (let index = items.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    const item = items[index];
    items[index] = items[other];
    items[other] = item;
  }
  return items;
}
