(function () {
  const FRAME_COLOR = '#FFFFFF';
  const FRAME_SHADOW = 'rgba(59, 46, 90, 0.14)';
  const ROAD_COLOR = '#A39AB4';
  const ROAD_LINE = 'rgba(255, 255, 255, 0.72)';
  const ROAD_CURB = '#D9CFDD';
  const ROAD_CURB_HIGHLIGHT = '#F5EDF1';
  const ROAD_CURB_JOINT = '#B6A9C1';
  const LOT_COLOR = '#BFB4CC';
  const LOT_CURB = '#F5EDF1';
  const CLOUD_COLOR = 'rgba(255, 255, 255, 0.75)';
  const SMOKE_COLOR = '255, 255, 255';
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
    castle: 'night',
    balloon: 'meadow',
    cactus: 'sunny',
    whale: 'beach',
    rocket: 'night',
    penguin: 'beach',
    turtle: 'beach',
    watermelon: 'candy',
    owl: 'night',
    lighthouse: 'night',
    snowman: 'beach'
  };
  const TEXT_COLOR = '#3B2E5A';
  const TEXT_OUTLINE = '#FFFFFF';
  const ROOF_SYMBOLS = { [SAND_PALETTE.sky]: 'circle', [SAND_PALETTE.mint]: 'diamond' };
  const ROAD_STATUS_FONT = '800 13px ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
  const PERCENT_FONT = '800 12px ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
  const MARGIN = 14;
  const FRAME_PAD = 10;
  const HUD_HEIGHT = 56;
  const ROAD_HEIGHT = 60;
  const BOOSTER_HEIGHT = 96;
  const MAX_PICTURE_SHARE = 0.3;
  const CAR_GAP = 4;
  const COLLECT_RATE = 350;
  const COLLECT_REACH = 0.075;
  const POUR_FULL_RATE = 900;
  const FINAL_SAND_COUNT = 480;
  const FINAL_COLLECT_REACH = 0.16;
  const ROAD_SPEED = 90;
  const FULL_ROAD_SPEED = 155;
  const FINAL_ROAD_SPEED = 480;
  const ROAD_ACCELERATION = 500;
  const FINAL_COLLECT_FACTOR = 4;
  const FINAL_FALL_FACTOR = 3;
  const ROAD_START = 44;
  const SPAWN_TOLERANCE = 1;
  const ROAD_MARGIN = 70;
  const LEAVE_SPEED = 420;
  const CARGO_GLOW_TIME = 0.22;
  const SAND_FALL_RATE = 45;
  const MAX_SAND_STEPS_PER_FRAME = 2;
  const DRIVE_SPEED = 22;
  const FLY_TIME = 0.35;
  const LIFT_TIME = 0.6;
  const BUMP_TIME = 0.35;
  const BLOCKER_FLASH_TIME = 0.55;
  const SHAKE_TIME = 0.35;
  const STUCK_LIMIT = 1.2;
  const COMPLETE_DELAY = 2.6;
  const PICTURE_REVEAL_TIME = 0.9;
  const SHINE_TIME = 0.8;
  const CONFETTI_COUNT = 110;
  const CONFETTI_GRAVITY = 260;
  const GRAIN_FLIGHT_TIME = 0.24;
  const GRAIN_SPLASH_TIME = 0.14;
  const GRAIN_PACKET_INTERVAL = 0.05;
  const FINAL_GRAIN_PACKET_INTERVAL = 0.085;
  const MAX_GRAIN_PACKETS = 9;
  const PUFF_INTERVAL = 0.03;
  const PUFF_TIME = 0.55;
  const MAX_PUFFS = 120;
  const TOAST_TIME = 1.6;
  const MAX_FRAME_TIME = 0.05;
  const RESIZE_SETTLE_TIME = 300;
  const BOOSTER_COUNT = 1;
  const SESSION_VERSION = 1;
  const THUMBNAIL_WIDTH = 120;
  const THUMBNAIL_HEIGHT = 90;

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const view = { width: 0, height: 0, ratio: 1 };
  const layout = {};
  const thumbnails = new Map();
  const completedLevels = loadSandProgress(SAND_LEVEL_COUNT);
  const ui = {
    start: document.getElementById('start-screen'),
    continueLevel: document.getElementById('continue-level'),
    play: document.getElementById('play'),
    levels: document.getElementById('levels-screen'),
    levelList: document.getElementById('level-list'),
    hud: document.getElementById('sand-hud'),
    title: document.getElementById('sand-title'),
    boosters: document.getElementById('boosters'),
    toast: document.getElementById('toast'),
    pause: document.getElementById('pause'),
    rotate: document.getElementById('rotate'),
    lost: document.getElementById('lost'),
    lostExtra: document.getElementById('lost-extra'),
    lostUndo: document.getElementById('lost-undo'),
    complete: document.getElementById('complete'),
    completeTitle: document.getElementById('complete-title'),
    next: document.getElementById('next')
  };
  const boosterButtons = {
    shuffle: document.getElementById('booster-shuffle'),
    lift: document.getElementById('booster-lift'),
    extra: document.getElementById('booster-extra'),
    undo: document.getElementById('booster-undo')
  };

  let state = 'menu';
  let lastPlayedLevel = getInitialContinueLevel();
  let levelIndex = 0;
  let level = null;
  let roofSymbols = [];
  let grid = null;
  let painter = null;
  let cars = [];
  let slots = [];
  let roadOffset = 0;
  let roadSpeed = ROAD_SPEED;
  let occupancy = new Int16Array(LOT_COLS * LOT_ROWS).fill(-1);
  let puffs = [];
  let confetti = [];
  let finishedPicture = null;
  let finishedTime = 0;
  let theme = THEMES.meadow;
  let lotTexture = null;
  let boosters = {};
  let liftMode = false;
  let lastMove = null;
  let stuckTime = 0;
  let sandFallBudget = 0;
  let completeTimer = 0;
  let toastTimer = 0;
  let lastTime = 0;
  let resizeTimer = 0;

  bindClick('play', showLevels);
  bindClick('continue-level', continueLastLevel);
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
  bindClick('booster-extra', useExtraCar);
  bindClick('lost-extra', useExtraCar);
  bindClick('booster-undo', useUndo);
  bindClick('lost-undo', useUndo);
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
    layout.labelY = layout.road.y + layout.road.h + 15;

    const lotTop = layout.labelY + 18;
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
    const canContinue = lastPlayedLevel !== null;
    if (canContinue) {
      ui.continueLevel.textContent = 'Continue Level ' + (lastPlayedLevel + 1);
    }
    ui.continueLevel.classList.toggle('hidden', !canContinue);
    ui.play.classList.toggle('secondary', canContinue);
    showOnly(ui.start);
  }

  function getInitialContinueLevel() {
    const savedIndex = loadSandLastLevel(SAND_LEVEL_COUNT);
    if (savedIndex !== null && isLevelUnlocked(savedIndex)) {
      return savedIndex;
    }
    if (completedLevels.size === 0) {
      return null;
    }

    let index = 0;
    while (index < SAND_LEVEL_COUNT - 1 && completedLevels.has(index)) {
      index++;
    }
    return index;
  }

  function continueLastLevel() {
    if (lastPlayedLevel === null) {
      return;
    }
    const session = loadSandSession();
    startLevel(lastPlayedLevel);
    if (isSessionValid(session)) {
      restoreState(session.state);
    }
  }

  function isLevelUnlocked(index) {
    return index === 0 || completedLevels.has(index - 1);
  }

  function showLevels() {
    state = 'menu';
    const currentTile = fillLevelGrid(ui.levelList, SAND_LEVEL_COUNT, function (index) {
      const unlocked = isLevelUnlocked(index);
      const done = completedLevels.has(index);
      return {
        unlocked: unlocked,
        done: done,
        label: 'Level ' + (index + 1) + ', ' + getSandLevelLabels(index),
        parts: [
          createThumbnail(index),
          createLevelPart('level-number', String(index + 1)),
          createLevelPart('level-state', done ? '✔' : unlocked ? '▶' : '🔒')
        ]
      };
    }, startLevel);

    showOnly(ui.levels);
    if (currentTile) {
      currentTile.scrollIntoView({ block: 'center' });
    }
  }

  function createThumbnail(index) {
    const name = getSandLevelRules(index).picture;
    const easy = index < EASY_LEVEL_COUNT;
    const key = name + easy;
    if (!thumbnails.has(key)) {
      thumbnails.set(key, paintSandThumbnail(name, easy, THUMBNAIL_WIDTH, THUMBNAIL_HEIGHT));
    }
    const canvas = document.createElement('canvas');
    canvas.className = 'level-picture';
    canvas.width = THUMBNAIL_WIDTH;
    canvas.height = THUMBNAIL_HEIGHT;
    canvas.getContext('2d').drawImage(thumbnails.get(key), 0, 0);
    return canvas;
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
      saveSandSession({ version: SESSION_VERSION, key: level.key, state: captureState() });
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
    clearSandSession();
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
    slots = new Array(ROAD_SLOTS).fill(null);
    roadOffset = 0;
    roadSpeed = ROAD_SPEED;
    puffs = [];
    confetti = [];
    finishedPicture = null;
    finishedTime = 0;
    theme = THEMES[PICTURE_THEMES[level.picture]] || THEMES.meadow;
    boosters = { shuffle: BOOSTER_COUNT, lift: BOOSTER_COUNT, extra: BOOSTER_COUNT, undo: BOOSTER_COUNT };
    liftMode = false;
    lastMove = null;
    stuckTime = 0;
    sandFallBudget = 0;
    completeTimer = 0;
    lastTime = 0;
    rebuildOccupancy();

    ui.title.textContent = level.name;
    state = 'playing';
    showOnly(null);
    updateBoosters();
    setLastPlayedLevel(index);
  }

  function setLastPlayedLevel(index) {
    lastPlayedLevel = index;
    saveSandLastLevel(index);
  }

  // The same snapshot is used to undo a move and to continue a level later.
  function captureState() {
    return {
      sand: grid.save(),
      cars: JSON.parse(JSON.stringify(cars)),
      slots: slots.map(function (car) {
        return car ? car.id : null;
      }),
      boosters: Object.assign({}, boosters)
    };
  }

  function restoreState(saved) {
    grid.load(saved.sand);
    cars = saved.cars;
    slots = saved.slots.map(function (id) {
      return id === null ? null : cars[id];
    });
    boosters = saved.boosters;
    liftMode = false;
    stuckTime = 0;
    puffs = [];
    rebuildOccupancy();
    updateBoosters();
  }

  // A session from an older version of the level is ignored, and the level starts again.
  function isSessionValid(session) {
    return Boolean(session) && session.version === SESSION_VERSION && session.key === level.key
      && Boolean(session.state) && session.state.sand.length === grid.cells.length
      && session.state.cars.length === cars.length;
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
    return slots.indexOf(null);
  }

  function getSlotX(slot) {
    return slots[slot] ? slots[slot].roadX : 0;
  }

  function getCarSpacing() {
    return (view.width + ROAD_MARGIN * 2) / slots.length;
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

  // With no cars left to choose, the road, the sand and the collection all speed up.
  function isLotEmpty() {
    return cars.every(function (car) {
      return car.state !== 'parked' && car.state !== 'moving';
    });
  }

  function getRoadSpeed() {
    if (isLotEmpty()) {
      return FINAL_ROAD_SPEED;
    }
    return slots.includes(null) ? ROAD_SPEED : FULL_ROAD_SPEED;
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
        car.grainPackets.length = 0;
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
        GameSound.play('denied');
        return;
      }
      lastMove = captureState();
      liftMode = false;
      boosters.lift--;
      sendToRoad(car, freeSlot, 'lift');
      return;
    }

    const blocker = findBlockingCar(occupancy, car);
    if (blocker >= 0) {
      car.anim = { type: 'bump', t: 0 };
      cars[blocker].blockerFlash = BLOCKER_FLASH_TIME;
      GameSound.play('bump');
      return;
    }

    if (freeSlot < 0) {
      car.anim = { type: 'shake', t: 0 };
      showToast('Road is full!');
      GameSound.play('denied');
      return;
    }

    lastMove = captureState();
    sendToRoad(car, freeSlot, 'drive');
  }

  function sendToRoad(car, slot, mode) {
    GameSound.play('drive');
    car.roadX = getSpawnX(ROAD_START);
    slots[slot] = car;
    car.slot = slot;
    car.state = 'moving';
    car.anim = { type: mode, t: 0, travel: getExitDistance(car) };
    rebuildOccupancy();
    updateBoosters();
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
    GameSound.play('booster');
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

  function canUndo() {
    return boosters.undo > 0 && lastMove !== null;
  }

  function useUndo() {
    if ((state !== 'playing' && state !== 'lost') || !canUndo()) {
      return;
    }

    const left = boosters.undo - 1;
    restoreState(lastMove);
    boosters.undo = left;
    lastMove = null;
    if (state === 'lost') {
      state = 'playing';
      lastTime = 0;
      hideOverlays();
    }
    showToast('Last car is back');
    GameSound.play('undo');
    updateBoosters();
  }

  function canAddExtraCar() {
    return boosters.extra > 0 && cars.some(function (car) {
      return car.state === 'parked';
    });
  }

  function useExtraCar() {
    if ((state !== 'playing' && state !== 'lost') || !canAddExtraCar()) {
      return;
    }

    slots.push(null);
    boosters.extra--;
    stuckTime = 0;
    if (state === 'lost') {
      state = 'playing';
      lastTime = 0;
      hideOverlays();
    }
    showToast('Extra road slot unlocked');
    GameSound.play('booster');
    updateBoosters();
  }

  function updateBoosters() {
    Object.keys(boosterButtons).forEach(function (name) {
      const button = boosterButtons[name];
      const usable = { extra: canAddExtraCar, undo: canUndo }[name];
      button.disabled = usable ? !usable() : boosters[name] <= 0;
      button.classList.toggle('active', name === 'lift' && liftMode);
      button.querySelector('.booster-count').textContent = String(boosters[name]);
    });
    boosterButtons.lift.setAttribute('aria-pressed', String(liftMode));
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
    const fallFactor = isLotEmpty() ? FINAL_FALL_FACTOR : 1;
    sandFallBudget = grid.settled ? 0 : Math.min(sandFallBudget + SAND_FALL_RATE * fallFactor * dt, MAX_SAND_STEPS_PER_FRAME * fallFactor);
    while (sandFallBudget >= 1 && !grid.settled) {
      grid.step();
      sandFallBudget--;
    }
    const targetSpeed = getRoadSpeed();
    roadSpeed = targetSpeed > roadSpeed ? Math.min(targetSpeed, roadSpeed + ROAD_ACCELERATION * dt) : targetSpeed;
    roadOffset += roadSpeed * dt;
    moveRoadCars(dt, roadSpeed);
    cars.forEach(function (car) {
      updateCar(car, dt);
    });
    collectSand(dt);
    updatePuffs(dt);

    if (state === 'playing') {
      checkLevelEnd(dt);
      return;
    }
    updateFinish(dt);
    if (completeTimer > 0) {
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
    if (car.grainPackets && car.grainPackets.length > 0) {
      car.grainPackets.forEach(function (packet) {
        packet.t += dt;
      });
      while (car.grainPackets.length > 0 && car.grainPackets[0].t >= GRAIN_FLIGHT_TIME + GRAIN_SPLASH_TIME) {
        car.grainPackets.shift();
      }
    }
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
      car.grainPackets.length = 0;
    }
  }

  function arriveOnRoad(car) {
    car.state = 'road';
    car.anim = null;
    car.grainPackets = [];
    car.grainWait = 0;
  }

  function collectSand(dt) {
    const sparse = grid.remaining <= FINAL_SAND_COUNT;
    const collectRate = COLLECT_RATE * (isLotEmpty() ? FINAL_COLLECT_FACTOR : 1);
    let collectedGrains = 0;
    const reach = Math.round(SAND_COLS * (sparse ? FINAL_COLLECT_REACH : COLLECT_REACH));
    slots.forEach(function (car) {
      if (!car || car.state !== 'road') {
        return;
      }
      car.budget += collectRate * dt;
      car.grainWait = Math.max(0, car.grainWait - dt);
      const picture = layout.picture;
      const column = Math.floor((getSlotX(car.slot) - picture.x) / picture.w * SAND_COLS);
      const matches = car.budget >= 1 ? grid.findBottomNear(car.color, column, reach) : [];
      let firstCell = 0;
      let collected = 0;

      while (car.budget >= 1 && car.filled < car.capacity && matches.length > 0) {
        const pick = Math.floor(Math.random() * matches.length);
        const cell = matches[pick];
        matches.splice(pick, 1);
        if (collected === 0) {
          firstCell = cell;
        }
        collected++;
        grid.take(cell);
        car.filled++;
        car.budget--;
      }
      if (matches.length === 0) {
        car.budget = Math.min(car.budget, 1);
      }
      collectedGrains += collected;
      const full = car.filled >= car.capacity;
      if (collected > 0 && (car.grainWait === 0 || full)) {
        addGrainPacket(car, firstCell, sparse ? 1 : Math.min(3, collected));
        car.grainWait = sparse ? FINAL_GRAIN_PACKET_INTERVAL : GRAIN_PACKET_INTERVAL;
      }
      if (full) {
        car.state = 'leaving';
        GameSound.play('full');
        car.anim = { type: 'leaving', t: 0, x: getSlotX(car.slot) };
      }
    });
    if (collectedGrains > 0) {
      GameSound.pour(Math.min(1, collectedGrains / dt / POUR_FULL_RATE));
    }
  }

  function addGrainPacket(car, cell, grains) {
    if (car.grainPackets.length >= MAX_GRAIN_PACKETS) {
      car.grainPackets.shift();
    }
    car.grainPackets.push({
      column: cell % SAND_COLS,
      row: Math.floor(cell / SAND_COLS),
      grains: grains,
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

  function checkLevelEnd(dt) {
    if (grid.remaining === 0 && cars.every(function (car) {
      return car.state === 'gone';
    })) {
      state = 'complete';
      completeTimer = COMPLETE_DELAY;
      finishedPicture = new SandPainter(level.colors).paint({ cells: level.cells, shades: level.shades, revision: 0 });
      liftMode = false;
      completedLevels.add(levelIndex);
      saveSandProgress(completedLevels);
      clearSandSession();
      setLastPlayedLevel(Math.min(levelIndex + 1, SAND_LEVEL_COUNT - 1));
      GameSound.play('complete');
      return;
    }

    const stalled = grid.settled && slots.every(function (car) {
      return car && car.state === 'road' && grid.findBottom(car.color).length === 0;
    });
    stuckTime = stalled ? stuckTime + dt : 0;

    if (stuckTime < STUCK_LIMIT) {
      return;
    }
    state = 'lost';
    liftMode = false;
    stuckTime = 0;
    clearSandSession();
    GameSound.play('lost');
    ui.lostExtra.classList.toggle('hidden', !canAddExtraCar());
    ui.lostUndo.classList.toggle('hidden', !canUndo());
    ui.lost.classList.remove('hidden');
    updateBoosters();
  }

  // The finished picture comes back from the bottom up. Then it shines and the confetti falls.
  function updateFinish(dt) {
    const wasRevealed = finishedTime >= PICTURE_REVEAL_TIME;
    finishedTime += dt;
    if (!wasRevealed && finishedTime >= PICTURE_REVEAL_TIME) {
      addConfetti();
    }
    confetti.forEach(function (piece) {
      piece.speedY += CONFETTI_GRAVITY * dt;
      piece.speedX *= 1 - dt;
      piece.speedY *= 1 - dt * 1.4;
      piece.x += (piece.speedX + Math.sin(finishedTime * 4 + piece.turn) * 24) * dt;
      piece.y += piece.speedY * dt;
      piece.angle += piece.spin * dt;
    });
    confetti = confetti.filter(function (piece) {
      return piece.y < view.height + 20;
    });
  }

  function addConfetti() {
    for (let index = 0; index < CONFETTI_COUNT; index++) {
      const fromLeft = index % 2 === 0;
      confetti.push({
        x: fromLeft ? -10 : view.width + 10,
        y: layout.frame.y + layout.frame.h * (0.5 + Math.random() * 0.5),
        speedX: (fromLeft ? 1 : -1) * (80 + Math.random() * 320),
        speedY: -180 - Math.random() * 320,
        angle: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 12,
        turn: Math.random() * Math.PI * 2,
        size: 6 + Math.random() * 6,
        color: level.colors[index % level.colors.length]
      });
    }
  }

  function drawConfetti() {
    confetti.forEach(function (piece) {
      ctx.save();
      ctx.translate(piece.x, piece.y);
      ctx.rotate(piece.angle);
      ctx.scale(1, Math.cos(finishedTime * 6 + piece.turn));
      ctx.fillStyle = piece.color;
      ctx.fillRect(-piece.size / 2, -piece.size * 0.3, piece.size, piece.size * 0.6);
      ctx.restore();
    });
  }

  function drawFinishedPicture(picture) {
    const shown = picture.h * ease(Math.min(1, finishedTime / PICTURE_REVEAL_TIME));
    ctx.save();
    ctx.beginPath();
    ctx.rect(picture.x, picture.y + picture.h - shown, picture.w, shown);
    ctx.clip();
    ctx.drawImage(finishedPicture, picture.x, picture.y, picture.w, picture.h);
    ctx.restore();

    const shine = (finishedTime - PICTURE_REVEAL_TIME) / SHINE_TIME;
    if (shine > 0 && shine < 1) {
      const center = picture.x + picture.w * (shine * 1.8 - 0.4);
      const gradient = ctx.createLinearGradient(center - 50, picture.y, center + 50, picture.y + 50);
      gradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
      gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.75)');
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(picture.x, picture.y, picture.w, picture.h);
    }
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
    drawConfetti();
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
    if (finishedPicture) {
      drawFinishedPicture(picture);
    }
    ctx.restore();
  }

  function drawRoad() {
    const road = layout.road;
    const bottom = road.y + road.h;
    const dash = 26;

    ctx.save();
    ctx.fillStyle = ROAD_COLOR;
    ctx.fillRect(0, road.y, view.width, road.h);

    ctx.strokeStyle = ROAD_LINE;
    ctx.lineWidth = 2;
    ctx.setLineDash([13, dash - 13]);
    ctx.lineDashOffset = -(roadOffset % dash);
    ctx.beginPath();
    ctx.moveTo(0, bottom - 8);
    ctx.lineTo(view.width, bottom - 8);
    ctx.stroke();

    ctx.fillStyle = ROAD_CURB;
    ctx.fillRect(0, road.y, view.width, 5);
    ctx.fillRect(0, bottom - 4, view.width, 4);
    ctx.fillStyle = ROAD_CURB_HIGHLIGHT;
    ctx.fillRect(0, road.y, view.width, 1);
    ctx.fillRect(0, bottom - 4, view.width, 1);
    ctx.strokeStyle = ROAD_CURB_JOINT;
    ctx.lineWidth = 3;
    ctx.setLineDash([1, 21]);
    ctx.lineDashOffset = 0;
    ctx.beginPath();
    ctx.moveTo(0, road.y + 2.5);
    ctx.lineTo(view.width, road.y + 2.5);
    ctx.moveTo(0, bottom - 1.5);
    ctx.lineTo(view.width, bottom - 1.5);
    ctx.stroke();
    ctx.restore();

    drawRoadStatus();
  }

  function drawRoadStatus() {
    const used = getUsedSlots();
    const capacity = slots.length;
    const full = used === capacity;
    const width = 128 + (capacity - ROAD_SLOTS) * 14;
    const left = (view.width - width) / 2;
    const y = layout.labelY;

    ctx.save();
    ctx.fillStyle = FRAME_SHADOW;
    ctx.beginPath();
    ctx.roundRect(left, y - 9, width, 22, 11);
    ctx.fill();
    ctx.fillStyle = full ? '#FFF0CD' : '#FBF7FF';
    ctx.strokeStyle = full ? '#C4893E' : '#D1C3DE';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(left, y - 11, width, 22, 11);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = full ? '#714213' : TEXT_COLOR;
    ctx.font = ROAD_STATUS_FONT;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(used + ' / ' + capacity, left + 25, y + 0.5);

    for (let index = 0; index < capacity; index++) {
      const occupied = index < used;
      ctx.fillStyle = full ? '#D48829' : occupied ? '#7663AE' : '#E9E1EF';
      ctx.beginPath();
      ctx.arc(left + 52 + index * 14, y, 3.5, 0, Math.PI * 2);
      ctx.fill();
      if (!occupied) {
        ctx.strokeStyle = index < ROAD_SLOTS ? '#B8A9C6' : '#7663AE';
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawLot() {
    const lot = layout.lot;
    const x = lot.x - 6;
    const y = lot.y - 6;
    const width = lot.cell * LOT_COLS + 12;
    const height = lot.cell * LOT_ROWS + 12;

    ctx.save();
    ctx.fillStyle = FRAME_SHADOW;
    ctx.beginPath();
    ctx.roundRect(x, y + 2, width, height, 18);
    ctx.fill();
    ctx.fillStyle = LOT_COLOR;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 18);
    ctx.fill();
    if (!lotTexture) {
      lotTexture = createLotTexture();
    }
    ctx.fillStyle = lotTexture;
    ctx.fill();
    ctx.strokeStyle = LOT_CURB;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
  }

  function createLotTexture() {
    const tile = document.createElement('canvas');
    tile.width = 48;
    tile.height = 48;
    const tileCtx = tile.getContext('2d');
    const random = createSeededRandom(271);
    for (let index = 0; index < 72; index++) {
      tileCtx.fillStyle = index % 3 === 0 ? 'rgba(255, 255, 255, 0.64)' : 'rgba(83, 63, 105, 0.12)';
      const x = Math.floor(random() * 46);
      const y = Math.floor(random() * 46);
      tileCtx.fillRect(x, y, index % 5 === 0 ? 2 : 1, 1);
    }
    return ctx.createPattern(tile, 'repeat');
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
    shape.color = level.colors[car.color];
    shape.roofSymbol = roofSymbols[car.color];
    shape.flash = Math.sin(2 * Math.PI * car.blockerFlash / BLOCKER_FLASH_TIME) ** 2;
    drawVehicle(ctx, shape);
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
    shape.cargo = getCargoBounds(shape);
    if (done) {
      shape.cargoGlow = Math.max(0, 1 - car.anim.t / CARGO_GLOW_TIME);
    }
    drawVehicle(ctx, shape);
    drawGrainPackets(car.grainPackets, shape);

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
    const spacing = getCarSpacing();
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

  function drawGrainPackets(packets, shape) {
    if (packets.length === 0) {
      return;
    }
    const picture = layout.picture;
    const size = Math.max(2, picture.w / SAND_COLS * 1.25);
    const targetX = shape.x + shape.cargo.x + shape.cargo.length / 2;
    const targetY = shape.y + shape.cargo.y + shape.cargo.height * 0.15;

    ctx.save();
    ctx.fillStyle = shape.color;
    packets.forEach(function (packet) {
      if (packet.t >= GRAIN_FLIGHT_TIME) {
        const splash = (packet.t - GRAIN_FLIGHT_TIME) / GRAIN_SPLASH_TIME;
        const grain = size * (1 - splash * 0.55);
        ctx.globalAlpha = 0.85 * (1 - splash);
        for (let index = 0; index < packet.grains; index++) {
          const spread = index - (packet.grains - 1) / 2;
          const x = targetX + spread * (3 + splash * 7);
          const y = targetY - Math.sin(Math.PI * splash) * (4 + Math.abs(spread) * 3);
          ctx.fillRect(x - grain / 2, y - grain / 2, grain, grain);
        }
        return;
      }

      const startX = picture.x + (packet.column + 0.5) * picture.w / SAND_COLS;
      const startY = picture.y + (packet.row + 0.5) * picture.h / SAND_ROWS;
      const travel = packet.t / GRAIN_FLIGHT_TIME;
      for (let index = packet.grains - 1; index >= 0; index--) {
        const progress = travel - index * 0.24 * travel * (1 - travel);
        const rest = 1 - progress;
        const spread = index - (packet.grains - 1) / 2;
        const controlX = startX + (targetX - startX) * 0.24 + spread * 6;
        const controlY = startY + (targetY - startY) * 0.7;
        const x = rest * rest * startX + 2 * rest * progress * controlX + progress * progress * targetX;
        const y = rest * rest * startY + 2 * rest * progress * controlY + progress * progress * targetY;
        const grain = size * (1 - index * 0.17);
        ctx.globalAlpha = 1 - index * 0.18;
        ctx.fillRect(x - grain / 2, y - grain / 2, grain, grain);
      }
    });
    ctx.restore();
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
