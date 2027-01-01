(function () {
  const landscape = window.matchMedia('(orientation: landscape)');

  document.querySelector('.version').textContent = 'Version ' + APP_VERSION;
  document.addEventListener('gesturestart', function (event) {
    event.preventDefault();
  });
  window.addEventListener('pageshow', showProgress);
  landscape.addEventListener('change', updateRotate);
  updateRotate();

  function showProgress() {
    document.querySelectorAll('.game-card').forEach(function (card) {
      const total = Number(card.dataset.levels);
      const hole = card.dataset.game === 'hole';
      const done = (hole ? loadCompletedLevels(total) : loadSandProgress(total)).size;
      const stars = hole ? countStars(loadHoleStars()) : 0;
      card.querySelector('.game-progress').textContent = done + ' of ' + total + ' levels' + (stars > 0 ? ' · ★ ' + stars : '');
      card.querySelector('.game-bar span').style.width = done / total * 100 + '%';
    });
  }

  function countStars(stars) {
    return Object.values(stars).reduce(function (total, count) {
      return total + count;
    }, 0);
  }

  function updateRotate() {
    document.getElementById('rotate').classList.toggle('hidden', !landscape.matches);
  }
})();
