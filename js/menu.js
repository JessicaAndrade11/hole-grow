(function () {
  const landscape = window.matchMedia('(orientation: landscape)');

  document.querySelector('.version').textContent = 'Version ' + APP_VERSION;
  document.addEventListener('gesturestart', function (event) {
    event.preventDefault();
  });
  landscape.addEventListener('change', updateRotate);
  updateRotate();

  function updateRotate() {
    document.getElementById('rotate').classList.toggle('hidden', !landscape.matches);
  }
})();
