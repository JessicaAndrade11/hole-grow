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