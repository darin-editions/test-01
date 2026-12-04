(() => {
  if (window.DARIN_PALETTES) window.DARIN_PALETTES.applyRandom();
  if (window.DARIN_PARALLAX) window.DARIN_PARALLAX.init();
  if (window.DARIN_PLAYER) window.DARIN_PLAYER.init();
  if (window.DARIN_PWA) window.DARIN_PWA.init(document.getElementById("installAppBtn"));
})();
