(() => {
  const COLOR_PALETTES = [
    { id: "01", tag: "VICE SUNSET // 01", deep: "#13071F", mid: "#2A123E", horizon: "#461B66", tint: "120, 36, 138", a1: "#F43F8E", a1Rgb: "244, 63, 142", a2: "#FF9E5E", a2Rgb: "255, 158, 94", a3: "#FFF5EB", a3Rgb: "255, 245, 235", ink: "#190826", surface: "rgba(28, 12, 44, 0.72)" },
    { id: "02", tag: "ESPRESSO BAR // 02", deep: "#120A06", mid: "#2A1810", horizon: "#472716", tint: "140, 74, 32", a1: "#E09152", a1Rgb: "224, 145, 82", a2: "#F4E9D7", a2Rgb: "244, 233, 215", a3: "#FFE8C8", a3Rgb: "255, 232, 200", ink: "#1A0E09", surface: "rgba(30, 17, 11, 0.74)" },
    { id: "03", tag: "LITTLE PRINCE // 03", deep: "#040C1E", mid: "#0A1B3D", horizon: "#15346B", tint: "24, 62, 130", a1: "#F59E0B", a1Rgb: "245, 158, 11", a2: "#38BDF8", a2Rgb: "56, 189, 248", a3: "#FFFBEB", a3Rgb: "255, 251, 235", ink: "#071229", surface: "rgba(9, 22, 50, 0.72)" },
    { id: "04", tag: "HERITAGE RED // 04", deep: "#140406", mid: "#330B10", horizon: "#541219", tint: "185, 28, 28", a1: "#F43F5E", a1Rgb: "244, 63, 94", a2: "#FBBF24", a2Rgb: "251, 191, 36", a3: "#FBF7EE", a3Rgb: "251, 247, 238", ink: "#1D0608", surface: "rgba(34, 9, 13, 0.74)" },
    { id: "05", tag: "Y2K KAWAII // 05", deep: "#0B0A10", mid: "#1A1622", horizon: "#36182B", tint: "236, 72, 153", a1: "#EC4899", a1Rgb: "236, 72, 153", a2: "#F9A8D4", a2Rgb: "249, 168, 212", a3: "#FAF5EE", a3Rgb: "250, 245, 238", ink: "#140A10", surface: "rgba(22, 18, 28, 0.74)" },
    { id: "06", tag: "STARRY NIGHT // 06", deep: "#040C1D", mid: "#091B3A", horizon: "#163A75", tint: "28, 72, 145", a1: "#FACC15", a1Rgb: "250, 204, 21", a2: "#60A5FA", a2Rgb: "96, 165, 250", a3: "#FEFCE8", a3Rgb: "254, 252, 232", ink: "#071329", surface: "rgba(8, 24, 52, 0.72)" },
    { id: "07", tag: "LAVENDER LACE // 07", deep: "#170B22", mid: "#361D4A", horizon: "#573275", tint: "102, 58, 138", a1: "#E2C6F2", a1Rgb: "226, 198, 242", a2: "#F472B6", a2Rgb: "244, 114, 182", a3: "#FAF5FF", a3Rgb: "250, 245, 255", ink: "#211130", surface: "rgba(38, 20, 54, 0.72)" },
    { id: "08", tag: "WILD WEST // 08", deep: "#150A04", mid: "#2D180A", horizon: "#522A10", tint: "165, 84, 30", a1: "#E6823C", a1Rgb: "230, 130, 60", a2: "#F3E4C8", a2Rgb: "243, 228, 200", a3: "#FDE68A", a3Rgb: "253, 230, 138", ink: "#1F1006", surface: "rgba(35, 18, 8, 0.74)" },
    { id: "09", tag: "ROSE INK // 09", deep: "#1A040E", mid: "#420A20", horizon: "#6B1030", tint: "190, 24, 93", a1: "#F43F8E", a1Rgb: "244, 63, 142", a2: "#FDA4AF", a2Rgb: "253, 164, 175", a3: "#FDE4ED", a3Rgb: "253, 228, 237", ink: "#240612", surface: "rgba(46, 7, 23, 0.74)" },
    { id: "10", tag: "MOSS RUINS // 10", deep: "#0B130E", mid: "#1E2B22", horizon: "#2E4535", tint: "52, 86, 62", a1: "#E0733F", a1Rgb: "224, 115, 63", a2: "#86EFAC", a2Rgb: "134, 239, 172", a3: "#EAE6DA", a3Rgb: "234, 230, 218", ink: "#121D15", surface: "rgba(21, 33, 25, 0.74)" },
    { id: "11", tag: "MONZA F1 // 11", deep: "#06080C", mid: "#10151E", horizon: "#261218", tint: "220, 38, 38", a1: "#EF4444", a1Rgb: "239, 68, 68", a2: "#F8FAFC", a2Rgb: "248, 250, 252", a3: "#FCA5A5", a3Rgb: "252, 165, 165", ink: "#0B0E14", surface: "rgba(13, 17, 25, 0.76)" },
    { id: "12", tag: "WONDERLAND // 12", deep: "#07180E", mid: "#14532D", horizon: "#1D6B3B", tint: "220, 38, 38", a1: "#F43F5E", a1Rgb: "244, 63, 94", a2: "#4ADE80", a2Rgb: "74, 222, 128", a3: "#FAF5EB", a3Rgb: "250, 245, 235", ink: "#0A2214", surface: "rgba(14, 44, 26, 0.74)" },
    { id: "13", tag: "HOGWARTS GOLD // 13", deep: "#130B05", mid: "#2D1B0E", horizon: "#4D3118", tint: "194, 134, 48", a1: "#E5AA42", a1Rgb: "229, 170, 66", a2: "#FBF6E8", a2Rgb: "251, 246, 232", a3: "#F87171", a3Rgb: "248, 113, 113", ink: "#1A0F07", surface: "rgba(35, 21, 11, 0.74)" },
    { id: "14", tag: "TACTICAL RADAR // 14", deep: "#0A0F09", mid: "#1A2218", horizon: "#283B25", tint: "54, 122, 54", a1: "#6CC458", a1Rgb: "108, 196, 88", a2: "#EBE8DC", a2Rgb: "235, 232, 220", a3: "#A3E635", a3Rgb: "163, 230, 53", ink: "#0E150D", surface: "rgba(20, 27, 18, 0.76)" },
    { id: "15", tag: "POP AQUA // 15", deep: "#050B16", mid: "#0F172A", horizon: "#15364A", tint: "14, 140, 175", a1: "#22D3EE", a1Rgb: "34, 211, 238", a2: "#F43F5E", a2Rgb: "244, 63, 94", a3: "#E4FAFC", a3Rgb: "228, 250, 252", ink: "#071020", surface: "rgba(11, 21, 40, 0.74)" },
    { id: "16", tag: "WORLD CUP // 16", deep: "#051829", mid: "#0C3B5E", horizon: "#16547D", tint: "217, 119, 6", a1: "#F59E0B", a1Rgb: "245, 158, 11", a2: "#38BDF8", a2Rgb: "56, 189, 248", a3: "#E6F4FA", a3Rgb: "230, 244, 250", ink: "#061F34", surface: "rgba(9, 40, 66, 0.72)" },
    { id: "17", tag: "AZULEJO BLUE // 17", deep: "#050B1D", mid: "#0F2354", horizon: "#1D4ED8", tint: "37, 99, 235", a1: "#60A5FA", a1Rgb: "96, 165, 250", a2: "#FACC15", a2Rgb: "250, 204, 21", a3: "#F8FAFC", a3Rgb: "248, 250, 252", ink: "#07112E", surface: "rgba(10, 25, 62, 0.74)" },
    { id: "18", tag: "SKYBLOCK // 18", deep: "#051422", mid: "#0C2D48", horizon: "#144A40", tint: "22, 163, 74", a1: "#22C55E", a1Rgb: "34, 197, 94", a2: "#38BDF8", a2Rgb: "56, 189, 248", a3: "#DFF4FF", a3Rgb: "223, 244, 255", ink: "#061B2B", surface: "rgba(9, 33, 54, 0.74)" },
    { id: "19", tag: "PASTEL CLOUDS // 19", deep: "#1C0C14", mid: "#4A2535", horizon: "#6B2D4B", tint: "219, 39, 119", a1: "#F472B6", a1Rgb: "244, 114, 182", a2: "#67E8F9", a2Rgb: "103, 232, 249", a3: "#FDF0EE", a3Rgb: "253, 240, 238", ink: "#26101A", surface: "rgba(50, 23, 36, 0.72)" },
    { id: "20", tag: "PINK GINGHAM // 20", deep: "#1E020A", mid: "#4C0519", horizon: "#7A0D2B", tint: "225, 29, 72", a1: "#FB7185", a1Rgb: "251, 113, 133", a2: "#FDE047", a2Rgb: "253, 224, 71", a3: "#FFEBF0", a3Rgb: "255, 235, 240", ink: "#29030E", surface: "rgba(52, 5, 19, 0.72)" },
    { id: "21", tag: "ROYAL CASTLE // 21", deep: "#130826", mid: "#2D1657", horizon: "#4A248A", tint: "124, 77, 255", a1: "#A78BFA", a1Rgb: "167, 139, 250", a2: "#F59E0B", a2Rgb: "245, 158, 11", a3: "#F472B6", a3Rgb: "244, 114, 182", ink: "#1A0C35", surface: "rgba(32, 15, 64, 0.72)" },
    { id: "22", tag: "CLAY MOON // 22", deep: "#061E1C", mid: "#134E4A", horizon: "#1B6B65", tint: "13, 148, 136", a1: "#2DD4BF", a1Rgb: "45, 212, 191", a2: "#FDE68A", a2Rgb: "253, 230, 138", a3: "#E9F7F2", a3Rgb: "233, 247, 242", ink: "#092927", surface: "rgba(13, 55, 52, 0.72)" },
    { id: "23", tag: "NIGHT CLOUDS // 23", deep: "#050817", mid: "#0D1536", horizon: "#1A2963", tint: "30, 48, 118", a1: "#F472B6", a1Rgb: "244, 114, 182", a2: "#93C5FD", a2Rgb: "147, 197, 253", a3: "#FDE68A", a3Rgb: "253, 230, 138", ink: "#070C21", surface: "rgba(11, 18, 48, 0.72)" }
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
    rootStyle.setProperty("--accent-ink", chosen.ink);
    rootStyle.setProperty("--surface", chosen.surface);

    // Directly synchronize SVG gradient stops & blueprint strokes for 100% browser compatibility
    const stop1 = document.getElementById("bpStop1");
    const stop2 = document.getElementById("bpStop2");
    const stop3 = document.getElementById("bpStop3");
    if (stop1) stop1.setAttribute("stop-color", chosen.a1);
    if (stop2) stop2.setAttribute("stop-color", chosen.a3);
    if (stop3) stop3.setAttribute("stop-color", chosen.a2);

    document.querySelectorAll("[data-stroke-a1]").forEach((el) => el.setAttribute("stroke", chosen.a1));
    document.querySelectorAll("[data-stroke-a2]").forEach((el) => el.setAttribute("stroke", chosen.a2));
    document.querySelectorAll("[data-stroke-a3]").forEach((el) => el.setAttribute("stroke", chosen.a3));

    const metaTheme = document.getElementById("metaThemeColor");
    if (metaTheme) metaTheme.setAttribute("content", chosen.deep);

    return chosen;
  };

  window.DARIN_PALETTES = {
    list: COLOR_PALETTES,
    applyRandom: applyRandomPalette
  };
})();
