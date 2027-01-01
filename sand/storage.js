const SAND_STORAGE_KEY = 'sand-cars-progress';
const SAND_LAST_LEVEL_KEY = 'sand-cars-last-level';

function loadSandProgress(levelCount) {
  try {
    const data = JSON.parse(localStorage.getItem(SAND_STORAGE_KEY));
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

function saveSandProgress(completed) {
  try {
    localStorage.setItem(SAND_STORAGE_KEY, JSON.stringify({ completed: Array.from(completed) }));
    return true;
  } catch (error) {
    return false;
  }
}

function loadSandLastLevel(levelCount) {
  try {
    const index = JSON.parse(localStorage.getItem(SAND_LAST_LEVEL_KEY));
    return Number.isInteger(index) && index >= 0 && index < levelCount ? index : null;
  } catch (error) {
    return null;
  }
}

function saveSandLastLevel(index) {
  try {
    localStorage.setItem(SAND_LAST_LEVEL_KEY, String(index));
    return true;
  } catch (error) {
    return false;
  }
}

const SAND_SESSION_KEY = 'sand-cars-session';

function loadSandSession() {
  return readStored(SAND_SESSION_KEY);
}

function saveSandSession(session) {
  return writeStored(SAND_SESSION_KEY, session);
}

function clearSandSession() {
  return removeStored(SAND_SESSION_KEY);
}
