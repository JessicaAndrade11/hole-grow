const FLOOR_MARGIN_TOP = 0.16;
const FLOOR_MARGIN_BOTTOM = 0.04;
const FLOOR_MARGIN_SIDE = 0.07;
const START_AREA_SIZE = 0.22;
const PLACEMENT_ATTEMPTS = 80;
const PLACEMENT_SPACING = 1.25;
const PATTERN_SPACING = 2.3;
const CLUSTER_SPACING = 1.2;
const GRID_CELL_SIZE = 0.1;

class PlacementGrid {
  constructor(cellSize) {
    this.cellSize = cellSize;
    this.cells = new Map();
    this.maxRadius = 0;
  }

  add(object) {
    const key = this.keyFor(Math.floor(object.x / this.cellSize), Math.floor(object.y / this.cellSize));
    if (!this.cells.has(key)) {
      this.cells.set(key, []);
    }
    this.cells.get(key).push(object);
    this.maxRadius = Math.max(this.maxRadius, object.radius);
  }

  isFree(candidate) {
    const reach = (candidate.radius + this.maxRadius) * PLACEMENT_SPACING;
    const minX = Math.floor((candidate.x - reach) / this.cellSize);
    const maxX = Math.floor((candidate.x + reach) / this.cellSize);
    const minY = Math.floor((candidate.y - reach * CAMERA_TILT) / this.cellSize);
    const maxY = Math.floor((candidate.y + reach * CAMERA_TILT) / this.cellSize);

    for (let cellX = minX; cellX <= maxX; cellX++) {
      for (let cellY = minY; cellY <= maxY; cellY++) {
        const others = this.cells.get(this.keyFor(cellX, cellY)) || [];
        const blocked = others.some(function (other) {
          return floorDistance(candidate, other) < (candidate.radius + other.radius) * PLACEMENT_SPACING;
        });
        if (blocked) {
          return false;
        }
      }
    }
    return true;
  }

  keyFor(cellX, cellY) {
    return cellX + ',' + cellY;
  }
}

function createObjects(level, world, screen) {
  const random = createRandom(level.seed);
  const unit = screen.width;
  const bounds = {
    left: screen.width * FLOOR_MARGIN_SIDE,
    right: world.width - screen.width * FLOOR_MARGIN_SIDE,
    top: screen.height * FLOOR_MARGIN_TOP,
    bottom: world.height - screen.height * FLOOR_MARGIN_BOTTOM
  };
  const start = { x: world.width / 2, y: world.height / 2, radius: unit * START_AREA_SIZE };
  const context = {
    level: level,
    random: random,
    unit: unit,
    bounds: bounds,
    start: start,
    areas: [start],
    grid: new PlacementGrid(unit * GRID_CELL_SIZE),
    objects: []
  };
  const groups = getLevelGroups(level);

  groups.forEach(function (group) {
    if (group.pattern !== 'scatter') {
      for (let copy = 0; copy < (group.repeat || 1); copy++) {
        placeGroup(context, group);
      }
    }
  });

  shuffle(expandScatter(groups), random).forEach(function (type) {
    placeScattered(context, type);
  });

  context.objects.sort(function (first, second) {
    return first.y - second.y;
  });

  return context.objects;
}

function getLevelGroups(level) {
  if (level.groups) {
    return level.groups;
  }
  return Object.keys(level.objects).map(function (type) {
    return { type: type, pattern: 'scatter', count: level.objects[type] };
  });
}

function expandScatter(groups) {
  const types = [];
  groups.forEach(function (group) {
    if (group.pattern === 'scatter') {
      for (let index = 0; index < group.count; index++) {
        types.push(group.type);
      }
    }
  });
  return types;
}

function placeGroup(context, group) {
  const definition = getObjectDefinition(group.type);
  const radius = pickSize(definition, context);
  const offsets = getPatternOffsets(group, radius, context.bounds);
  const extent = offsets.reduce(function (largest, offset) {
    return Math.max(largest, Math.hypot(offset.dx, offset.dy));
  }, 0) + radius;
  const layerCount = group.pattern === 'tower' ? group.count : group.layers || 1;
  let center = null;

  for (let attempt = 0; attempt < PLACEMENT_ATTEMPTS; attempt++) {
    center = randomPoint(context, extent);
    const free = context.areas.every(function (area) {
      return floorDistance(center, area) > area.radius + extent;
    });
    if (free) {
      break;
    }
  }

  context.areas.push({ x: center.x, y: center.y, radius: extent });

  offsets.forEach(function (offset) {
    const object = {
      type: group.type,
      x: center.x + offset.dx,
      y: center.y + offset.dy * CAMERA_TILT,
      radius: radius,
      cooldown: 0,
      layers: createLayers(layerCount, definition, radius, context)
    };
    context.objects.push(object);
    context.grid.add(object);
  });
}

