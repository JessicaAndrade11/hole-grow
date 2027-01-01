(function () {
  const BACKUP_APP = 'pocket-games';
  const OLD_BACKUP_APP = 'hole-grow';
  const BACKUP_VERSION = 1;

  const panel = document.getElementById('backup');
  const status = document.getElementById('backup-status');
  const fileInput = document.getElementById('backup-file');
  let restored = false;

  bindClick('open-backup', openBackup);
  bindClick('backup-save', saveBackup);
  bindClick('backup-restore', function () {
    fileInput.click();
  });
  bindClick('backup-close', closeBackup);
  fileInput.addEventListener('change', restoreBackup);

  function openBackup() {
    const progress = readProgress();
    showStatus('Levels done:\n' + describeProgress(progress.holeGrow, progress.sandCars));
    panel.classList.remove('hidden');
  }

  function closeBackup() {
    panel.classList.add('hidden');
    if (restored) {
      location.reload();
    }
  }

  function readProgress() {
    return {
      holeGrow: loadCompletedLevels(Infinity),
      holeStars: loadHoleStars(),
      holeLastLevel: loadHoleLastLevel(Infinity),
      sandCars: loadSandProgress(Infinity),
      sandLastLevel: loadSandLastLevel(Infinity)
    };
  }

  function saveBackup() {
    const progress = readProgress();
    const content = JSON.stringify({
      app: BACKUP_APP,
      version: BACKUP_VERSION,
      savedAt: new Date().toISOString(),
      holeGrow: Array.from(progress.holeGrow),
      holeStars: progress.holeStars,
      holeLastLevel: progress.holeLastLevel,
      sandCars: Array.from(progress.sandCars),
      sandLastLevel: progress.sandLastLevel
    });
    const file = new File([content], getBackupName(), { type: 'application/json' });

    if (!navigator.canShare || !navigator.canShare({ files: [file] })) {
      downloadBackup(file);
      return;
    }
    navigator.share({ files: [file] }).then(function () {
      showStatus('Backup created!');
    }).catch(function (error) {
      if (error.name !== 'AbortError') {
        downloadBackup(file);
      }
    });
  }

  function downloadBackup(file) {
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    link.click();
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 60000);
    showStatus('Backup created!');
  }

  function restoreBackup() {
    const file = fileInput.files[0];
    fileInput.value = '';
    if (!file) {
      return;
    }
    file.text().then(function (content) {
      const backup = parseBackup(content);
      if (!backup) {
        showStatus('This is not a valid backup file.');
        return;
      }
      applyBackup(backup);
    }).catch(function () {
      showStatus('Could not read this file.');
    });
  }

  function parseBackup(content) {
    try {
      const data = JSON.parse(content);
      const valid = data && [BACKUP_APP, OLD_BACKUP_APP].includes(data.app) && data.version === BACKUP_VERSION
        && isLevelList(data.holeGrow) && isLevelList(data.sandCars);
      return valid ? data : null;
    } catch (error) {
      return null;
    }
  }

  function isLevelList(list) {
    return Array.isArray(list) && list.every(isLevelIndex);
  }

  function isLevelIndex(value) {
    return Number.isInteger(value) && value >= 0;
  }

  // Merge with the current progress, so an old backup never removes finished levels.
  function applyBackup(backup) {
    const current = readProgress();
    const holeGrow = new Set([...current.holeGrow, ...backup.holeGrow]);
    const sandCars = new Set([...current.sandCars, ...backup.sandCars]);
    const saved = saveCompletedLevels(holeGrow) && saveSandProgress(sandCars)
      && saveHoleStars(mergeStars(current.holeStars, cleanHoleStars(backup.holeStars)));

    if (!saved) {
      showStatus('Could not save the progress on this device.');
      return;
    }
    if (current.holeLastLevel === null && isLevelIndex(backup.holeLastLevel)) {
      saveHoleLastLevel(backup.holeLastLevel);
    }
    if (current.sandLastLevel === null && isLevelIndex(backup.sandLastLevel)) {
      saveSandLastLevel(backup.sandLastLevel);
    }
    restored = true;
    showStatus('Restored! Levels done:\n' + describeProgress(holeGrow, sandCars));
  }

  function mergeStars(first, second) {
    const stars = Object.assign({}, first);
    Object.keys(second).forEach(function (index) {
      stars[index] = Math.max(second[index], stars[index] || 0);
    });
    return stars;
  }

  function describeProgress(holeGrow, sandCars) {
    return 'Hole Grow ' + holeGrow.size + ', Sand Cars ' + sandCars.size + '.';
  }

  function getBackupName() {
    const now = new Date();
    const parts = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(function (part) {
      return String(part).padStart(2, '0');
    });
    return 'pocket-games-backup-' + parts.join('-') + '.json';
  }

  function showStatus(text) {
    status.textContent = text;
  }

  function bindClick(id, handler) {
    document.getElementById(id).addEventListener('click', handler);
  }
})();
