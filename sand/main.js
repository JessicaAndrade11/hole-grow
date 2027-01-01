(function () {
  const FRAME_COLOR = '#FFFFFF';
  const FRAME_SHADOW = 'rgba(59, 46, 90, 0.14)';
  const ROAD_COLOR = '#D9D2E6';
  const ROAD_LINE = 'rgba(255, 255, 255, 0.8)';
  const SLOT_COLOR = 'rgba(255, 255, 255, 0.45)';
  const LOT_COLOR = 'rgba(255, 255, 255, 0.4)';
  const CLOUD_COLOR = 'rgba(255, 255, 255, 0.75)';
  const SMOKE_COLOR = '255, 255, 255';
  const PLUS_COLOR = '#62C77A';
  const PLUS_TEXT = '#FFFFFF';
  const THEMES = {
    beach: { sky: '#BDE6FF', skyLow: '#E4F5FF', ground: '#FFE9C4', frame: '#F6C98B', deco: 'sun' },
    meadow: { sky: '#C6ECFF', skyLow: '#EAF8FF', ground: '#DDF2CC', frame: '#A9DB8F', deco: 'cloud' },
    candy: { sky: '#FFD3E4', skyLow: '#FFEFF5', ground: '#FBE6F0', frame: '#FFA9C6', deco: 'heart' },
    sunny: { sky: '#FFE79E', skyLow: '#FFF6D6', ground: '#FFEBD3', frame: '#FFC65C', deco: 'sun' },
    night: { sky: '#B9B2EC', skyLow: '#DCD7F7', ground: '#E6E0F3', frame: '#A99BE6', deco: 'star' }
  };
  const PICTURE_THEMES = {
    heart: 'candy',
    sun: 'sunny',
    flower: 'meadow',
    cat: 'night',
    house: 'meadow',
    mushroom: 'meadow',
    cake: 'candy',
    boat: 'beach',
    rainbow: 'sunny',
    fish: 'beach',
    tree: 'meadow',
    icecream: 'candy',
    butterfly: 'meadow',
    castle: 'night'
  };
  const TEXT_COLOR = '#3B2E5A';
  const TEXT_OUTLINE = '#FFFFFF';
  const MYSTERY_COLOR = '#B8AFC6';
  const ROOF_SYMBOLS = { [SAND_PALETTE.sky]: 'circle', [SAND_PALETTE.mint]: 'diamond' };
  const LABEL_FONT = '800 16px ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
  const PERCENT_FONT = '800 12px ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
  const MARGIN = 14;
  const FRAME_PAD = 10;
  const HUD_HEIGHT = 56;
  const ROAD_HEIGHT = 60;
  const BOOSTER_HEIGHT = 96;
  const MAX_PICTURE_SHARE = 0.3;
  const CAR_GAP = 4;
  const COLLECT_RATE = 160;
  const COLLECT_REACH = 0.04;
  const ROAD_POSITIONS = 6;
  const ROAD_SPEED = 60;
  const FAST_ROAD_FACTOR = 6;
  const ROAD_START = 44;
  const SPAWN_TOLERANCE = 1;
  const ROAD_MARGIN = 70;
  const LEAVE_SPEED = 420;
  const CARGO_GLOW_TIME = 0.22;
  const SAND_FALL_RATE = 30;
  const MAX_SAND_STEPS_PER_FRAME = 2;
  const DRIVE_SPEED = 22;
  const FLY_TIME = 0.35;
  const LIFT_TIME = 0.6;
  const BUMP_TIME = 0.35;
  const BLOCKER_FLASH_TIME = 0.55;
  const SHAKE_TIME = 0.35;
  const STUCK_LIMIT = 1.2;
  const TRICKLE_LIMIT = 40;
  const COMPLETE_DELAY = 0.8;
  const PARTICLE_TIME = 0.45;
  const MAX_PARTICLES = 240;
  const PARTICLE_SPREAD = 10;
  const PARTICLE_CURVE = 18;
  const PUFF_INTERVAL = 0.03;
  const PUFF_TIME = 0.55;
  const MAX_PUFFS = 120;
  const PLUS_RADIUS = 12;
  const PLUS_OFFSET = 42;
  const PLUS_HIT = 22;
  const TOAST_TIME = 1.6;
  const MAX_FRAME_TIME = 0.05;
  const RESIZE_SETTLE_TIME = 300;
  const BOOSTER_COUNT = 1;

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const view = { width: 0, height: 0, ratio: 1 };
  const layout = {};
  const completedLevels = loadSandProgress(SAND_LEVEL_COUNT);
  const ui = {
    start: document.getElementById('start-screen'),
    levels: document.getElementById('levels-screen'),
    levelList: document.getElementById('level-list'),
    hud: document.getElementById('sand-hud'),
    title: document.getElementById('sand-title'),
    boosters: document.getElementById('boosters'),
    toast: document.getElementById('toast'),
    pause: document.getElementById('pause'),
    rotate: document.getElementById('rotate'),
    lost: document.getElementById('lost'),
    complete: document.getElementById('complete'),
    completeTitle: document.getElementById('complete-title'),
    next: document.getElementById('next'),
    lostSlot: document.getElementById('lost-slot')
  };
  const boosterButtons = {
    shuffle: document.getElementById('booster-shuffle'),
    lift: document.getElementById('booster-lift'),
    slot: document.getElementById('booster-slot')
  };

  let state = 'menu';
  let levelIndex = 0;
  let level = null;
  let roofSymbols = [];
  let grid = null;
  let painter = null;
  let cars = [];
  let slots = [];
  let roadCapacity = 0;
  let roadOffset = 0;
  let roadSpeed = 0;
  let occupancy = new Int16Array(LOT_COLS * LOT_ROWS).fill(-1);
  let particles = [];
  let puffs = [];
  let theme = THEMES.meadow;
  let boosters = {};
  let liftMode = false;
  let stuckTime = 0;
  let collectedThisFrame = 0;
  let windowTime = 0;
  let windowCollected = 0;
  let sandFallBudget = 0;
  let completeTimer = 0;
  let toastTimer = 0;
  let lastTime = 0;
  let resizeTimer = 0;

  bindClick('play', showLevels);
  bindClick('home', goHome);
  bindClick('levels-back', showStart);
  bindClick('pause-button', pause);
  bindClick('resume', resume);
  bindClick('restart', restartLevel);
  bindClick('pause-levels', showLevels);
  bindClick('pause-home', goHome);
  bindClick('retry', restartLevel);
  bindClick('lost-levels', showLevels);
  bindClick('next', nextLevel);
  bindClick('replay', restartLevel);
  bindClick('complete-levels', showLevels);
  bindClick('booster-shuffle', useShuffle);
  bindClick('booster-lift', toggleLift);
  bindClick('booster-slot', useExtraSlot);
  bindClick('lost-slot', continueWithSlot);
  document.querySelectorAll('.version').forEach(function (label) {
    label.textContent = 'Version ' + APP_VERSION;
  });

  window.addEventListener('resize', scheduleResize);
  window.addEventListener('orientationchange', scheduleResize);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', scheduleResize);
  }
  document.addEventListener('gesturestart', preventDefault);
  document.addEventListener('visibilitychange', pauseWhenHidden);
  canvas.addEventListener('pointerdown', tap);

  resize();
  showStart();
  requestAnimationFrame(frame);

  function scheduleResize() {
    resize();
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, RESIZE_SETTLE_TIME);
  }

  function resize() {
    window.scrollTo(0, 0);

    const rect = canvas.getBoundingClientRect();
    view.ratio = window.devicePixelRatio || 1;
    view.width = rect.width;
    view.height = rect.height;
    canvas.width = Math.round(view.width * view.ratio);
    canvas.height = Math.round(view.height * view.ratio);
    computeLayout();

    const landscape = view.width > view.height;
    ui.rotate.classList.toggle('hidden', !landscape);
    if (landscape) {
      pause();
    }
  }

  function computeLayout() {
    const width = view.width;
    const height = view.height;
    const safeTop = document.getElementById('safe-top').getBoundingClientRect().top;
    const safeBottom = height - document.getElementById('safe-bottom').getBoundingClientRect().top;
    let pictureWidth = width - (MARGIN + FRAME_PAD) * 2;
    let pictureHeight = pictureWidth * SAND_ROWS / SAND_COLS;

    if (pictureHeight > height * MAX_PICTURE_SHARE) {
      pictureHeight = height * MAX_PICTURE_SHARE;
      pictureWidth = pictureHeight * SAND_COLS / SAND_ROWS;
    }

    layout.frame = {
      x: (width - pictureWidth) / 2 - FRAME_PAD,
      y: safeTop + HUD_HEIGHT,
      w: pictureWidth + FRAME_PAD * 2,
      h: pictureHeight + FRAME_PAD * 2
    };
    layout.picture = {
      x: layout.frame.x + FRAME_PAD,
      y: layout.frame.y + FRAME_PAD,
      w: pictureWidth,
      h: pictureHeight
    };
    layout.road = { y: layout.frame.y + layout.frame.h + 12, h: ROAD_HEIGHT };
    layout.labelY = layout.road.y + layout.road.h + 16;
    layout.plus = { x: width / 2 + PLUS_OFFSET, y: layout.labelY };

    const lotTop = layout.labelY + 16;
    const lotBottom = height - safeBottom - BOOSTER_HEIGHT;
    const cell = Math.max(8, Math.min((width - MARGIN * 2) / LOT_COLS, (lotBottom - lotTop) / LOT_ROWS));
    layout.lot = {
      x: (width - cell * LOT_COLS) / 2,
      y: lotTop + Math.max(0, (lotBottom - lotTop - cell * LOT_ROWS) / 2),
      cell: cell
    };
  }

  function showStart() {
    state = 'menu';
    showOnly(ui.start);
  }

  function showLevels() {
    state = 'menu';
    ui.levelList.replaceChildren();

    for (let index = 0; index < SAND_LEVEL_COUNT; index++) {
      const unlocked = index === 0 || completedLevels.has(index - 1);
      const done = completedLevels.has(index);
      const item = document.createElement('li');
      const card = document.createElement('button');
      const name = document.createElement('span');
      const theme = document.createElement('span');
      const status = document.createElement('span');

      card.type = 'button';
      card.className = 'level-card';
      card.classList.toggle('done', done);
      card.disabled = !unlocked;
      name.className = 'level-name';
      name.textContent = 'Level ' + (index + 1);
      theme.className = 'level-theme';
      theme.textContent = getSandLevelLabels(index);
      status.className = 'level-status';
      status.textContent = done ? '✔' : unlocked ? '▶' : '🔒';
      card.append(name, theme, status);
      card.addEventListener('click', startLevel.bind(null, index));
      item.append(card);
      ui.levelList.append(item);
    }

    showOnly(ui.levels);

    const nextCard = ui.levelList.querySelector('.level-card:not(.done):not(:disabled)');
    if (nextCard) {
      nextCard.scrollIntoView({ block: 'center' });
    }
  }

  function showOnly(element) {
    [ui.start, ui.levels].forEach(function (screen) {
      screen.classList.toggle('hidden', screen !== element);
    });
    const playing = element === null;
    ui.hud.classList.toggle('hidden', !playing);
    ui.boosters.classList.toggle('hidden', !playing);
    hideOverlays();
  }

  function hideOverlays() {
    ui.pause.classList.add('hidden');
    ui.lost.classList.add('hidden');
    ui.complete.classList.add('hidden');
  }

  function goHome() {
    window.location.href = 'index.html';
  }

  function nextLevel() {
    startLevel(Math.min(levelIndex + 1, SAND_LEVEL_COUNT - 1));
  }

  function restartLevel() {
    startLevel(levelIndex);
  }

  function pause() {
    if (state === 'playing') {
      state = 'paused';
      ui.pause.classList.remove('hidden');
    }
  }

  function resume() {
    if (state === 'paused') {
      state = 'playing';
      lastTime = 0;
      hideOverlays();
    }
  }

  function pauseWhenHidden() {
    if (document.hidden) {
      pause();
    }
  }

  function startLevel(index) {
    levelIndex = index;
    level = buildSandLevel(index);
    roofSymbols = level.colors.includes(SAND_PALETTE.sky) && level.colors.includes(SAND_PALETTE.mint)
      ? level.colors.map(function (color) { return ROOF_SYMBOLS[color]; })
      : [];
    grid = new SandGrid(level);
    painter = new SandPainter(level.colors);
    cars = level.cars.map(function (car) {
      return Object.assign({}, car, { state: 'parked', filled: 0, budget: 0, anim: null, slot: -1, blockerFlash: 0 });
    });
    slots = new Array(ROAD_POSITIONS).fill(null);
    roadCapacity = level.slots;
    roadOffset = 0;
    particles = [];
    puffs = [];
    theme = THEMES[PICTURE_THEMES[level.picture]] || THEMES.meadow;
    boosters = { shuffle: BOOSTER_COUNT, lift: BOOSTER_COUNT, slot: BOOSTER_COUNT };
    liftMode = false;
    stuckTime = 0;
    windowTime = 0;
    windowCollected = 0;
    completeTimer = 0;
    lastTime = 0;
    rebuildOccupancy();

    ui.title.textContent = level.name;
    revealFreeCars();
    state = 'playing';
    showOnly(null);
    updateBoosters();
  }

  function rebuildOccupancy() {
    occupancy.fill(-1);
    cars.forEach(function (car) {
      if (car.state === 'parked') {
        markCar(occupancy, car, car.id);
      }
    });
  }

  function tap(event) {
    if (state !== 'playing') {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const lot = layout.lot;
    const pointX = event.clientX - rect.left;
    const pointY = event.clientY - rect.top;
    if (boosters.slot > 0 && Math.hypot(pointX - layout.plus.x, pointY - layout.plus.y) <= PLUS_HIT) {
      useExtraSlot();
      return;
    }
    const column = Math.floor((pointX - lot.x) / lot.cell);
    const row = Math.floor((pointY - lot.y) / lot.cell);
    if (column < 0 || column >= LOT_COLS || row < 0 || row >= LOT_ROWS) {
      return;
    }
    const owner = occupancy[row * LOT_COLS + column];
    if (owner < 0) {
      return;
    }
    tapCar(cars[owner]);
  }

  function getUsedSlots() {
    return slots.filter(function (car) {
      return car !== null;
    }).length;
  }

  function findFreeSlot() {
    if (getUsedSlots() >= roadCapacity) {
      return -1;
    }
    return slots.indexOf(null);
  }

  function getSlotX(slot) {
    return slots[slot] ? slots[slot].roadX : 0;
  }

  function getCarSpacing() {
    return (view.width + ROAD_MARGIN * 2) / ROAD_POSITIONS;
  }

  function getSpawnX(start, self) {
    const spacing = getCarSpacing();
    let x = start;
    let changed = true;
    while (changed) {
      changed = false;
      slots.forEach(function (car) {
        if (car && car !== self && car.state !== 'leaving' && Math.abs(car.roadX - x) < spacing - SPAWN_TOLERANCE) {
          x = car.roadX - spacing;
          changed = true;
        }
      });
    }
    return x;
  }

  function getRoadSpeed() {
    const nothingParked = cars.every(function (car) {
      return car.state !== 'parked';
    });
    return nothingParked ? ROAD_SPEED * FAST_ROAD_FACTOR : ROAD_SPEED;
  }

  function moveRoadCars(dt, speed) {
    const spacing = getCarSpacing();
    const queue = slots.filter(function (car) {
      return car && (car.state === 'road' || car.state === 'moving');
    }).sort(function (first, second) {
      return second.roadX - first.roadX;
    });

    queue.forEach(function (car, index) {
      if (car.state !== 'road') {
        return;
      }
      const ahead = queue[index - 1];
      let x = car.roadX + speed * dt;
      if (ahead) {
        x = Math.min(x, ahead.roadX - spacing);
      }
      car.roadX = Math.max(car.roadX, x);
    });

    queue.forEach(function (car) {
      if (car.state === 'road' && car.roadX > view.width + ROAD_MARGIN) {
        car.roadX = getSpawnX(-ROAD_MARGIN, car);
      }
    });
  }

  function tapCar(car) {
    if (car.anim) {
      return;
    }
    const freeSlot = findFreeSlot();

    if (liftMode) {
      if (freeSlot < 0) {
        showToast('Road is full!');
        return;
      }
      liftMode = false;
      boosters.lift--;
      sendToRoad(car, freeSlot, 'lift');
      updateBoosters();
      return;
    }

    const blocker = findBlockingCar(occupancy, car);
    if (blocker >= 0) {
      car.anim = { type: 'bump', t: 0 };
      cars[blocker].blockerFlash = BLOCKER_FLASH_TIME;
      return;
    }

    if (freeSlot < 0) {
      car.anim = { type: 'shake', t: 0 };
      showToast('Road is full!');
      return;
    }

    sendToRoad(car, freeSlot, 'drive');
  }

  function sendToRoad(car, slot, mode) {
    car.roadX = getSpawnX(ROAD_START);
    slots[slot] = car;
    car.slot = slot;
    car.state = 'moving';
    car.anim = { type: mode, t: 0, travel: getExitDistance(car) };
    rebuildOccupancy();
  }

  function useShuffle() {
    if (state !== 'playing' || boosters.shuffle <= 0) {
      return;
    }
    const groups = {};
    cars.forEach(function (car) {
      if (car.state === 'parked') {
        (groups[car.size] = groups[car.size] || []).push(car);
      }
    });
    Object.keys(groups).forEach(function (size) {
      const group = groups[size];
      const loads = shuffleItems(group.map(function (car) {
        return { color: car.color, capacity: car.capacity };
      }), Math.random);
      group.forEach(function (car, index) {
        car.color = loads[index].color;
        car.capacity = loads[index].capacity;
      });
    });
    boosters.shuffle--;
    stuckTime = 0;
    showToast('Shuffled!');
    updateBoosters();
  }

  function toggleLift() {
    if (state !== 'playing' || boosters.lift <= 0) {
      return;
    }
    liftMode = !liftMode;
    if (liftMode) {
      showToast('Tap a car to lift it');
    }
    updateBoosters();
  }

  function useExtraSlot() {
    if (state !== 'playing' || boosters.slot <= 0) {
      return;
    }
    roadCapacity = Math.min(ROAD_POSITIONS, roadCapacity + 1);
    boosters.slot--;
    stuckTime = 0;
    updateBoosters();
  }

  function updateBoosters() {
    Object.keys(boosterButtons).forEach(function (name) {
      const button = boosterButtons[name];
      button.disabled = boosters[name] <= 0;
      button.classList.toggle('active', name === 'lift' && liftMode);
      button.querySelector('.booster-count').textContent = String(boosters[name]);
    });
  }

  function showToast(text) {
    ui.toast.textContent = text;
    ui.toast.classList.remove('hidden');
    toastTimer = TOAST_TIME;
  }

  function frame(time) {
    const dt = lastTime === 0 ? 0 : Math.min(MAX_FRAME_TIME, (time - lastTime) / 1000);
    lastTime = time;

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) {
        ui.toast.classList.add('hidden');
      }
    }
    if (state === 'playing' || state === 'complete') {
      update(dt);
    }
    if (state !== 'menu') {
      render();
    }

    requestAnimationFrame(frame);
  }

  function update(dt) {
    sandFallBudget = Math.min(sandFallBudget + SAND_FALL_RATE * dt, MAX_SAND_STEPS_PER_FRAME);
    while (sandFallBudget >= 1) {
      grid.step();
      sandFallBudget--;
    }
    revealFreeCars();
    roadSpeed = getRoadSpeed();
    roadOffset += roadSpeed * dt;
    moveRoadCars(dt, roadSpeed);
    cars.forEach(function (car) {
      updateCar(car, dt);
    });
    collectSand(dt);
    updateParticles(dt);
    updatePuffs(dt);

    if (state === 'playing') {
      checkLevelEnd(dt);
    } else if (completeTimer > 0) {
      completeTimer -= dt;
      if (completeTimer <= 0) {
        const last = levelIndex === SAND_LEVEL_COUNT - 1;
        ui.completeTitle.textContent = last ? 'All Levels Complete!' : 'Level Complete!';
        ui.next.classList.toggle('hidden', last);
        ui.complete.classList.remove('hidden');
      }
    }
  }

  function updateCar(car, dt) {
    car.blockerFlash = Math.max(0, car.blockerFlash - dt);
    const anim = car.anim;
    if (!anim) {
      return;
    }
    anim.t += dt;
    if (car.state === 'moving') {
      addPuffs(car, dt);
    }

    if (anim.type === 'bump' && anim.t >= BUMP_TIME) {
      car.anim = null;
    } else if (anim.type === 'shake' && anim.t >= SHAKE_TIME) {
      car.anim = null;
    } else if (anim.type === 'drive' && anim.t >= anim.travel / DRIVE_SPEED + FLY_TIME) {
      arriveOnRoad(car);
    } else if (anim.type === 'lift' && anim.t >= LIFT_TIME) {
      arriveOnRoad(car);
    } else if (anim.type === 'leaving' && anim.x + LEAVE_SPEED * anim.t > view.width + ROAD_MARGIN) {
      slots[car.slot] = null;
      car.state = 'gone';
      car.anim = null;
    }
  }

  function arriveOnRoad(car) {
    car.state = 'road';
    car.anim = null;
  }

  function collectSand(dt) {
    const before = grid.remaining;
    slots.forEach(function (car) {
      if (!car || car.state !== 'road') {
        return;
      }
      car.budget += COLLECT_RATE * dt;
      const picture = layout.picture;
      const column = Math.floor((getSlotX(car.slot) - picture.x) / picture.w * SAND_COLS);
      const reach = Math.round(SAND_COLS * COLLECT_REACH);
      const matches = car.budget >= 1 ? grid.findBottomNear(car.color, column, reach) : [];

      while (car.budget >= 1 && car.filled < car.capacity && matches.length > 0) {
        const pick = Math.floor(Math.random() * matches.length);
        const cell = matches[pick];
        matches.splice(pick, 1);
        addParticle(cell, car);
        grid.take(cell);
        car.filled++;
        car.budget--;
      }
      if (matches.length === 0) {
        car.budget = Math.min(car.budget, 1);
      }
      if (car.filled >= car.capacity) {
        car.state = 'leaving';
        car.anim = { type: 'leaving', t: 0, x: getSlotX(car.slot) };
      }
    });
    collectedThisFrame = before - grid.remaining;
  }

  function addParticle(cell, car) {
    if (particles.length >= MAX_PARTICLES) {
      return;
    }
    const picture = layout.picture;
    particles.push({
      x: picture.x + (cell % SAND_COLS + 0.5) * picture.w / SAND_COLS,
      y: picture.y + (Math.floor(cell / SAND_COLS) + 0.5) * picture.h / SAND_ROWS,
      color: level.colors[car.color],
      car: car,
      spread: (Math.random() - 0.5) * PARTICLE_SPREAD,
      curve: (Math.random() - 0.5) * PARTICLE_CURVE,
      scale: 1 + Math.random() * 0.8,
      t: 0
    });
  }

  function addPuffs(car, dt) {
    car.puffTime = (car.puffTime || 0) + dt;
    if (car.puffTime < PUFF_INTERVAL || puffs.length >= MAX_PUFFS) {
      return;
    }
    car.puffTime = 0;
    const shape = getMovingShape(car);
    puffs.push({
      x: shape.x - Math.cos(shape.angle) * shape.length / 2 + (Math.random() - 0.5) * 4,
      y: shape.y - Math.sin(shape.angle) * shape.length / 2 + (Math.random() - 0.5) * 4,
      r: shape.width * (0.22 + Math.random() * 0.12),
      t: 0
    });
  }

  function updatePuffs(dt) {
    puffs.forEach(function (puff) {
      puff.t += dt;
    });
    puffs = puffs.filter(function (puff) {
      return puff.t < PUFF_TIME;
    });
  }

  function updateParticles(dt) {
    particles.forEach(function (particle) {
      particle.t += dt;
    });
    particles = particles.filter(function (particle) {
      return particle.t < PARTICLE_TIME;
    });
  }

  function checkLevelEnd(dt) {
    if (grid.remaining === 0 && cars.every(function (car) {
      return car.state === 'gone';
    })) {
      state = 'complete';
      completeTimer = COMPLETE_DELAY;
      liftMode = false;
      completedLevels.add(levelIndex);
      saveSandProgress(completedLevels);
      return;
    }

    const roadCars = slots.filter(function (car) {
      return car !== null;
    });
    const full = roadCars.length >= roadCapacity && roadCars.every(function (car) {
      return car.state === 'road';
    });
    const noSandLeft = roadCars.every(function (car) {
      return grid.findBottom(car.color).length === 0;
    });
    stuckTime = full && noSandLeft && grid.settled ? stuckTime + dt : 0;

    if (full) {
      windowTime += dt;
      windowCollected += collectedThisFrame;
    } else {
      windowTime = 0;
      windowCollected = 0;
    }

    const lapTime = (view.width + ROAD_MARGIN * 2) / roadSpeed;
    const trickling = windowTime >= lapTime && windowCollected < TRICKLE_LIMIT;
    if (windowTime >= lapTime && !trickling) {
      windowTime = 0;
      windowCollected = 0;
    }
    if (stuckTime < STUCK_LIMIT && !trickling) {
      return;
    }
    windowTime = 0;
    windowCollected = 0;
    state = 'lost';
    liftMode = false;
    stuckTime = 0;
    ui.lostSlot.classList.toggle('hidden', boosters.slot <= 0);
    ui.lost.classList.remove('hidden');
    updateBoosters();
  }

  function continueWithSlot() {
    if (state !== 'lost' || boosters.slot <= 0) {
      return;
    }
    state = 'playing';
    lastTime = 0;
    hideOverlays();
    useExtraSlot();
  }

  function render() {
    ctx.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
    drawBackground();
    drawPicture();
    drawRoad();
    drawLot();
    cars.forEach(function (car) {
      if (car.state === 'parked') {
        drawParkedCar(car);
      }
    });
    drawPuffs();
    cars.forEach(function (car) {
      if (car.state === 'moving') {
        drawMovingCar(car);
      } else if (car.state === 'road' || car.state === 'leaving') {
        drawRoadCar(car);
      }
    });
    drawParticles();
  }

  function drawBackground() {
    const skyBottom = layout.road.y;
    const sky = ctx.createLinearGradient(0, 0, 0, skyBottom);
    sky.addColorStop(0, theme.sky);
    sky.addColorStop(1, theme.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, view.width, skyBottom);
    ctx.fillStyle = theme.ground;
    ctx.fillRect(0, skyBottom, view.width, view.height - skyBottom);

    const top = layout.frame.y;
    if (theme.deco === 'sun') {
      ctx.fillStyle = 'rgba(255, 214, 90, 0.85)';
      ctx.beginPath();
      ctx.arc(view.width * 0.12, top - 22, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    if (theme.deco === 'star') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      [[0.08, -30], [0.22, -14], [0.78, -34], [0.9, -16], [0.62, -40]].forEach(function (star) {
        drawStar(view.width * star[0], top + star[1], 4);
      });
      return;
    }
    if (theme.deco === 'heart') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      [[0.1, -24], [0.86, -32], [0.74, -14]].forEach(function (heart) {
        drawHeart(view.width * heart[0], top + heart[1], 7);
      });
      return;
    }
    ctx.fillStyle = CLOUD_COLOR;
    [[0.3, -30, 1], [0.8, -20, 0.8]].forEach(function (cloud) {
      drawCloud(view.width * cloud[0], top + cloud[1], 14 * cloud[2]);
    });
  }

  function drawCloud(x, y, size) {
    ctx.beginPath();
    ctx.arc(x - size, y + size * 0.2, size * 0.7, 0, Math.PI * 2);
    ctx.arc(x, y - size * 0.1, size, 0, Math.PI * 2);
    ctx.arc(x + size, y + size * 0.2, size * 0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawStar(x, y, size) {
    ctx.beginPath();
    for (let point = 0; point < 8; point++) {
      const radius = point % 2 === 0 ? size : size * 0.4;
      const angle = point * Math.PI / 4 - Math.PI / 2;
      ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawHeart(x, y, size) {
    ctx.beginPath();
    ctx.moveTo(x, y + size * 0.9);
    ctx.bezierCurveTo(x - size * 1.4, y - size * 0.1, x - size * 0.6, y - size * 1.1, x, y - size * 0.35);
    ctx.bezierCurveTo(x + size * 0.6, y - size * 1.1, x + size * 1.4, y - size * 0.1, x, y + size * 0.9);
    ctx.fill();
  }

  function drawPicture() {
    const frameBox = layout.frame;
    const picture = layout.picture;

    ctx.fillStyle = FRAME_SHADOW;
    ctx.beginPath();
    ctx.roundRect(frameBox.x, frameBox.y + 4, frameBox.w, frameBox.h, 22);
    ctx.fill();
    ctx.fillStyle = theme.frame;
    ctx.beginPath();
    ctx.roundRect(frameBox.x, frameBox.y, frameBox.w, frameBox.h, 22);
    ctx.fill();
    ctx.fillStyle = FRAME_COLOR;
    ctx.beginPath();
    ctx.roundRect(frameBox.x + 4, frameBox.y + 4, frameBox.w - 8, frameBox.h - 8, 18);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(picture.x, picture.y, picture.w, picture.h, 14);
    ctx.clip();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(painter.paint(grid), picture.x, picture.y, picture.w, picture.h);
    ctx.restore();
  }

  function drawRoad() {
    const road = layout.road;
    const dash = 26;

    ctx.fillStyle = ROAD_COLOR;
    ctx.fillRect(0, road.y, view.width, road.h);

    ctx.strokeStyle = ROAD_LINE;
    ctx.lineWidth = 3;
    ctx.setLineDash([14, dash - 14]);
    ctx.lineDashOffset = -(roadOffset % dash);
    ctx.beginPath();
    ctx.moveTo(0, road.y + road.h - 8);
    ctx.lineTo(view.width, road.y + road.h - 8);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;

    ctx.fillStyle = SLOT_COLOR;
    ctx.fillRect(0, road.y, view.width, 3);

    drawText(getUsedSlots() + ' / ' + roadCapacity, view.width / 2, layout.labelY, LABEL_FONT);
    if (boosters.slot > 0) {
      drawPlus();
    }
  }

  function drawPlus() {
    const plus = layout.plus;
    ctx.fillStyle = PLUS_COLOR;
    ctx.beginPath();
    ctx.arc(plus.x, plus.y, PLUS_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PLUS_TEXT;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(plus.x - PLUS_RADIUS * 0.45, plus.y);
    ctx.lineTo(plus.x + PLUS_RADIUS * 0.45, plus.y);
    ctx.moveTo(plus.x, plus.y - PLUS_RADIUS * 0.45);
    ctx.lineTo(plus.x, plus.y + PLUS_RADIUS * 0.45);
    ctx.stroke();
    ctx.lineCap = 'butt';
  }

  function drawLot() {
    const lot = layout.lot;
    ctx.fillStyle = LOT_COLOR;
    ctx.beginPath();
    ctx.roundRect(lot.x - 6, lot.y - 6, lot.cell * LOT_COLS + 12, lot.cell * LOT_ROWS + 12, 18);
    ctx.fill();
  }

  function drawParkedCar(car) {
    const shape = getParkedShape(car);
    const vector = DIRECTION_VECTORS[car.dir];
    const anim = car.anim;
    let offset = 0;

    if (anim && anim.type === 'bump') {
      const distance = Math.min(CAR_GAP, layout.lot.cell * 0.18);
      offset = Math.sin(Math.PI * anim.t / BUMP_TIME) * distance;
    } else if (anim && anim.type === 'shake') {
      offset = Math.sin(anim.t / SHAKE_TIME * Math.PI * 6) * layout.lot.cell * 0.12;
    }

    shape.x += vector[0] * offset;
    shape.y += vector[1] * offset;
    shape.arrow = true;
    const hidden = isHidden(car);
    shape.color = hidden ? MYSTERY_COLOR : level.colors[car.color];
    shape.roofSymbol = hidden ? undefined : roofSymbols[car.color];
    shape.flash = Math.sin(2 * Math.PI * car.blockerFlash / BLOCKER_FLASH_TIME) ** 2;
    drawVehicle(ctx, shape);
    if (hidden) {
      drawText('?', shape.x, shape.y, LABEL_FONT);
    }
  }

  function isHidden(car) {
    return car.mystery && !car.revealed;
  }

  function revealFreeCars() {
    cars.forEach(function (car) {
      if (car.state === 'parked' && isHidden(car) && findBlockingCar(occupancy, car) === -1) {
        car.revealed = true;
      }
    });
  }

  function drawMovingCar(car) {
    const shape = getMovingShape(car);
    shape.arrow = true;
    shape.color = level.colors[car.color];
    shape.roofSymbol = roofSymbols[car.color];
    drawVehicle(ctx, shape);
  }

  function getMovingShape(car) {
    const anim = car.anim;
    const start = getParkedShape(car);
    const target = getRoadShape(car);
    const vector = DIRECTION_VECTORS[car.dir];
    let shape;

    if (anim.type === 'lift') {
      const progress = ease(Math.min(1, anim.t / LIFT_TIME));
      shape = blendShapes(start, target, progress);
      const lift = 1 + Math.sin(Math.PI * progress) * 0.35;
      shape.length *= lift;
      shape.width *= lift;
    } else {
      const driveTime = anim.travel / DRIVE_SPEED;
      const exitX = start.x + vector[0] * anim.travel * layout.lot.cell;
      const exitY = start.y + vector[1] * anim.travel * layout.lot.cell;
      if (anim.t < driveTime) {
        const progress = anim.t / driveTime;
        shape = Object.assign({}, start, {
          x: start.x + (exitX - start.x) * progress,
          y: start.y + (exitY - start.y) * progress
        });
      } else {
        const progress = ease(Math.min(1, (anim.t - driveTime) / FLY_TIME));
        shape = blendShapes(Object.assign({}, start, { x: exitX, y: exitY }), target, progress);
      }
    }
    return shape;
  }

  function drawRoadCar(car) {
    const shape = getRoadShape(car);
    const done = car.state === 'leaving';

    shape.color = level.colors[car.color];
    shape.roofSymbol = roofSymbols[car.color];
    shape.fill = car.filled / car.capacity;
    if (done) {
      shape.cargoGlow = Math.max(0, 1 - car.anim.t / CARGO_GLOW_TIME);
    }
    drawVehicle(ctx, shape);

    const label = done ? '✔' : Math.floor(shape.fill * 100) + '%';
    drawText(label, shape.x, shape.y + shape.width / 2 + 9, PERCENT_FONT);
  }

  function getParkedShape(car) {
    const lot = layout.lot;
    const size = getCarSize(car);
    return {
      x: lot.x + (car.x + size.width / 2) * lot.cell,
      y: lot.y + (car.y + size.height / 2) * lot.cell,
      length: car.len * lot.cell - CAR_GAP,
      width: lot.cell - CAR_GAP,
      angle: DIRECTION_ANGLES[car.dir],
      size: car.size
    };
  }

  function getCarRoadX(car) {
    if (car.state === 'leaving' && car.anim) {
      return car.anim.x + LEAVE_SPEED * car.anim.t;
    }
    return getSlotX(car.slot);
  }

  function getRoadShape(car) {
    const spacing = (view.width + ROAD_MARGIN * 2) / ROAD_POSITIONS;
    const width = layout.road.h * 0.44;
    return {
      x: getCarRoadX(car),
      y: layout.road.y + layout.road.h / 2 - 6,
      length: Math.min(spacing - 16, width * (1.3 + car.size * 0.45)),
      width: width,
      angle: 0,
      size: car.size
    };
  }

  function blendShapes(from, to, progress) {
    let turn = to.angle - from.angle;
    while (turn > Math.PI) {
      turn -= Math.PI * 2;
    }
    while (turn < -Math.PI) {
      turn += Math.PI * 2;
    }
    return {
      x: from.x + (to.x - from.x) * progress,
      y: from.y + (to.y - from.y) * progress,
      length: from.length + (to.length - from.length) * progress,
      width: from.width + (to.width - from.width) * progress,
      angle: from.angle + turn * progress,
      size: from.size
    };
  }

  function drawParticles() {
    const size = layout.picture.w / SAND_COLS * 1.6;
    const targetY = layout.road.y + layout.road.h / 2 - 6;

    particles.forEach(function (particle) {
      const progress = ease(particle.t / PARTICLE_TIME);
      const rest = 1 - progress;
      const targetX = getCarRoadX(particle.car) + particle.spread;
      const controlX = (particle.x + targetX) / 2 + particle.curve;
      const controlY = (particle.y + targetY) / 2;
      const x = rest * rest * particle.x + 2 * rest * progress * controlX + progress * progress * targetX;
      const y = rest * rest * particle.y + 2 * rest * progress * controlY + progress * progress * targetY;
      const grain = size * particle.scale;
      ctx.fillStyle = particle.color;
      ctx.fillRect(x - grain / 2, y - grain / 2, grain, grain);
    });
  }

  function drawPuffs() {
    puffs.forEach(function (puff) {
      const progress = puff.t / PUFF_TIME;
      ctx.fillStyle = 'rgba(' + SMOKE_COLOR + ', ' + (0.8 * (1 - progress)).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(puff.x, puff.y, puff.r * (1 + progress * 1.2), 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawText(text, x, y, font) {
    ctx.save();
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = TEXT_OUTLINE;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = TEXT_COLOR;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function ease(value) {
    return 1 - Math.pow(1 - value, 3);
  }

  function bindClick(id, handler) {
    document.getElementById(id).addEventListener('click', handler);
  }

  function preventDefault(event) {
    event.preventDefault();
  }
})();
