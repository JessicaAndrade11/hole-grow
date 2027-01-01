const GENERATED_FIRST_LEVEL = 41;
const GENERATED_LAST_LEVEL = 100;
const STACK_TYPES = ['cup', 'book', 'donut', 'block'];
const SHORT_STACK_TYPES = ['cake', 'gift'];
const BIG_TYPES = ['teddy', 'ball'];
const SMALL_HOLE_TRAPS = ['cake', 'ball', 'teddy'];
const SPREAD_PATTERNS = ['cluster', 'ring', 'grid', 'line'];
const SMALL_HOLE_SIZE = 0.065;
const TINT_CHANCE = 0.3;

const LEVEL_TEMPLATES = [
  {
    types: ['flower', 'mushroom', 'plant', 'vase'],
    floor: FLOOR_MINT,
    tint: MINT_TINT,
    names: ['Rose Hill', 'Sunny Patch', 'Fairy Ring', 'Spring Bloom', 'Mushroom Valley', 'Petal Park', 'Green House', 'Moss Path', 'Wild Meadow', 'Secret Garden']
  },
  {
    types: ['donut', 'cupcake', 'cake', 'jar'],
    floor: FLOOR_PINK,
    tint: PINK_TINT,
    names: ['Sugar Rush', 'Frosting Lane', 'Sweet Tooth', 'Cream Corner', 'Donut Tower', 'Cake Walk', 'Sprinkle Town', 'Honey Jar', 'Cupcake Hill', 'Candy Kitchen']
  },
  {
    types: ['shell', 'starfish', 'bucket', 'ball', 'cup'],
    floor: FLOOR_SAND,
    tint: BLUE_TINT,
    names: ['Sea Breeze', 'Shell Cove', 'Starfish Bay', 'Coral Reef', 'Sandy Toes', 'Tide Pool', 'Sunset Shore', 'Wave Rider', 'Pearl Island', 'Surf Camp']
  },
  {
    types: ['duck', 'block', 'teddy', 'ball', 'book'],
    floor: FLOOR_LAVENDER,
    tint: YELLOW_TINT,
    names: ['Duck Pond', 'Block Party', 'Teddy Town', 'Play Time', 'Toy Parade', 'Bouncy Room', 'Duck Race', 'Tall Towers', 'Nursery', 'Game Night']
  },
  {
    types: ['lipstick', 'flower', 'vase', 'gift'],
    floor: FLOOR_CREAM,
    tint: PINK_TINT,
    names: ['Makeup Box', 'Glam Room', 'Pink Mirror', 'Lip Gloss', 'Gift Shop', 'Perfume Hall', 'Beauty Bag', 'Velvet Room', 'Bow Boutique', 'Sparkle Studio']
  },
  {
    types: ['book', 'cup', 'jar', 'plant'],
    floor: FLOOR_CREAM,
    tint: PURPLE_TINT,
    names: ['Book Nook', 'Quiet Corner', 'Tea Time', 'Reading Room', 'Study Hall', 'Story Time', 'Old Shelves', 'Paper Tower', 'Cozy Attic', 'Bookworm']
  }
];

const CHALLENGE_SETS = [
  [],
  ['bombs'],
  ['fog'],
  ['ordered'],
  ['small'],
  ['bombs', 'fog'],
  ['bombs', 'ordered'],
  ['fog', 'ordered'],
  ['small', 'bombs'],
  ['small', 'fog'],
  ['small', 'ordered'],
  ['bombs', 'fog', 'ordered'],
  ['small', 'bombs', 'fog'],
  ['small', 'bombs', 'ordered'],
  ['small', 'fog', 'ordered'],
  ['small', 'bombs', 'fog', 'ordered']
];

appendGeneratedLevels(LEVELS);

function appendGeneratedLevels(levels) {
  for (let number = GENERATED_FIRST_LEVEL; number <= GENERATED_LAST_LEVEL; number++) {
    levels.push(createGeneratedLevel(number));
  }
}

