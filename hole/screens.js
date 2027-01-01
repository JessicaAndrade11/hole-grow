const GOAL_ICON_SIZE = 28;
const GOAL_ICON_RADIUS = 7;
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
    this.levelList.replaceChildren();

    levels.forEach(function (level, index) {
      const unlocked = index === 0 || completed.has(index - 1);
      const done = completed.has(index);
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
      name.textContent = level.name;
      theme.className = 'level-theme';
      theme.textContent = [level.theme].concat(getChallengeLabels(level)).join(' · ');
      status.className = 'level-status';
      status.textContent = stars[index] ? formatStars(stars[index]) : getLevelStatus(unlocked, done);
      status.classList.toggle('stars', Boolean(stars[index]));

      card.append(name, theme, status);
      card.addEventListener('click', this.onSelectLevel.bind(null, index));
      item.append(card);
      this.levelList.append(item);
    }, this);

    this.showOnly(this.levelsScreen);

    const nextCard = this.levelList.querySelector('.level-card:not(.done):not(:disabled)');
    if (nextCard) {
      nextCard.scrollIntoView({ block: 'center' });
    }
  }

  showGame(level) {
    const challenges = getChallengeLabels(level);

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
      this.items[type] = { item: item, label: label };
    }, this);
  }

  updateGoals(goals, progress, activeType) {
    const types = Object.keys(goals);
    const activeIndex = types.indexOf(activeType);

    types.forEach(function (type, index) {
      const remaining = Math.max(0, goals[type] - progress[type]);
      const entry = this.items[type];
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

function getChallengeLabels(level) {
  const labels = [];
  if (level.bombs) {
    labels.push('Avoid bombs');
  }
  if (level.ordered) {
    labels.push('In order');
  }
  if (level.fog) {
    labels.push('Dark');
  }
  if (level.maxSize) {
    labels.push('Small hole');
  }
  return labels;
}

function getLevelStatus(unlocked, done) {
  if (done) {
    return '✔';
  }
  return unlocked ? '▶' : '🔒';
}

function drawGoalIcon(canvas, type) {
  const ratio = window.devicePixelRatio || 1;
  const ctx = canvas.getContext('2d');

  canvas.width = GOAL_ICON_SIZE * ratio;
  canvas.height = GOAL_ICON_SIZE * ratio;
  ctx.scale(ratio, ratio);
  ctx.translate(GOAL_ICON_SIZE / 2, GOAL_ICON_SIZE - 3);
  drawObjectIcon(ctx, type, GOAL_ICON_RADIUS);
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