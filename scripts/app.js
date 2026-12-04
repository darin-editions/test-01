(() => {
  // 1. Apply randomized badge color palette on every open/refresh
  if (window.DARIN_PALETTES) {
    window.DARIN_PALETTES.applyRandom();
  }

  // 2. Initialize responsive spatial parallax (desktop mouse + mobile gyroscope)
  const motionPermBtn = document.getElementById("motionPermBtn");
  if (window.DARIN_PARALLAX) {
    window.DARIN_PARALLAX.init(motionPermBtn);
  }

  // 3. Initialize mobile-first video player
  if (window.DARIN_PLAYER) {
    window.DARIN_PLAYER.init();
  }

  // 4. Register Service Worker & PWA install prompt
  const installAppBtn = document.getElementById("installAppBtn");
  if (window.DARIN_PWA) {
    window.DARIN_PWA.init(installAppBtn);
  }
})();
