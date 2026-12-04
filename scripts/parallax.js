(() => {
  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

  const initSpatialParallax = (permissionBtn) => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const root = document.documentElement;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let baseBeta = null;
    let baseGamma = null;
    let gyroActive = false;

    const handleOrientation = (event) => {
      if (event.beta === null || event.gamma === null) return;
      gyroActive = true;

      if (baseBeta === null || baseGamma === null) {
        baseBeta = event.beta;
        baseGamma = event.gamma;
      }

      const dGamma = clamp((event.gamma - baseGamma) / 18, -1, 1);
      const dBeta = clamp((event.beta - baseBeta) / 18, -1, 1);

      targetX = -dGamma;
      targetY = -dBeta;
    };

    const startGyro = () => {
      window.addEventListener("deviceorientation", handleOrientation, { passive: true });
    };

    if (typeof DeviceOrientationEvent !== "undefined") {
      if (typeof DeviceOrientationEvent.requestPermission === "function") {
        if (permissionBtn) permissionBtn.classList.add("is-visible");

        const requestIOSMotion = async () => {
          try {
            const state = await DeviceOrientationEvent.requestPermission();
            if (state === "granted") {
              baseBeta = null;
              baseGamma = null;
              startGyro();
              if (permissionBtn) permissionBtn.classList.remove("is-visible");
            }
          } catch {}
        };

        if (permissionBtn) permissionBtn.addEventListener("click", requestIOSMotion);
        window.addEventListener("pointerdown", requestIOSMotion, { once: true, passive: true });
      } else {
        startGyro();
      }
    }

    // Listen to both pointermove and mousemove on window so desktop motion always responds smoothly
    const onDesktopMove = (clientX, clientY) => {
      if (gyroActive) return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      const nx = (clientX / w) * 2 - 1;
      const ny = (clientY / h) * 2 - 1;
      targetX = -nx * 0.9;
      targetY = -ny * 0.9;
    };

    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "touch") onDesktopMove(e.clientX, e.clientY);
      },
      { passive: true }
    );

    window.addEventListener(
      "mousemove",
      (e) => {
        onDesktopMove(e.clientX, e.clientY);
      },
      { passive: true }
    );

    // Touch drag subtle parallax fallback on mobile devices without gyroscope
    window.addEventListener(
      "touchmove",
      (e) => {
        if (gyroActive || !e.touches || !e.touches[0]) return;
        const t = e.touches[0];
        const w = window.innerWidth || 1;
        const h = window.innerHeight || 1;
        targetX = -((t.clientX / w) * 2 - 1) * 0.6;
        targetY = -((t.clientY / h) * 2 - 1) * 0.6;
      },
      { passive: true }
    );

    const renderFrame = () => {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;

      const shiftX = (currentX * 48).toFixed(2);
      const shiftY = (currentY * 48).toFixed(2);
      const midX = (currentX * -26).toFixed(2);
      const midY = (currentY * -26).toFixed(2);
      const foreX = (currentX * 18).toFixed(2);
      const foreY = (currentY * 18).toFixed(2);
      const tiltY = (-currentX * 5.0).toFixed(2);
      const tiltX = (currentY * 5.0).toFixed(2);

      root.style.setProperty("--px", `${shiftX}px`);
      root.style.setProperty("--py", `${shiftY}px`);
      root.style.setProperty("--px2", `${midX}px`);
      root.style.setProperty("--py2", `${midY}px`);
      root.style.setProperty("--px3", `${foreX}px`);
      root.style.setProperty("--py3", `${foreY}px`);
      root.style.setProperty("--rx", `${tiltX}deg`);
      root.style.setProperty("--ry", `${tiltY}deg`);

      requestAnimationFrame(renderFrame);
    };

    requestAnimationFrame(renderFrame);
  };

  window.DARIN_PARALLAX = { init: initSpatialParallax };
})();
