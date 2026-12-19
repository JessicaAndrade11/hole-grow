(function () {
  const HOLE_START_SIZE = 0.075;
  const HOLE_MAX_SIZE = 0.3;
  const LAYER_DELAY = 0.18;
  const COMPLETE_DELAY = 0.7;
  const MAX_FRAME_TIME = 0.05;
  const FLOOR_COLUMNS = 6;

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const view = { width: 0, height: 0 };
  const hole = new Hole();
  const completedLevels = loadCompletedLevels(LEVELS.length);
  const screens = new Screens({
    onPlay: showLevels,
    onBack: showStart,
    onSelectLevel: startLevel,
    onPause: pause,
    onResume: resume,
    onRestart: restartLevel,
    onLevels: showLevels,
    onNext: nextLevel
  });
  let state = 'menu';
  let levelIndex = 0;
  let level = LEVELS[levelIndex];
  let objects = [];
  let pieces = [];
  let progress = {};
  let completeTimer = 0;
  let drag = null;
  let lastTime = 0;

  window.addEventListener('resize', resize);
  document.addEventListener('gesturestart', preventDefault);
  document.addEventListener('visibilitychange', pauseWhenHidden);
  canvas.addEventListener('pointerdown', startDrag);
  canvas.addEventListener('pointermove', moveDrag);
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  resize();
  screens.showStart();
  requestAnimationFrame(frame);

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    view.width = window.innerWidth;
    view.height = window.innerHeight;
    canvas.width = Math.round(view.width * ratio);
    canvas.height = Math.round(view.height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    if (state !== 'menu') {
      startLevel(levelIndex);
    }
  }

  function showStart() {
    state = 'menu';
    screens.showStart();
  }

  function showLevels() {
    state = 'menu';
    screens.showLevels(LEVELS, completedLevels);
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
    state = 'playing';
    levelIndex = index;
    level = LEVELS[levelIndex];
    objects = createObjects(level, view);
    pieces = [];
    completeTimer = 0;
    drag = null;
    lastTime = 0;

    progress = {};
    Object.keys(level.goals).forEach(function (type) {
      progress[type] = 0;
    });

    hole.setSize(view.width * HOLE_START_SIZE, view.width * HOLE_MAX_SIZE);
    hole.placeAt(view.width / 2, view.height / 2);

    screens.showGame(level);
    screens.updateGoals(level.goals, progress);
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
    const x = drag.holeX + (event.clientX - drag.startX);
    const y = drag.holeY + (event.clientY - drag.startY);
    hole.moveTo(x, y, view);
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
    hole.update(dt, view);

    if (state === 'playing') {
      eatObjects(dt);
    } else if (completeTimer > 0) {
      completeTimer -= dt;
      if (completeTimer <= 0) {
        screens.showComplete(levelIndex === LEVELS.length - 1);
      }
    }

    pieces.forEach(function (piece) {
      piece.update(dt, hole);
    });
    pieces = pieces.filter(function (piece) {
      return !piece.done;
    });
  }

  function eatObjects(dt) {
    objects.forEach(function (object) {
      object.cooldown = Math.max(0, object.cooldown - dt);
      if (state === 'playing' && object.cooldown === 0 && hole.canEat(object)) {
        eatTopLayer(object);
      }
    });
    objects = objects.filter(function (object) {
      return object.layers.length > 0;
    });
  }

  function eatTopLayer(object) {
    const index = object.layers.length - 1;
    pieces.push(new FallingPiece(object, index));
    hole.grow(object.radius * getLayerScale(object.type, index));
    object.layers.pop();
    object.cooldown = LAYER_DELAY;

    if (object.type in progress) {
      progress[object.type]++;
      screens.updateGoals(level.goals, progress);
      checkLevelComplete();
    }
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
    }
  }

  function render() {
    drawFloor();
    hole.draw(ctx);

    const items = objects.concat(pieces).sort(function (first, second) {
      return first.y - second.y;
    });
    items.forEach(function (item) {
      if (item instanceof FallingPiece) {
        item.draw(ctx, hole);
      } else {
        drawObject(ctx, item);
      }
    });
  }

  function drawFloor() {
    const tileWidth = view.width / FLOOR_COLUMNS;
    const tileHeight = tileWidth * CAMERA_TILT;

    for (let row = 0; row * tileHeight < view.height; row++) {
      for (let column = 0; column < FLOOR_COLUMNS; column++) {
        ctx.fillStyle = level.floor[(row + column) % 2];
        ctx.fillRect(column * tileWidth, row * tileHeight, tileWidth + 1, tileHeight + 1);
      }
    }
  }

  function preventDefault(event) {
    event.preventDefault();
  }
})();