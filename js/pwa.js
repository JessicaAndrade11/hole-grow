(function () {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') {
    return;
  }

  const startScreen = document.getElementById('start-screen');
  let controlled = Boolean(navigator.serviceWorker.controller);
  let updateReady = false;
  let registration = null;

  navigator.serviceWorker.addEventListener('controllerchange', function () {
    if (!controlled) {
      controlled = true;
      return;
    }
    if (!updateReady) {
      updateReady = true;
      new MutationObserver(reloadWhenIdle).observe(document.body, {
        subtree: true,
        attributes: true,
        attributeFilter: ['class']
      });
      reloadWhenIdle();
    }
  });

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && registration) {
      registration.update().catch(ignore);
    }
  });

  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (result) {
      registration = result;
    }).catch(ignore);
  });

  // Never interrupt a level or an open panel: the new version waits for the start screen.
  function reloadWhenIdle() {
    const idle = !startScreen.classList.contains('hidden')
      && !document.querySelector('.overlay:not(.hidden)');
    if (idle) {
      location.reload();
    }
  }

  function ignore() {
    return null;
  }
})();
