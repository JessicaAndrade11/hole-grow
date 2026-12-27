const SAND_STORAGE_KEY = 'sand-cars-progress';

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