function createGeneratedLevel(number) {
  const step = number - GENERATED_FIRST_LEVEL;
  const t = step / (GENERATED_LAST_LEVEL - GENERATED_FIRST_LEVEL);
  const random = createRandom(number * 7919);
  const template = LEVEL_TEMPLATES[step % LEVEL_TEMPLATES.length];
  const challenges = pickChallenges(t, random);
  const small = challenges.indexOf('small') >= 0;
  const ordered = challenges.indexOf('ordered') >= 0;
  const groups = [];
  const pieces = {};

  template.types.forEach(function (type) {
    addTypeGroups(groups, pieces, type, t, random);
  });

  if (small) {
    SMALL_HOLE_TRAPS.forEach(function (type) {
      if (template.types.indexOf(type) < 0) {
        addTypeGroups(groups, pieces, type, t * 0.5, random);
      }
    });
  }

  if (challenges.indexOf('bombs') >= 0) {
    addBombGroups(groups, t, random);
  }

  const level = {
    name: 'Level ' + number,
    theme: template.names[Math.floor(step / LEVEL_TEMPLATES.length)],
    seed: number,
    floor: template.floor,
    size: [round(3 + t * 0.5), round(3.5 + t)],
    growth: round(0.05 - t * 0.015, 3),
    groups: groups,
    goals: createGoals(template.types, pieces, t, small, ordered, random)
  };

  if (random() < TINT_CHANCE) {
    level.tint = template.tint;
  }
  challenges.forEach(function (challenge) {
    if (challenge === 'small') {
      level.maxSize = SMALL_HOLE_SIZE;
    } else {
      level[challenge] = true;
    }
  });

  return level;
}

function pickChallenges(t, random) {
  const highest = Math.min(CHALLENGE_SETS.length, 4 + Math.round(t * (CHALLENGE_SETS.length - 4)));
  const lowest = Math.floor(t * 6);
  return CHALLENGE_SETS[lowest + Math.floor(random() * (highest - lowest))];
}

function addTypeGroups(groups, pieces, type, t, random) {
  if (STACK_TYPES.indexOf(type) >= 0) {
    const height = 6 + Math.round(t * 8);
    const repeat = 3 + Math.round(t * 4);
    groups.push({ type: type, pattern: 'tower', count: height, repeat: repeat });
    pieces[type] = (pieces[type] || 0) + height * repeat;
  } else if (SHORT_STACK_TYPES.indexOf(type) >= 0) {
    const repeat = 5 + Math.round(t * 7);
    groups.push({ type: type, pattern: 'tower', count: 3, repeat: repeat });
    pieces[type] = (pieces[type] || 0) + 3 * repeat;
  } else if (BIG_TYPES.indexOf(type) >= 0) {
    const count = 6 + Math.round(t * 8);
    groups.push({ type: type, pattern: 'scatter', count: count });
    pieces[type] = (pieces[type] || 0) + count;
  } else {
    const count = 30 + Math.round(t * 50);
    const pattern = SPREAD_PATTERNS[Math.floor(random() * SPREAD_PATTERNS.length)];
    groups.push({ type: type, pattern: pattern, count: count, cols: 10 });
    groups.push({ type: type, pattern: 'scatter', count: Math.round(count / 3) });
    pieces[type] = (pieces[type] || 0) + count + Math.round(count / 3);
  }
}

function addBombGroups(groups, t, random) {
  const total = 25 + Math.round(t * 100);
  const pattern = random() < 0.5 ? 'grid' : 'ring';
  groups.push({ type: 'bomb', pattern: pattern, count: Math.round(total * 0.3), cols: 6 });
  groups.push({ type: 'bomb', pattern: 'scatter', count: Math.round(total * 0.7) });
}

function createGoals(types, pieces, t, small, ordered, random) {
  const allowed = types.filter(function (type) {
    return !small || SMALL_HOLE_TRAPS.indexOf(type) < 0;
  });
  const count = Math.min(allowed.length, 3 + (t > 0.5 ? 1 : 0));
  const share = ordered ? 0.85 + t * 0.1 : 0.9 + t * 0.1;
  const chosen = shuffle(allowed.slice(), random).slice(0, count);
  if (ordered) {
    // Small objects come first, so the hole can always grow enough for the next goal.
    chosen.sort(function (first, second) {
      return getSmallestSize(first) - getSmallestSize(second);
    });
  }
  const goals = {};

  chosen.forEach(function (type) {
    goals[type] = Math.max(1, Math.floor(pieces[type] * share));
  });
  return goals;
}

function getSmallestSize(type) {
  return getObjectDefinition(type).sizes[0] * OBJECT_HALF_WIDTHS[type];
}

function round(value, digits) {
  const factor = Math.pow(10, digits || 2);
  return Math.round(value * factor) / factor;
}