function placeScattered(context, type) {
  const definition = getObjectDefinition(type);
  const radius = pickSize(definition, context);
  const layerCount = 1 + Math.floor(context.random() * definition.maxLayers);
  const layers = createLayers(layerCount, definition, radius, context);
  let candidate = null;

  for (let attempt = 0; attempt < PLACEMENT_ATTEMPTS; attempt++) {
    const point = randomPoint(context, radius);
    candidate = {
      type: type,
      x: point.x,
      y: point.y,
      radius: radius,
      cooldown: 0,
      layers: layers
    };

    const outsideStart = floorDistance(candidate, context.start) > context.start.radius + radius;
    if (outsideStart && context.grid.isFree(candidate)) {
      break;
    }
  }

  context.objects.push(candidate);
  context.grid.add(candidate);
}

function getPatternOffsets(group, radius, bounds) {
  const spacing = radius * PATTERN_SPACING;
  const offsets = [];

  if (group.pattern === 'grid') {
    const columns = group.cols || Math.ceil(Math.sqrt(group.count));
    const rows = Math.ceil(group.count / columns);
    for (let index = 0; index < group.count; index++) {
      offsets.push({
        dx: (index % columns - (columns - 1) / 2) * spacing,
        dy: (Math.floor(index / columns) - (rows - 1) / 2) * spacing
      });
    }
  } else if (group.pattern === 'ring') {
    const ringRadius = Math.max(radius * 2, group.count * spacing / (Math.PI * 2));
    for (let index = 0; index < group.count; index++) {
      const angle = index * Math.PI * 2 / group.count;
      offsets.push({ dx: Math.cos(angle) * ringRadius, dy: Math.sin(angle) * ringRadius });
    }
  } else if (group.pattern === 'cluster') {
    const step = radius * CLUSTER_SPACING;
    for (let index = 0; index < group.count; index++) {
      const distance = step * Math.sqrt(index + 0.5);
      const angle = index * 2.39996;
      offsets.push({ dx: Math.cos(angle) * distance, dy: Math.sin(angle) * distance });
    }
  } else if (group.pattern === 'line') {
    // A long line continues on the next row, so no object ends up outside the floor.
    const fitting = 1 + Math.floor((bounds.right - bounds.left - radius * 2) / spacing);
    const rows = Math.ceil(group.count / fitting);
    const columns = Math.ceil(group.count / rows);
    for (let index = 0; index < group.count; index++) {
      offsets.push({
        dx: (index % columns - (columns - 1) / 2) * spacing,
        dy: (Math.floor(index / columns) - (rows - 1) / 2) * spacing
      });
    }
  } else {
    offsets.push({ dx: 0, dy: 0 });
  }

  return offsets;
}

function randomPoint(context, extent) {
  const bounds = context.bounds;
  const minX = Math.min(bounds.left + extent, (bounds.left + bounds.right) / 2);
  const maxX = Math.max(bounds.right - extent, minX);
  const minY = Math.min(bounds.top + extent * CAMERA_TILT, (bounds.top + bounds.bottom) / 2);
  const maxY = Math.max(bounds.bottom - extent * CAMERA_TILT, minY);
  return {
    x: minX + context.random() * (maxX - minX),
    y: minY + context.random() * (maxY - minY)
  };
}

function pickSize(definition, context) {
  return definition.sizes[Math.floor(context.random() * definition.sizes.length)] * context.unit;
}

function createLayers(count, definition, radius, context) {
  const colors = context.level.tint || definition.colors;
  const layers = [];
  for (let index = 0; index < count; index++) {
    layers.push({
      color: colors[Math.floor(context.random() * colors.length)],
      offset: (context.random() - 0.5) * radius * definition.offset
    });
  }
  return layers;
}

function createRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6D2B79F5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(items, random) {
  for (let index = items.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    const item = items[index];
    items[index] = items[other];
    items[other] = item;
  }
  return items;
}