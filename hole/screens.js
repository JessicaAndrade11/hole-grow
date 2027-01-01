const GOAL_ICON_SIZE = 36;
const GOAL_SOURCE_SIZE = 240;
const GOAL_POP_TIME = 260;
const CHALLENGES = [
  { key: 'bombs', label: 'Avoid bombs', mark: '💣' },
  { key: 'ordered', label: 'In order', mark: '🔢' },
  { key: 'fog', label: 'Dark', mark: '🌙' },
  { key: 'maxSize', label: 'Small hole', mark: '🤏' }
];
const LOGO_WIDTH = 220;
const LOGO_HEIGHT = 140;

class Screens {
  constructor(handlers) {
    this.startScreen = document.getElementById('start-screen');
    this.levelsScreen = document.getElementById('levels-screen');
    this.levelList = document.getElementById('level-list');
    this.hud = document.getElementById('hud');
    this.levelTitle = document.getElementById('level-title');
    this.goalList = document.getElementById('goals');
    this.pausePanel = document.getElementById('pause');
    this.completePanel = document.getElementById('complete');
    this.lostPanel = document.getElementById('lost');
    this.completeTitle = document.getElementById('complete-title');
    this.nextButton = document.getElementById('next');
    this.rotatePanel = document.getElementById('rotate');
    this.challenge = document.getElementById('challenge');
    this.hearts = document.getElementById('hearts');
    this.lostTitle = document.getElementById('lost-title');
    this.lostText = document.getElementById('lost-text');
    this.continueButton = document.getElementById('continue-level');
    this.playButton = document.getElementById('play');
    this.timer = document.getElementById('timer');
    this.completeStars = document.getElementById('complete-stars');
    this.completeText = document.getElementById('complete-text');
    this.onSelectLevel = handlers.onSelectLevel;
    this.items = {};

    bindClick('play', handlers.onPlay);
    bindClick('continue-level', handlers.onContinue);
    bindClick('levels-back', handlers.onBack);
    bindClick('pause-button', handlers.onPause);
    bindClick('resume', handlers.onResume);
    bindClick('restart', handlers.onRestart);
    bindClick('pause-levels', handlers.onLevels);
    bindClick('next', handlers.onNext);
    bindClick('replay', handlers.onRestart);
    bindClick('complete-levels', handlers.onLevels);
    bindClick('retry', handlers.onRestart);
    bindClick('lost-levels', handlers.onLevels);
    bindClick('home', goHome);
    bindClick('pause-home', goHome);

    drawLogo(document.getElementById('logo'));
    document.querySelectorAll('.version').forEach(function (label) {
      label.textContent = 'Version ' + APP_VERSION;
    });
  }

  showStart(continueIndex) {
    const canContinue = continueIndex !== null;
    if (canContinue) {
      this.continueButton.textContent = 'Continue Level ' + (continueIndex + 1);
    }
    this.continueButton.classList.toggle('hidden', !canContinue);
    this.playButton.classList.toggle('secondary', canContinue);
    this.showOnly(this.startScreen);
  }

  showLevels(levels, completed, stars) {
    const currentTile = fillLevelGrid(this.levelList, levels.length, function (index) {
      const unlocked = index === 0 || completed.has(index - 1);
      const done = completed.has(index);
      const level = levels[index];
      const challenges = getChallenges(level);
      return {
        unlocked: unlocked,
        done: done,
        label: [level.name, level.theme].concat(challenges.map(function (challenge) {
          return challenge.label;
        })).join(', '),
        parts: [
          createLevelPart('level-marks', challenges.map(function (challenge) {
            return challenge.mark;
          }).join('')),
          createLevelPart('level-number', String(index + 1)),
          createLevelPart('level-state', getLevelState(unlocked, done, stars[index]))
        ]
      };
    }, this.onSelectLevel);

    this.showOnly(this.levelsScreen);
    if (currentTile) {
      currentTile.scrollIntoView({ block: 'center' });
    }
  }

  showGame(level) {
    const challenges = getChallenges(level).map(function (challenge) {
      return challenge.mark + ' ' + challenge.label;
    });

    this.levelTitle.textContent = level.name + ' · ' + level.theme;
    this.challenge.textContent = challenges.join(' · ');
    this.challenge.classList.toggle('hidden', challenges.length === 0);
    this.hearts.classList.toggle('hidden', !level.bombs);
    this.showGoals(level.goals);
    this.showOnly(this.hud);
  }

  updateTimer(seconds) {
    this.timer.textContent = formatTime(seconds);
  }

  updateHearts(count, max) {
    this.hearts.replaceChildren();
    for (let index = 0; index < max; index++) {
      const heart = document.createElement('span');
      heart.className = 'heart';
      heart.classList.toggle('empty', index >= count);
      heart.textContent = '♥';
      this.hearts.append(heart);
    }
  }

  showGoals(goals) {
    this.goalList.replaceChildren();
    this.items = {};

    Object.keys(goals).forEach(function (type) {
      const item = document.createElement('li');
      const icon = document.createElement('canvas');
      const label = document.createElement('span');

      item.className = 'goal';
      drawGoalIcon(icon, type);
      item.append(icon, label);
      this.goalList.append(item);
      this.items[type] = { item: item, icon: icon, label: label, remaining: null };
    }, this);
  }

