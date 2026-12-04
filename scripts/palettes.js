/*!
 * DARIN? — Proprietary application source
 * Copyright (c) 2026 DARIN?. All rights reserved.
 * SPDX-FileCopyrightText: 2026 DARIN?
 * SPDX-License-Identifier: LicenseRef-DARIN-Proprietary
 * See the root LICENSE file for terms.
 */

(() => {
  const COLOR_PALETTES = [
    { id: "01", deep: "#13071F", mid: "#2B1242", horizon: "#4D1D72", tint: "130, 38, 150", a1: "#F43F8E", a1Rgb: "244, 63, 142", a2: "#FF9E5E", a2Rgb: "255, 158, 94", a3: "#FFF5EB", a3Rgb: "255, 245, 235", a4: "#38BDF8", a4Rgb: "56, 189, 248", ink: "#190826", surface: "rgba(28, 12, 44, 0.76)" },
    { id: "02", deep: "#120A06", mid: "#2A1810", horizon: "#4F2B18", tint: "148, 78, 34", a1: "#E59554", a1Rgb: "229, 149, 84", a2: "#F4E9D7", a2Rgb: "244, 233, 215", a3: "#FFE8C8", a3Rgb: "255, 232, 200", a4: "#B45309", a4Rgb: "180, 83, 9", ink: "#1A0E09", surface: "rgba(30, 17, 11, 0.78)" },
    { id: "03", deep: "#040C1E", mid: "#0A1B3D", horizon: "#173A78", tint: "28, 70, 145", a1: "#F59E0B", a1Rgb: "245, 158, 11", a2: "#38BDF8", a2Rgb: "56, 189, 248", a3: "#FFFBEB", a3Rgb: "255, 251, 235", a4: "#A78BFA", a4Rgb: "167, 139, 250", ink: "#071229", surface: "rgba(9, 22, 50, 0.76)" },
    { id: "04", deep: "#140406", mid: "#350B10", horizon: "#5C131C", tint: "195, 32, 32", a1: "#F43F5E", a1Rgb: "244, 63, 94", a2: "#FBBF24", a2Rgb: "251, 191, 36", a3: "#FBF7EE", a3Rgb: "251, 247, 238", a4: "#FB7185", a4Rgb: "251, 113, 133", ink: "#1D0608", surface: "rgba(34, 9, 13, 0.78)" },
    { id: "05", deep: "#0B0A10", mid: "#1C1626", horizon: "#3D1932", tint: "236, 72, 153", a1: "#EC4899", a1Rgb: "236, 72, 153", a2: "#38BDF8", a2Rgb: "56, 189, 248", a3: "#FAF5EE", a3Rgb: "250, 245, 238", a4: "#F472B6", a4Rgb: "244, 114, 182", ink: "#140A10", surface: "rgba(22, 18, 28, 0.78)" },
    { id: "06", deep: "#040C1D", mid: "#091B3A", horizon: "#184082", tint: "30, 78, 158", a1: "#FACC15", a1Rgb: "250, 204, 21", a2: "#60A5FA", a2Rgb: "96, 165, 250", a3: "#FEFCE8", a3Rgb: "254, 252, 232", a4: "#F472B6", a4Rgb: "244, 114, 182", ink: "#071329", surface: "rgba(8, 24, 52, 0.76)" },
    { id: "07", deep: "#170B22", mid: "#361D4A", horizon: "#5F3680", tint: "112, 62, 152", a1: "#E2C6F2", a1Rgb: "226, 198, 242", a2: "#F472B6", a2Rgb: "244, 114, 182", a3: "#FAF5FF", a3Rgb: "250, 245, 255", a4: "#93C5FD", a4Rgb: "147, 197, 253", ink: "#211130", surface: "rgba(38, 20, 54, 0.76)" },
    { id: "08", deep: "#150A04", mid: "#2D180A", horizon: "#592D12", tint: "172, 88, 32", a1: "#EA883E", a1Rgb: "234, 136, 62", a2: "#F3E4C8", a2Rgb: "243, 228, 200", a3: "#FDE68A", a3Rgb: "253, 230, 138", a4: "#F97316", a4Rgb: "249, 115, 22", ink: "#1F1006", surface: "rgba(35, 18, 8, 0.78)" },
    { id: "09", deep: "#1A040E", mid: "#420A20", horizon: "#731234", tint: "198, 26, 98", a1: "#F43F8E", a1Rgb: "244, 63, 142", a2: "#FDA4AF", a2Rgb: "253, 164, 175", a3: "#FDE4ED", a3Rgb: "253, 228, 237", a4: "#FBBF24", a4Rgb: "251, 191, 36", ink: "#240612", surface: "rgba(46, 7, 23, 0.78)" },
    { id: "10", deep: "#0B130E", mid: "#1E2B22", horizon: "#324C3A", tint: "56, 94, 68", a1: "#E57842", a1Rgb: "229, 120, 66", a2: "#86EFAC", a2Rgb: "134, 239, 172", a3: "#EAE6DA", a3Rgb: "234, 230, 218", a4: "#FCD34D", a4Rgb: "252, 211, 77", ink: "#121D15", surface: "rgba(21, 33, 25, 0.78)" },
    { id: "11", deep: "#06080C", mid: "#10151E", horizon: "#2B131A", tint: "225, 42, 42", a1: "#EF4444", a1Rgb: "239, 68, 68", a2: "#F8FAFC", a2Rgb: "248, 250, 252", a3: "#FCA5A5", a3Rgb: "252, 165, 165", a4: "#F59E0B", a4Rgb: "245, 158, 11", ink: "#0B0E14", surface: "rgba(13, 17, 25, 0.80)" },
    { id: "12", deep: "#07180E", mid: "#14532D", horizon: "#1E7340", tint: "220, 38, 38", a1: "#F43F5E", a1Rgb: "244, 63, 94", a2: "#4ADE80", a2Rgb: "74, 222, 128", a3: "#FAF5EB", a3Rgb: "250, 245, 235", a4: "#FACC15", a4Rgb: "250, 204, 21", ink: "#0A2214", surface: "rgba(14, 44, 26, 0.78)" },
    { id: "13", deep: "#130B05", mid: "#2D1B0E", horizon: "#54351A", tint: "202, 140, 50", a1: "#EAB046", a1Rgb: "234, 176, 70", a2: "#FBF6E8", a2Rgb: "251, 246, 232", a3: "#FDE68A", a3Rgb: "253, 230, 138", a4: "#EF4444", a4Rgb: "239, 68, 68", ink: "#1A0F07", surface: "rgba(35, 21, 11, 0.78)" },
    { id: "14", deep: "#0A0F09", mid: "#1A2218", horizon: "#2B4028", tint: "58, 130, 58", a1: "#6CC458", a1Rgb: "108, 196, 88", a2: "#EBE8DC", a2Rgb: "235, 232, 220", a3: "#A3E635", a3Rgb: "163, 230, 53", a4: "#F59E0B", a4Rgb: "245, 158, 11", ink: "#0E150D", surface: "rgba(20, 27, 18, 0.80)" },
    { id: "15", deep: "#050B16", mid: "#0F172A", horizon: "#153D54", tint: "16, 150, 185", a1: "#22D3EE", a1Rgb: "34, 211, 238", a2: "#F43F5E", a2Rgb: "244, 63, 94", a3: "#E4FAFC", a3Rgb: "228, 250, 252", a4: "#FACC15", a4Rgb: "250, 204, 21", ink: "#071020", surface: "rgba(11, 21, 40, 0.78)" },
    { id: "16", deep: "#051829", mid: "#0C3B5E", horizon: "#175C88", tint: "224, 125, 10", a1: "#F59E0B", a1Rgb: "245, 158, 11", a2: "#38BDF8", a2Rgb: "56, 189, 248", a3: "#E6F4FA", a3Rgb: "230, 244, 250", a4: "#34D399", a4Rgb: "52, 211, 153", ink: "#061F34", surface: "rgba(9, 40, 66, 0.76)" },
    { id: "17", deep: "#050B1D", mid: "#0F2354", horizon: "#1E52E0", tint: "37, 99, 235", a1: "#60A5FA", a1Rgb: "96, 165, 250", a2: "#FACC15", a2Rgb: "250, 204, 21", a3: "#F8FAFC", a3Rgb: "248, 250, 252", a4: "#38BDF8", a4Rgb: "56, 189, 248", ink: "#07112E", surface: "rgba(10, 25, 62, 0.78)" },
    { id: "18", deep: "#051422", mid: "#0C2D48", horizon: "#155246", tint: "22, 168, 76", a1: "#22C55E", a1Rgb: "34, 197, 94", a2: "#38BDF8", a2Rgb: "56, 189, 248", a3: "#DFF4FF", a3Rgb: "223, 244, 255", a4: "#FACC15", a4Rgb: "250, 204, 21", ink: "#061B2B", surface: "rgba(9, 33, 54, 0.78)" },
    { id: "19", deep: "#1C0C14", mid: "#4A2535", horizon: "#723050", tint: "219, 39, 119", a1: "#F472B6", a1Rgb: "244, 114, 182", a2: "#67E8F9", a2Rgb: "103, 232, 249", a3: "#FDF0EE", a3Rgb: "253, 240, 238", a4: "#FDE047", a4Rgb: "253, 224, 71", ink: "#26101A", surface: "rgba(50, 23, 36, 0.76)" },
    { id: "20", deep: "#1E020A", mid: "#4C0519", horizon: "#820E2E", tint: "225, 29, 72", a1: "#FB7185", a1Rgb: "251, 113, 133", a2: "#FDE047", a2Rgb: "253, 224, 71", a3: "#FFEBF0", a3Rgb: "255, 235, 240", a4: "#F472B6", a4Rgb: "244, 114, 182", ink: "#29030E", surface: "rgba(52, 5, 19, 0.76)" },
    { id: "21", deep: "#130826", mid: "#2D1657", horizon: "#512796", tint: "124, 77, 255", a1: "#A78BFA", a1Rgb: "167, 139, 250", a2: "#F59E0B", a2Rgb: "245, 158, 11", a3: "#F472B6", a3Rgb: "244, 114, 182", a4: "#67E8F9", a4Rgb: "103, 232, 249", ink: "#1A0C35", surface: "rgba(32, 15, 64, 0.76)" },
    { id: "22", deep: "#061E1C", mid: "#134E4A", horizon: "#1D736C", tint: "13, 148, 136", a1: "#2DD4BF", a1Rgb: "45, 212, 191", a2: "#FDE68A", a2Rgb: "253, 230, 138", a3: "#E9F7F2", a3Rgb: "233, 247, 242", a4: "#F472B6", a4Rgb: "244, 114, 182", ink: "#092927", surface: "rgba(13, 55, 52, 0.76)" },
    { id: "23", deep: "#050817", mid: "#0D1536", horizon: "#1E3073", tint: "36, 56, 135", a1: "#F472B6", a1Rgb: "244, 114, 182", a2: "#93C5FD", a2Rgb: "147, 197, 253", a3: "#FDE68A", a3Rgb: "253, 230, 138", a4: "#C084FC", a4Rgb: "192, 132, 252", ink: "#070C21", surface: "rgba(11, 18, 48, 0.76)" }
  ];

  const STORAGE_KEY = "darin_last_palette_id";

  const applyRandomPalette = () => {
    const total = COLOR_PALETTES.length;
    let lastId = null;

    try {
      lastId = sessionStorage.getItem(STORAGE_KEY);
    } catch {}

    let idx = 0;
    for (let attempt = 0; attempt < 18; attempt++) {
      if (window.crypto && window.crypto.getRandomValues) {
        const buf = new Uint32Array(1);
        window.crypto.getRandomValues(buf);
        idx = buf[0] % total;
      } else {
        idx = Math.floor(Math.random() * total);
      }
      if (COLOR_PALETTES[idx].id !== lastId) break;
    }

    const chosen = COLOR_PALETTES[idx];
    try {
      sessionStorage.setItem(STORAGE_KEY, chosen.id);
    } catch {}

    const rootStyle = document.documentElement.style;
    rootStyle.setProperty("--bg-deep", chosen.deep);
    rootStyle.setProperty("--bg-mid", chosen.mid);
    rootStyle.setProperty("--bg-horizon", chosen.horizon);
    rootStyle.setProperty("--tint-rgb", chosen.tint);
    rootStyle.setProperty("--a1", chosen.a1);
    rootStyle.setProperty("--a1-rgb", chosen.a1Rgb);
    rootStyle.setProperty("--a2", chosen.a2);
    rootStyle.setProperty("--a2-rgb", chosen.a2Rgb);
    rootStyle.setProperty("--a3", chosen.a3);
    rootStyle.setProperty("--a3-rgb", chosen.a3Rgb);
    rootStyle.setProperty("--a4", chosen.a4);
    rootStyle.setProperty("--a4-rgb", chosen.a4Rgb);
    rootStyle.setProperty("--accent-ink", chosen.ink);
    rootStyle.setProperty("--surface", chosen.surface);

    const stop1 = document.getElementById("bpStop1");
    const stop2 = document.getElementById("bpStop2");
    const stop3 = document.getElementById("bpStop3");
    if (stop1) stop1.setAttribute("stop-color", chosen.a1);
    if (stop2) stop2.setAttribute("stop-color", chosen.a3);
    if (stop3) stop3.setAttribute("stop-color", chosen.a2);

    document.querySelectorAll("[data-stroke-a1]").forEach((el) => el.setAttribute("stroke", chosen.a1));
    document.querySelectorAll("[data-stroke-a2]").forEach((el) => el.setAttribute("stroke", chosen.a2));

    const metaTheme = document.getElementById("metaThemeColor");
    if (metaTheme) metaTheme.setAttribute("content", chosen.deep);

    return chosen;
  };

  window.DARIN_PALETTES = {
    list: COLOR_PALETTES,
    applyRandom: applyRandomPalette
  };
})();
