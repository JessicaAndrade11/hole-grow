const STORAGE_KEY = 'hole-grow-progress';

function loadCompletedLevels(levelCount) {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!data || !Array.isArray(data.completed)) {
      return new Set();
    }
    return new Set(data.completed.filter(function (index) {
      return Number.isInteger(index) && index >= 0 && index < levelCount;
    }));
  } catch (error) {
    return new Set();
  }
}

function saveCompletedLevels(completed) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ completed: Array.from(completed) }));
    return true;
  } catch (error) {
    return false;
  }
}

const HOLE_LAST_LEVEL_KEY = 'hole-grow-last-level';
const HOLE_STARS_KEY = 'hole-grow-stars';
const HOLE_SESSION_KEY = 'hole-grow-session';

function loadHoleLastLevel(levelCount) {
  const index = readStored(HOLE_LAST_LEVEL_KEY);
  return Number.isInteger(index) && index >= 0 && index < levelCount ? index : null;
}

function saveHoleLastLevel(index) {
  return writeStored(HOLE_LAST_LEVEL_KEY, index);
}

function loadHoleStars() {
  return cleanHoleStars(readStored(HOLE_STARS_KEY));
}

function saveHoleStars(stars) {
  return writeStored(HOLE_STARS_KEY, stars);
}

function cleanHoleStars(data) {
  const stars = {};
  if (data && typeof data === 'object') {
    Object.keys(data).forEach(function (index) {
      if (/^\d+$/.test(index) && [1, 2, 3].includes(data[index])) {
        stars[index] = data[index];
      }
    });
  }
  return stars;
}

function loadHoleSession() {
  return readStored(HOLE_SESSION_KEY);
}

function saveHoleSession(session) {
  return writeStored(HOLE_SESSION_KEY, session);
}

function clearHoleSession() {
  return removeStored(HOLE_SESSION_KEY);
}
