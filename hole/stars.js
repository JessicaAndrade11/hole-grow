// Star times come from the bot times. Raise STAR_PACE to make the stars easier.
const MAX_STARS = 3;
const STAR_PACE = 1.8;
const STAR_EXTRA_SECONDS = 8;
const TWO_STAR_PACE = 1.7;
const BOMB_PACE = 1.15;
const FOG_PACE = 1.4;
const STAR_TIME_STEP = 5;

function getStarTimes(level, index) {
  const pace = STAR_PACE * (level.bombs ? BOMB_PACE : 1) * (level.fog ? FOG_PACE : 1);
  const three = roundStarTime(LEVEL_BOT_TIMES[index] * pace + STAR_EXTRA_SECONDS);
  return { three: three, two: roundStarTime(three * TWO_STAR_PACE) };
}

function getStars(seconds, times) {
  if (seconds <= times.three) {
    return 3;
  }
  return seconds <= times.two ? 2 : 1;
}

function formatStars(count) {
  return '★'.repeat(count) + '☆'.repeat(MAX_STARS - count);
}

function formatTime(seconds) {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
}

function roundStarTime(seconds) {
  return Math.ceil(seconds / STAR_TIME_STEP) * STAR_TIME_STEP;
}
