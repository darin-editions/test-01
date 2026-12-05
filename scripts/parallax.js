/*!
 * DARIN? — Proprietary application source
 * Copyright (c) 2026 DARIN?. All rights reserved.
 * SPDX-FileCopyrightText: 2026 DARIN?
 * SPDX-License-Identifier: LicenseRef-DARIN-Proprietary
 * See the root LICENSE file for terms.
 */

(() => {
  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

  const initSpatialParallax = () => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reducedMotion) return;

    const rigEl = document.getElementById("parallaxRig");
    const midEl = document.getElementById("parallaxMid");
    const cardEl = document.getElementById("player");
    const motionGate = document.getElementById("motionGate");
    const motionGateBtn = document.getElementById("motionGateBtn");
    if (!rigEl) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    let baseBeta = null;
    let baseGamma = null;
    let baseAccX = null;
    let baseAccY = null;

    let orientationReceived = false;
    let sensorActive = false;
    let rafId = null;
    const supportsFinePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;

    const scheduleFrame = () => {
      if (window.DARIN_SCRUBBING) return;
      if (rafId !== null || document.hidden) return;
      rafId = requestAnimationFrame(renderFrame);
    };

    const renderFrame = () => {
      rafId = null;
      const dx = targetX - currentX;
      const dy = targetY - currentY;

      currentX += dx * 0.16;
      currentY += dy * 0.16;

      const shiftX = (currentX * 52).toFixed(2);
      const shiftY = (currentY * 52).toFixed(2);
      const midX = (currentX * -28).toFixed(2);
      const midY = (currentY * -28).toFixed(2);
      const tiltY = (-currentX * 4.8).toFixed(2);
      const tiltX = (currentY * 4.8).toFixed(2);

      rigEl.style.transform = `translate3d(${shiftX}px, ${shiftY}px, 0) scale(1.12)`;
      if (midEl) midEl.style.transform = `translate3d(${midX}px, ${midY}px, 0)`;
      if (cardEl)
        cardEl.style.transform = supportsFinePointer
          ? `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`
          : "none";

      if (Math.abs(dx) > 0.001 || Math.abs(dy) > 0.001) {
        scheduleFrame();
      }
    };

    const handleOrientation = (event) => {
      if (event.beta === null || event.gamma === null) return;
      orientationReceived = true;
      sensorActive = true;

      if (baseBeta === null || baseGamma === null) {
        baseBeta = event.beta;
        baseGamma = event.gamma;
      } else {
        baseBeta += (event.beta - baseBeta) * 0.004;
        baseGamma += (event.gamma - baseGamma) * 0.004;
      }

      const dGamma = clamp((event.gamma - baseGamma) / 16, -1, 1);
      const dBeta = clamp((event.beta - baseBeta) / 16, -1, 1);

      targetX = -dGamma;
      targetY = -dBeta;
      scheduleFrame();
    };

    const handleMotion = (event) => {
      if (orientationReceived) return;
      const acc = event.accelerationIncludingGravity;
      if (!acc || acc.x === null || acc.y === null) return;
      sensorActive = true;

      if (baseAccX === null || baseAccY === null) {
        baseAccX = acc.x;
        baseAccY = acc.y;
      } else {
        baseAccX += (acc.x - baseAccX) * 0.006;
        baseAccY += (acc.y - baseAccY) * 0.006;
      }

      const dx = clamp((acc.x - baseAccX) / 3.2, -1, 1);
      const dy = clamp((acc.y - baseAccY) / 3.2, -1, 1);

      targetX = dx;
      targetY = -dy;
      scheduleFrame();
    };

    let sensorsBound = false;
    const bindSensors = () => {
      if (sensorsBound) return;
      sensorsBound = true;
      window.addEventListener("deviceorientation", handleOrientation, {
        passive: true,
      });
      window.addEventListener("deviceorientationabsolute", handleOrientation, {
        passive: true,
      });
      window.addEventListener("devicemotion", handleMotion, { passive: true });
    };

    const needsOrientationPerm =
      typeof DeviceOrientationEvent !== "undefined" &&
      typeof DeviceOrientationEvent.requestPermission === "function";
    const needsMotionPerm =
      typeof DeviceMotionEvent !== "undefined" &&
      typeof DeviceMotionEvent.requestPermission === "function";

    const requestIOSPermissions = async () => {
      let granted = false;
      if (needsOrientationPerm) {
        try {
          const res = await DeviceOrientationEvent.requestPermission();
          if (res === "granted") granted = true;
        } catch {}
      }
      if (needsMotionPerm) {
        try {
          const resM = await DeviceMotionEvent.requestPermission();
          if (resM === "granted") granted = true;
        } catch {}
      }
      if (granted) {
        baseBeta = null;
        baseGamma = null;
        baseAccX = null;
        baseAccY = null;
        bindSensors();
      }
      return granted;
    };

    if (needsOrientationPerm || needsMotionPerm) {
      // First check silently if already permitted in this session
      requestIOSPermissions().then((granted) => {
        if (granted || !motionGate || !motionGateBtn) return;

        const previouslyFocused = document.activeElement;
        const closeMotionGate = () => {
          motionGate.hidden = true;
          motionGate.removeEventListener("keydown", trapMotionGateFocus);
          if (
            previouslyFocused instanceof HTMLElement &&
            previouslyFocused !== document.body
          ) {
            previouslyFocused.focus({ preventScroll: true });
          }
        };
        const trapMotionGateFocus = (event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            closeMotionGate();
          } else if (event.key === "Tab") {
            // The dialog has one action; keep keyboard focus inside while modal.
            event.preventDefault();
            motionGateBtn.focus({ preventScroll: true });
          }
        };

        motionGate.hidden = false;
        motionGate.addEventListener("keydown", trapMotionGateFocus);
        motionGateBtn.focus({ preventScroll: true });

        let handled = false;
        const onGateClick = async (event) => {
          if (handled) return;
          handled = true;
          event.preventDefault();
          event.stopPropagation();
          motionGateBtn.disabled = true;
          try {
            await requestIOSPermissions();
          } finally {
            motionGateBtn.disabled = false;
            closeMotionGate();
          }
        };

        motionGateBtn.addEventListener("click", onGateClick, { once: true });
      });
    } else {
      bindSensors();
    }

    const onDesktopMove = (clientX, clientY) => {
      if (sensorActive) return;
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      targetX = -((clientX / w) * 2 - 1) * 0.9;
      targetY = -((clientY / h) * 2 - 1) * 0.9;
      scheduleFrame();
    };

    if ("PointerEvent" in window) {
      window.addEventListener(
        "pointermove",
        (event) => {
          if (event.pointerType === "mouse" || event.pointerType === "pen") {
            onDesktopMove(event.clientX, event.clientY);
          }
        },
        { passive: true },
      );
    } else {
      window.addEventListener(
        "mousemove",
        (event) => {
          onDesktopMove(event.clientX, event.clientY);
        },
        { passive: true },
      );
    }

    window.addEventListener(
      "touchmove",
      (e) => {
        if (
          sensorActive ||
          window.DARIN_SCRUBBING ||
          !e.touches ||
          !e.touches[0]
        )
          return;
        const t = e.touches[0];
        const w = window.innerWidth || 1;
        const h = window.innerHeight || 1;
        targetX = -((t.clientX / w) * 2 - 1) * 0.75;
        targetY = -((t.clientY / h) * 2 - 1) * 0.75;
        scheduleFrame();
      },
      { passive: true },
    );

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        baseBeta = null;
        baseGamma = null;
        baseAccX = null;
        baseAccY = null;
        scheduleFrame();
      }
    });
  };

  window.DARIN_PARALLAX = { init: initSpatialParallax };
})();
