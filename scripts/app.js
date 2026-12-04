/*!
 * DARIN? — Proprietary application source
 * Copyright (c) 2026 DARIN?. All rights reserved.
 * SPDX-FileCopyrightText: 2026 DARIN?
 * SPDX-License-Identifier: LicenseRef-DARIN-Proprietary
 * See the root LICENSE file for terms.
 */

(() => {
  const year = document.getElementById("copyrightYear");
  if (year) year.textContent = String(new Date().getFullYear());

  if (window.DARIN_PALETTES) window.DARIN_PALETTES.applyRandom();
  if (window.DARIN_PARALLAX) window.DARIN_PARALLAX.init();
  if (window.DARIN_PLAYER) window.DARIN_PLAYER.init();
  if (window.DARIN_PWA) window.DARIN_PWA.init();
})();
