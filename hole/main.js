(function () {
  const HOLE_START_SIZE = 0.045;
  const HOLE_MAX_SIZE = 0.3;
  const DEFAULT_GROWTH = 0.3;
  const GROWTH_SCALE = 0.4;
  const DEFAULT_SIZE = [1, 1];
  const SIZE_STEP = 0.25;
  const LAYER_DELAY = 0.18;
  const COMPLETE_DELAY = 0.7;
  const MAX_FRAME_TIME = 0.05;
  const RESIZE_SETTLE_TIME = 300;
  const CAMERA_FOLLOW_SPEED = 8;
  const POPUP_DURATION = 0.7;
  const POPUP_RISE = 36;
  const MAX_POPUPS = 12;
  const STUCK_LIMIT = 4;
  const STUCK_MIN_TIME = 0.6;
  const STUCK_WOBBLE_SPEED = 14;
  const STUCK_WOBBLE_ANGLE = 0.12;
  const STUCK_IMMUNITY = 1;
  const STUCK_SINK = 0.35;
  const STUCK_RELEASE_GAP = 1.3;
  const KNOCK_SPEED = 90;
  const KNOCK_REACH = 1.15;
  const SPEED_SMOOTHING = 12;
  const STUCK_COLOR = '#FF6F8E';
  const RING_COLOR = '#7FD1AE';
  const RING_TRACK_COLOR = 'rgba(255, 255, 255, 0.75)';
  const WOBBLE_SPEED = 16;
  const WOBBLE_ANGLE = 0.1;
  const WOBBLE_REACH = 0.7;
  const CRUMBS_PER_BITE = 5;
  const MAX_CRUMBS = 80;
  const CRUMB_TIME = 0.5;
  const CRUMB_SPEED = 90;
  const CRUMB_GRAVITY = 420;
  const HOP_TIME = 0.32;
  const HOP_GROWTH = 0.14;
  const LABEL_FONT = '700 15px ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
  const POPUP_FONT = '800 18px ui-rounded, "SF Pro Rounded", system-ui, sans-serif';
  const TEXT_COLOR = '#3B2E5A';
  const TEXT_OUTLINE = '#FFFFFF';
  const BOMB_TYPE = 'bomb';
  const MAX_HEARTS = 3;
  const BOMB_SHRINK = 0.85;
  const FOG_COLOR = 'rgba(59, 46, 90, 0.92)';
  const FOG_CLEAR = 'rgba(59, 46, 90, 0)';
  const FOG_BASE = 0.16;
  const FOG_HOLE_FACTOR = 1.6;
  const FOG_SOFTNESS = 1.6;
  const ARROW_MIN_PIECES = 5;
  const ARROW_SHARE = 0.15;
  const ARROW_SIZE = 18;
  const ARROW_GAP = 30;
  const ARROW_LABEL_GAP = 20;
  const ARROW_PULSE_SPEED = 6;
  const ARROW_COLOR = '#FF6F8E';
  const SESSION_VERSION = 1;
  const STAR_SOUND_DELAY = 180;

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const view = { width: 0, height: 0, ratio: 1 };
  const screen = { width: 0, height: 0 };
  const world = { width: 0, height: 0 };
  const fit = { scale: 1, x: 0, y: 0 };
  const camera = { x: 0, y: 0 };
  const hole = new Hole();
  const completedLevels = loadCompletedLevels(LEVELS.length);
  const levelStars = loadHoleStars();
  const screens = new Screens({
    onPlay: showLevels,
    onContinue: continueLastLevel,
    onBack: showStart,
    onSelectLevel: startLevel,
    onPause: pause,
    onResume: resume,
    onRestart: restartLevel,
    onLevels: showLevels,
    onNext: nextLevel
  });
  let state = 'menu';
  let lastPlayedLevel = getInitialContinueLevel();
  let levelIndex = 0;
  let level = LEVELS[levelIndex];
  let growthRate = DEFAULT_GROWTH;
  let startRadius = 0;
  let objects = [];
  let pieces = [];
  let popups = [];
  let crumbs = [];
  let hopTime = 0;
  let floorTile = null;
  let progress = {};
  let completeTimer = 0;
  let hearts = 0;
  let elapsed = 0;
  let sizeLevel = 1;
  let stuck = null;
  let stuckTime = 0;
  let holeSpeed = 0;
  let lastHoleX = 0;
  let lastHoleY = 0;
  let clock = 0;
  let drag = null;
  let lastTime = 0;
  let resizeTimer = 0;

  window.addEventListener('resize', scheduleResize);
  window.addEventListener('orientationchange', scheduleResize);
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', scheduleResize);
  }
  document.addEventListener('gesturestart', preventDefault);
  document.addEventListener('visibilitychange', pauseWhenHidden);
  canvas.addEventListener('pointerdown', startDrag);
  canvas.addEventListener('pointermove', moveDrag);
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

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
    updateFit();

    const landscape = view.width > view.height;
    screens.showRotate(landscape);
    if (landscape) {
      pause();
    }
  }

  function updateFit() {
    if (screen.width === 0) {
      return;
    }
    fit.scale = Math.min(view.width / screen.width, view.height / screen.height);
    fit.x = (view.width - screen.width * fit.scale) / 2;
    fit.y = (view.height - screen.height * fit.scale) / 2;
    setSpriteScale(view.ratio * fit.scale);
  }

  function showStart() {
    state = 'menu';
    screens.showStart(lastPlayedLevel);
  }

  function isLevelUnlocked(index) {
    return index === 0 || completedLevels.has(index - 1);
  }

  function getInitialContinueLevel() {
    const savedIndex = loadHoleLastLevel(LEVELS.length);
    if (savedIndex !== null && isLevelUnlocked(savedIndex)) {
      return savedIndex;
    }
    if (completedLevels.size === 0) {
      return null;
    }

    let index = 0;
    while (index < LEVELS.length - 1 && completedLevels.has(index)) {
      index++;
    }
    return index;
  }

  function setLastPlayedLevel(index) {
    lastPlayedLevel = index;
    saveHoleLastLevel(index);
  }

  function continueLastLevel() {
    if (lastPlayedLevel === null) {
      return;
    }
    const session = loadHoleSession();
    if (isSessionValid(session, lastPlayedLevel)) {
      resumeSession(session);
    } else {
      startLevel(lastPlayedLevel);
    }
  }

  function showLevels() {
    state = 'menu';
    screens.showLevels(LEVELS, completedLevels, levelStars);
  }

  function nextLevel() {
    startLevel(Math.min(levelIndex + 1, LEVELS.length - 1));
  }

  function restartLevel() {
    startLevel(levelIndex);
  }

  function pause() {
    if (state === 'playing') {
      state = 'paused';
      drag = null;
      saveHoleSession(captureSession());
      screens.showPause();
    }
  }

  function resume() {
    if (state === 'paused') {
      state = 'playing';
      lastTime = 0;
      screens.hideOverlays();
    }
  }

  function pauseWhenHidden() {
    if (document.hidden) {
      pause();
    }
  }

  function startLevel(index) {
    clearHoleSession();
    prepareLevel(index, {
      width: Math.min(view.width, view.height),
      height: Math.max(view.width, view.height)
    });
    objects = createObjects(level, world, screen);
    showLevel();
  }

  function captureSession() {
    return {
      version: SESSION_VERSION,
      level: levelIndex,
      rules: JSON.stringify(level),
      screen: { width: screen.width, height: screen.height },
      hole: { x: hole.x, y: hole.y, radius: hole.radius, targetRadius: hole.targetRadius },
      objects: objects.filter(function (object) {
        return object.layers.length > 0;
      }),
      stuck: stuck ? objects.indexOf(stuck) : -1,
      stuckTime: stuckTime,
      progress: progress,
      hearts: hearts,
      elapsed: elapsed
    };
  }

  // A session from an older version of the level is ignored, and the level starts again.
  function isSessionValid(session, index) {
    return Boolean(session) && session.version === SESSION_VERSION && session.level === index
      && session.rules === JSON.stringify(LEVELS[index]) && Array.isArray(session.objects);
  }

  function resumeSession(session) {
    prepareLevel(session.level, session.screen);
    objects = session.objects;
    progress = session.progress;
    hearts = session.hearts;
    elapsed = session.elapsed;
    hole.placeAt(session.hole.x, session.hole.y);
    hole.radius = session.hole.radius;
    hole.targetRadius = session.hole.targetRadius;
    stuck = objects[session.stuck] || null;
    stuckTime = session.stuckTime;
    showLevel();
  }

  function prepareLevel(index, size) {
    const worldSize = LEVELS[index].size || DEFAULT_SIZE;

    state = 'playing';
    setLastPlayedLevel(index);
    levelIndex = index;
    level = LEVELS[levelIndex];
    growthRate = (level.growth || DEFAULT_GROWTH) * GROWTH_SCALE;
    screen.width = size.width;
    screen.height = size.height;
    world.width = screen.width * worldSize[0];
    world.height = screen.height * worldSize[1];
    clearSprites();
    updateFit();

    pieces = [];
    popups = [];
    crumbs = [];
    hopTime = 0;
    completeTimer = 0;
    stuck = null;
    stuckTime = 0;
    holeSpeed = 0;
    drag = null;
    lastTime = 0;

    progress = {};
    Object.keys(level.goals).forEach(function (type) {
      progress[type] = 0;
    });

    hearts = MAX_HEARTS;
    elapsed = 0;
    startRadius = screen.width * HOLE_START_SIZE;
    hole.setSize(startRadius, screen.width * (level.maxSize || HOLE_MAX_SIZE));
    hole.placeAt(world.width / 2, world.height / 2);
  }

  function showLevel() {
    sizeLevel = getSizeLevel();
    lastHoleX = hole.x;
    lastHoleY = hole.y;
    followHole(1);

    screens.showGame(level);
    screens.updateHearts(hearts, MAX_HEARTS);
    screens.updateTimer(elapsed);
    updateGoalsDisplay();
  }

  function updateGoalsDisplay() {
    screens.updateGoals(level.goals, progress, level.ordered ? getActiveGoal() : null);
  }

  function getActiveGoal() {
    return Object.keys(level.goals).find(function (type) {
      return progress[type] < level.goals[type];
    }) || null;
  }

  function countsForGoal(type) {
    if (!(type in progress)) {
      return false;
    }
    return !level.ordered || type === getActiveGoal();
  }

  function startDrag(event) {
    if (state !== 'playing') {
      return;
    }
    canvas.setPointerCapture(event.pointerId);
    drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      holeX: hole.x,
      holeY: hole.y
    };
  }

  function moveDrag(event) {
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    const x = drag.holeX + (event.clientX - drag.startX) / fit.scale;
    const y = drag.holeY + (event.clientY - drag.startY) / fit.scale;
    hole.moveTo(x, y, world);
  }

  function endDrag(event) {
    if (drag && drag.pointerId === event.pointerId) {
      drag = null;
    }
  }

  function frame(time) {
    const dt = lastTime === 0 ? 0 : Math.min(MAX_FRAME_TIME, (time - lastTime) / 1000);
    lastTime = time;

    if (state === 'playing' || state === 'complete') {
      update(dt);
    }
    if (state !== 'menu') {
      render();
    }

    requestAnimationFrame(frame);
  }

  function update(dt) {
    clock += dt;
    hole.update(dt, world);
    const moved = Math.hypot(hole.x - lastHoleX, hole.y - lastHoleY);
    const instantSpeed = dt > 0 ? moved / dt : 0;
    holeSpeed += (instantSpeed - holeSpeed) * Math.min(1, dt * SPEED_SMOOTHING);
    lastHoleX = hole.x;
    lastHoleY = hole.y;
    followHole(Math.min(1, dt * CAMERA_FOLLOW_SPEED));

    if (state === 'playing') {
      updateTimer(dt);
      updateSizeLevel();
    }

    if (state === 'playing' && stuck) {
      updateStuck(dt);
    } else if (state === 'playing') {
      eatObjects(dt);
    } else if (completeTimer > 0) {
      completeTimer -= dt;
      if (completeTimer <= 0) {
        showComplete();
      }
    }

    pieces.forEach(function (piece) {
      piece.update(dt, hole);
    });
    pieces = pieces.filter(function (piece) {
      return !piece.done;
    });

    popups.forEach(function (popup) {
      popup.age += dt;
    });
    popups = popups.filter(function (popup) {
      return popup.age < POPUP_DURATION;
    });

    hopTime = Math.max(0, hopTime - dt);
    updateCrumbs(dt);
  }

  function updateTimer(dt) {
    const previous = Math.floor(elapsed);
    elapsed += dt;
    if (Math.floor(elapsed) !== previous) {
      screens.updateTimer(elapsed);
    }
  }

  function updateSizeLevel() {
    const current = getSizeLevel();
    if (current > sizeLevel) {
      GameSound.play('grow');
      hopTime = HOP_TIME;
    }
    sizeLevel = current;
  }

  function showComplete() {
    const times = getStarTimes(level, levelIndex);
    screens.showComplete(levelIndex === LEVELS.length - 1, elapsed, times);
    for (let star = 0; star < getStars(elapsed, times); star++) {
      setTimeout(GameSound.play, star * STAR_SOUND_DELAY, 'star', star);
    }
  }

  function followHole(amount) {
    const targetX = clamp(hole.x - screen.width / 2, 0, world.width - screen.width);
    const targetY = clamp(hole.y - screen.height / 2, 0, world.height - screen.height);
    camera.x += (targetX - camera.x) * amount;
    camera.y += (targetY - camera.y) * amount;
  }

  function eatObjects(dt) {
    objects.forEach(function (object) {
      object.cooldown = Math.max(0, object.cooldown - dt);
      object.immunity = Math.max(0, (object.immunity || 0) - dt);
      if (state !== 'playing' || stuck) {
        return;
      }
      if (object.cooldown === 0 && hole.canEat(object)) {
        eatTopLayer(object);
      } else if (object.immunity === 0 && hole.isBlockedBy(object)) {
        stuck = object;
        stuckTime = 0;
        GameSound.play('stuck');
      }
    });
    objects = objects.filter(function (object) {
      return object.layers.length > 0;
    });
  }

  function updateStuck(dt) {
    stuck.x = hole.x;
    stuck.y = hole.y;
    stuckTime += dt;

    if (stuckTime > STUCK_MIN_TIME && holeSpeed > KNOCK_SPEED) {
      const bumper = objects.find(function (object) {
        return object !== stuck
          && floorDistance(hole, object) < (hole.radius + object.radius) * KNOCK_REACH;
      });
      if (bumper) {
        releaseStuck(bumper);
        return;
      }
    }

    if (stuckTime >= STUCK_LIMIT) {
      loseLevel('Hole Blocked!', 'A big object got stuck in the hole.');
    }
  }

  function releaseStuck(bumper) {
    let directionX = stuck.x - bumper.x;
    let directionY = (stuck.y - bumper.y) / CAMERA_TILT;
    const length = Math.hypot(directionX, directionY);

    if (length === 0) {
      directionX = 1;
      directionY = 0;
    } else {
      directionX /= length;
      directionY /= length;
    }

    const distance = hole.radius + stuck.radius * STUCK_RELEASE_GAP;
    stuck.x = clamp(hole.x + directionX * distance, stuck.radius, world.width - stuck.radius);
    stuck.y = clamp(hole.y + directionY * distance * CAMERA_TILT, stuck.radius, world.height - stuck.radius);
    stuck.immunity = STUCK_IMMUNITY;
    GameSound.play('release');
    stuck = null;
    stuckTime = 0;
  }

  function eatTopLayer(object) {
    const index = object.layers.length - 1;
    pieces.push(new FallingPiece(object, index));
    addCrumbs(object, object.layers[index].color);
    object.layers.pop();
    object.cooldown = LAYER_DELAY;

    if (object.type === BOMB_TYPE) {
      hitBomb();
      return;
    }

    GameSound.play('eat');
    hole.grow(object.radius * getLayerScale(object.type, index), growthRate);

    if (countsForGoal(object.type)) {
      progress[object.type]++;
      addPopup('+1', TEXT_COLOR);
      updateGoalsDisplay();
      checkLevelComplete();
    } else if (object.type in progress && !hasEnoughLeft(object.type)) {
      loseLevel('Not Enough Left!', 'You ate them before their turn.');
    }
  }

  function addCrumbs(object, color) {
    for (let index = 0; index < CRUMBS_PER_BITE && crumbs.length < MAX_CRUMBS; index++) {
      const angle = -Math.PI * (0.1 + 0.8 * Math.random());
      const speed = CRUMB_SPEED * (0.6 + Math.random() * 0.8);
      crumbs.push({
        x: object.x,
        y: object.y - object.radius * 0.6,
        speedX: Math.cos(angle) * speed,
        speedY: Math.sin(angle) * speed,
        size: 2 + Math.random() * 2.5,
        color: color,
        age: 0
      });
    }
  }

  function updateCrumbs(dt) {
    crumbs.forEach(function (crumb) {
      crumb.age += dt;
      crumb.speedY += CRUMB_GRAVITY * dt;
      crumb.x += crumb.speedX * dt;
      crumb.y += crumb.speedY * dt;
    });
    crumbs = crumbs.filter(function (crumb) {
      return crumb.age < CRUMB_TIME;
    });
  }

  function drawCrumbs() {
    ctx.save();
    crumbs.forEach(function (crumb) {
      ctx.globalAlpha = 1 - crumb.age / CRUMB_TIME;
      ctx.fillStyle = crumb.color;
      ctx.beginPath();
      ctx.arc(crumb.x, crumb.y, crumb.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function hasEnoughLeft(type) {
    const left = objects.reduce(function (total, object) {
      return object.type === type ? total + object.layers.length : total;
    }, 0);
    return progress[type] + left >= level.goals[type];
  }

  function hitBomb() {
    hearts--;
    GameSound.play('bomb');
    hole.targetRadius = Math.max(startRadius, hole.targetRadius * BOMB_SHRINK);
    screens.updateHearts(hearts, MAX_HEARTS);
    addPopup('-1 ♥', STUCK_COLOR);

    if (hearts <= 0) {
      loseLevel('Out of Hearts!', 'You ate too many bombs.');
    }
  }

  function loseLevel(title, text) {
    state = 'lost';
    drag = null;
    clearHoleSession();
    GameSound.play('lost');
    screens.showLost(title, text);
  }

  function addPopup(text, color) {
    if (popups.length >= MAX_POPUPS) {
      return;
    }
    const side = popups.length % 2 === 0 ? -1 : 1;
    popups.push({
      text: text,
      color: color,
      x: hole.x + side * hole.radius * 0.4,
      y: hole.y - hole.radius * CAMERA_TILT,
      age: 0
    });
  }

  function checkLevelComplete() {
    const allDone = Object.keys(level.goals).every(function (type) {
      return progress[type] >= level.goals[type];
    });
    if (allDone) {
      state = 'complete';
      completeTimer = COMPLETE_DELAY;
      drag = null;
      completedLevels.add(levelIndex);
      saveCompletedLevels(completedLevels);
      saveStars();
      clearHoleSession();
      setLastPlayedLevel(Math.min(levelIndex + 1, LEVELS.length - 1));
      GameSound.play('complete');
    }
  }

  function saveStars() {
    const stars = getStars(elapsed, getStarTimes(level, levelIndex));
    levelStars[levelIndex] = Math.max(stars, levelStars[levelIndex] || 0);
    saveHoleStars(levelStars);
  }

  function render() {
    const scale = view.ratio * fit.scale;
    const visible = getVisibleArea();
    ctx.setTransform(scale, 0, 0, scale, view.ratio * (fit.x - camera.x * fit.scale), view.ratio * (fit.y - camera.y * fit.scale));

    drawFloor(visible);
    drawHole();

    const items = objects.filter(function (object) {
      return isVisible(object, visible);
    }).concat(pieces).sort(function (first, second) {
      return first.y - second.y;
    });
    items.forEach(function (item) {
      if (item instanceof FallingPiece) {
        item.draw(ctx, hole);
      } else if (item === stuck) {
        drawStuckObject();
      } else {
        drawNearObject(item);
      }
    });
    drawCrumbs();

    if (level.fog) {
      drawFog(visible);
    }

    if (stuck) {
      drawStuckMeter();
    } else {
      drawSizeLabel();
    }
    if (state === 'playing' && !stuck) {
      drawGoalArrow(visible);
    }
    drawPopups();
  }

  function drawHole() {
    const growth = 1 + HOP_GROWTH * Math.sin(Math.PI * hopTime / HOP_TIME);
    ctx.save();
    ctx.translate(hole.x, hole.y);
    ctx.scale(growth, growth);
    ctx.translate(-hole.x, -hole.y);
    hole.draw(ctx);
    if (!stuck) {
      drawSizeRing();
    }
    ctx.restore();
  }

  // Objects shake when the hole gets close to them.
  function drawNearObject(object) {
    const gap = floorDistance(hole, object) - hole.radius;
    const closeness = 1 - clamp(gap / (hole.radius * WOBBLE_REACH + object.radius), 0, 1);
    if (closeness === 0) {
      drawObject(ctx, object);
      return;
    }
    ctx.save();
    ctx.translate(object.x, object.y);
    ctx.rotate(Math.sin(clock * WOBBLE_SPEED + object.x) * WOBBLE_ANGLE * closeness);
    ctx.translate(-object.x, -object.y);
    drawObject(ctx, object);
    ctx.restore();
  }

  function drawFog(visible) {
    const inner = hole.radius * FOG_HOLE_FACTOR + screen.width * FOG_BASE;
    const outer = inner * FOG_SOFTNESS;
    const gradient = ctx.createRadialGradient(hole.x, hole.y, inner, hole.x, hole.y, outer);

    ctx.save();
    ctx.fillStyle = FOG_COLOR;
    ctx.beginPath();
    ctx.rect(visible.left, visible.top, visible.right - visible.left, visible.bottom - visible.top);
    ctx.arc(hole.x, hole.y, outer, 0, Math.PI * 2);
    ctx.fill('evenodd');

    gradient.addColorStop(0, FOG_CLEAR);
    gradient.addColorStop(1, FOG_COLOR);
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(hole.x, hole.y, outer, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawGoalArrow(visible) {
    const target = findHiddenGoal(visible);
    if (!target) {
      return;
    }
    const angle = Math.atan2(target.y - hole.y, target.x - hole.x);
    const radiusX = hole.radius * 1.12 + ARROW_GAP + Math.sin(clock * ARROW_PULSE_SPEED) * 3;
    const radiusY = radiusX * CAMERA_TILT + ARROW_LABEL_GAP * (0.5 + Math.max(0, Math.sin(angle)));

    ctx.save();
    ctx.translate(hole.x + Math.cos(angle) * radiusX, hole.y + Math.sin(angle) * radiusY);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(ARROW_SIZE, 0);
    ctx.lineTo(-ARROW_SIZE * 0.7, -ARROW_SIZE * 0.85);
    ctx.lineTo(-ARROW_SIZE * 0.3, 0);
    ctx.lineTo(-ARROW_SIZE * 0.7, ARROW_SIZE * 0.85);
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 6;
    ctx.strokeStyle = TEXT_OUTLINE;
    ctx.stroke();
    ctx.fillStyle = ARROW_COLOR;
    ctx.fill();
    ctx.restore();
  }

  // The arrow helps with the last pieces only, and only while none of them can be seen.
  function findHiddenGoal(visible) {
    const activeType = level.ordered ? getActiveGoal() : null;
    const types = Object.keys(level.goals).filter(function (type) {
      return progress[type] < level.goals[type] && (!activeType || type === activeType);
    });
    const missing = types.reduce(function (total, type) {
      return total + level.goals[type] - progress[type];
    }, 0);
    const wanted = (activeType ? [activeType] : Object.keys(level.goals)).reduce(function (total, type) {
      return total + level.goals[type];
    }, 0);
    if (missing > Math.max(ARROW_MIN_PIECES, wanted * ARROW_SHARE)) {
      return null;
    }

    const clearRadius = level.fog ? hole.radius * FOG_HOLE_FACTOR + screen.width * FOG_BASE : Infinity;
    let best = null;
    let bestDistance = Infinity;
    for (const object of objects) {
      if (!types.includes(object.type) || object.layers.length === 0) {
        continue;
      }
      const distance = Math.hypot(object.x - hole.x, object.y - hole.y);
      if (isVisible(object, visible) && distance < clearRadius) {
        return null;
      }
      const cost = distance + (hole.fits(object) ? 0 : world.width + world.height);
      if (cost < bestDistance) {
        best = object;
        bestDistance = cost;
      }
    }
    return best;
  }

  function drawStuckObject() {
    const wobble = Math.sin(clock * STUCK_WOBBLE_SPEED) * STUCK_WOBBLE_ANGLE * (1 + stuckTime / STUCK_LIMIT);

    ctx.save();
    hole.clipSwallowArea(ctx);
    ctx.translate(hole.x, hole.y + stuck.radius * STUCK_SINK);
    ctx.rotate(wobble);
    drawObjectShape(ctx, stuck, 0, 0);
    ctx.restore();
  }

  function drawStuckMeter() {
    const radiusX = hole.radius * 1.12 + 6;
    const progressRatio = Math.min(1, stuckTime / STUCK_LIMIT);

    ctx.save();
    ctx.strokeStyle = STUCK_COLOR;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(hole.x, hole.y, radiusX, radiusX * CAMERA_TILT, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progressRatio);
    ctx.stroke();
    ctx.restore();

    drawOutlinedText('Stuck! Bump it out', hole.x, hole.y + hole.radius * CAMERA_TILT + 20, LABEL_FONT, 1, STUCK_COLOR);
  }

  function getVisibleArea() {
    return {
      left: camera.x - fit.x / fit.scale,
      top: camera.y - fit.y / fit.scale,
      right: camera.x + (view.width - fit.x) / fit.scale,
      bottom: camera.y + (view.height - fit.y) / fit.scale
    };
  }

  function isVisible(object, visible) {
    const r = object.radius;
    const height = r * (SPRITE_TOP + object.layers.length * 1.4);
    return object.x + r * SPRITE_LEFT > visible.left
      && object.x - r * SPRITE_LEFT < visible.right
      && object.y + r > visible.top
      && object.y - height < visible.bottom;
  }

  function drawFloor(visible) {
    const scale = view.ratio * fit.scale;
    if (!floorTile || floorTile.floor !== level.floor || floorTile.scale !== scale) {
      floorTile = createFloorTile(level.floor, screen.width, scale);
      floorTile.floor = level.floor;
      floorTile.scale = scale;
    }
    const tile = floorTile;
    for (let row = Math.floor(visible.top / tile.height); row * tile.height < visible.bottom; row++) {
      for (let column = Math.floor(visible.left / tile.width); column * tile.width < visible.right; column++) {
        ctx.drawImage(tile.canvas, column * tile.width, row * tile.height, tile.width + 0.5, tile.height + 0.5);
      }
    }
  }

  function drawSizeLabel() {
    const text = isMaxSize() ? 'Max Size' : 'Size ' + getSizeLevel();
    drawOutlinedText(text, hole.x, hole.y + hole.radius * CAMERA_TILT + 20, LABEL_FONT, 1);
  }

  function drawSizeRing() {
    const radiusX = hole.radius * 1.12 + 6;
    const radiusY = radiusX * CAMERA_TILT;
    const growth = Math.max(0, hole.radius / startRadius - 1) / SIZE_STEP;
    const ratio = isMaxSize() ? 1 : growth - Math.floor(growth);

    ctx.save();
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = RING_TRACK_COLOR;
    ctx.beginPath();
    ctx.ellipse(hole.x, hole.y, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (ratio > 0) {
      ctx.strokeStyle = RING_COLOR;
      ctx.beginPath();
      ctx.ellipse(hole.x, hole.y, radiusX, radiusY, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.stroke();
    }
    ctx.restore();
  }

  function getSizeLevel() {
    return 1 + Math.max(0, Math.floor((hole.radius / startRadius - 1) / SIZE_STEP));
  }

  function isMaxSize() {
    return hole.targetRadius >= hole.maxRadius;
  }

  function drawPopups() {
    popups.forEach(function (popup) {
      const progressRatio = popup.age / POPUP_DURATION;
      drawOutlinedText(popup.text, popup.x, popup.y - progressRatio * POPUP_RISE, POPUP_FONT, 1 - progressRatio, popup.color);
    });
  }

  function drawOutlinedText(text, x, y, font, alpha, color) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = TEXT_OUTLINE;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color || TEXT_COLOR;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function preventDefault(event) {
    event.preventDefault();
  }
})();