  updateGoals(goals, progress, activeType) {
    const types = Object.keys(goals);
    const activeIndex = types.indexOf(activeType);

    types.forEach(function (type, index) {
      const remaining = Math.max(0, goals[type] - progress[type]);
      const entry = this.items[type];
      if (entry.remaining !== null && remaining < entry.remaining) {
        entry.icon.animate([
          { transform: 'scale(1)' },
          { transform: 'scale(1.3) translateY(-3px)', offset: 0.4 },
          { transform: 'scale(1)' }
        ], GOAL_POP_TIME);
      }
      entry.remaining = remaining;
      entry.label.textContent = remaining === 0 ? '✔' : String(remaining);
      entry.item.classList.toggle('done', remaining === 0);
      entry.item.classList.toggle('active', activeIndex >= 0 && index === activeIndex);
      entry.item.classList.toggle('locked', activeIndex >= 0 && index > activeIndex);
    }, this);
  }

  showPause() {
    this.pausePanel.classList.remove('hidden');
  }

  showComplete(isLastLevel, seconds, times) {
    const stars = getStars(seconds, times);
    const goal = stars === 3 ? '' : '\n' + formatStars(stars + 1) + ' in ' + formatTime(stars === 2 ? times.three : times.two);
    this.completeText.textContent = 'Time ' + formatTime(seconds) + goal;
    this.completeStars.setAttribute('aria-label', stars + ' of 3 stars');
    this.completeStars.replaceChildren();
    for (let index = 0; index < MAX_STARS; index++) {
      const star = document.createElement('span');
      star.className = 'star';
      star.classList.toggle('empty', index >= stars);
      star.textContent = '★';
      this.completeStars.append(star);
    }
    this.completeTitle.textContent = isLastLevel ? 'All Levels Complete!' : 'Level Complete!';
    this.nextButton.classList.toggle('hidden', isLastLevel);
    this.completePanel.classList.remove('hidden');
  }

  showRotate(visible) {
    this.rotatePanel.classList.toggle('hidden', !visible);
  }

  showLost(title, text) {
    this.lostTitle.textContent = title;
    this.lostText.textContent = text;
    this.lostPanel.classList.remove('hidden');
  }

  hideOverlays() {
    this.pausePanel.classList.add('hidden');
    this.completePanel.classList.add('hidden');
    this.lostPanel.classList.add('hidden');
  }

  showOnly(element) {
    [this.startScreen, this.levelsScreen, this.hud].forEach(function (screen) {
      screen.classList.toggle('hidden', screen !== element);
    });
    this.hideOverlays();
  }
}

function bindClick(id, handler) {
  document.getElementById(id).addEventListener('click', handler);
}

function goHome() {
  window.location.href = 'index.html';
}

function getChallenges(level) {
  return CHALLENGES.filter(function (challenge) {
    return Boolean(level[challenge.key]);
  });
}

function getLevelState(unlocked, done, stars) {
  if (stars) {
    return formatStars(stars);
  }
  if (done) {
    return '✔';
  }
  return unlocked ? '▶' : '🔒';
}

// Objects have very different shapes, so each icon is cropped and enlarged to fill its space.
function drawGoalIcon(canvas, type) {
  const ratio = window.devicePixelRatio || 1;
  const source = document.createElement('canvas');
  const sourceCtx = source.getContext('2d', { willReadFrequently: true });
  const size = GOAL_ICON_SIZE * ratio;

  source.width = GOAL_SOURCE_SIZE;
  source.height = GOAL_SOURCE_SIZE;
  sourceCtx.translate(GOAL_SOURCE_SIZE / 2, GOAL_SOURCE_SIZE * 0.75);
  drawObjectIcon(sourceCtx, type, GOAL_SOURCE_SIZE * 0.2);

  const box = findDrawnArea(sourceCtx.getImageData(0, 0, GOAL_SOURCE_SIZE, GOAL_SOURCE_SIZE));
  const scale = Math.min(size / box.width, size / box.height);
  const width = box.width * scale;
  const height = box.height * scale;
  canvas.width = size;
  canvas.height = size;
  canvas.getContext('2d').drawImage(source, box.x, box.y, box.width, box.height,
    (size - width) / 2, (size - height) / 2, width, height);
}

function findDrawnArea(image) {
  let left = image.width;
  let right = 0;
  let top = image.height;
  let bottom = 0;
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      if (image.data[(y * image.width + x) * 4 + 3] > 0) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
    }
  }
  return { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
}

function drawLogo(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const ctx = canvas.getContext('2d');
  const hole = new Hole();

  canvas.width = LOGO_WIDTH * ratio;
  canvas.height = LOGO_HEIGHT * ratio;
  ctx.scale(ratio, ratio);

  hole.setSize(46, 46);
  hole.placeAt(LOGO_WIDTH / 2, LOGO_HEIGHT - 40);
  hole.draw(ctx);

  [
    { type: 'flower', x: 30, y: LOGO_HEIGHT - 18, radius: 12 },
    { type: 'gift', x: LOGO_WIDTH - 30, y: LOGO_HEIGHT - 16, radius: 16 },
    { type: 'donut', x: LOGO_WIDTH / 2, y: LOGO_HEIGHT - 6, radius: 14 }
  ].forEach(function (object) {
    object.layers = [{ color: getObjectDefinition(object.type).colors[0], offset: 0 }];
    drawObjectShape(ctx, object, object.x, object.y);
  });
}