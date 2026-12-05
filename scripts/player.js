/*!
 * DARIN? — Proprietary application source
 * Copyright (c) 2026 DARIN?. All rights reserved.
 * SPDX-FileCopyrightText: 2026 DARIN?
 * SPDX-License-Identifier: LicenseRef-DARIN-Proprietary
 * See the root LICENSE file for terms.
 */

(() => {
  // Playback controls use Lucide SVG geometry (ISC License):
  // https://github.com/lucide-icons/lucide
  const PLAY_SVG = '<polygon points="6 3 20 12 6 21 6 3"/>';
  const PAUSE_SVG =
    '<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/>';
  const MUTED_SVG =
    '<path d="M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z"/><path d="m16.5 14.5 5-5"/><path d="m16.5 9.5 5 5"/>';
  const SOUND_SVG =
    '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>';
  const MAXIMIZE_SVG =
    '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>';
  const MINIMIZE_SVG =
    '<path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/>';

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

  const formatTime = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  const APP_BASE_URL = new URL("./", document.baseURI);

  const normalizeVideoPath = (entry) => {
    if (!entry || typeof entry !== "string") return "";
    const trimmed = entry.trim();
    if (!trimmed) return "";

    try {
      const safeInput = trimmed.replaceAll("\\", "/");
      const rawPath = safeInput.split(/[?#]/, 1)[0];
      const decodedSegments = rawPath
        .split("/")
        .map((segment) => decodeURIComponent(segment));
      if (decodedSegments.some((segment) => segment === "..")) return "";

      const isAbsoluteURL =
        /^[a-z][a-z0-9+.-]*:/i.test(safeInput) || safeInput.startsWith("//");
      const isRootPath = safeInput.startsWith("/");
      const isKnownAppFolder = /^(?:\.\/)?(?:videos|assets)\//i.test(safeInput);
      const candidate =
        isAbsoluteURL ||
        isRootPath ||
        safeInput.startsWith("./") ||
        isKnownAppFolder
          ? safeInput
          : `./videos/${safeInput}`;
      const resolved = new URL(candidate, APP_BASE_URL);

      // Keep playlist and query-selected sources inside this app's own origin/scope.
      // This prevents accidental third-party media requests and path traversal.
      if (
        resolved.protocol !== APP_BASE_URL.protocol ||
        resolved.origin !== APP_BASE_URL.origin
      )
        return "";
      if (!resolved.pathname.startsWith(APP_BASE_URL.pathname)) return "";

      const relativePath = resolved.pathname.slice(
        APP_BASE_URL.pathname.length,
      );
      return `./${relativePath}${resolved.search}${resolved.hash}`;
    } catch {
      return "";
    }
  };

  const initVideoPlayer = () => {
    const shell = document.getElementById("playerShell");
    const playerCard = document.getElementById("player");
    const topbar = document.querySelector(".topbar");
    const stage = document.getElementById("videoStage");
    const video = document.getElementById("guideVideo");
    const fallback = document.getElementById("fallbackOverlay");
    const centerPlayBtn = document.getElementById("centerPlayBtn");
    const centerPlayIcon = document.getElementById("centerPlayIcon");
    const playBtn = document.getElementById("playBtn");
    const playIcon = document.getElementById("playIcon");
    const muteBtn = document.getElementById("muteBtn");
    const muteIcon = document.getElementById("muteIcon");
    const speedBtn = document.getElementById("speedBtn");
    const fullBtn = document.getElementById("fullBtn");
    const fullIcon = document.getElementById("fullIcon");
    const scrubberWrap = document.getElementById("scrubberWrap");
    const scrubberTrack = document.getElementById("scrubberTrack");
    const scrubberFill = document.getElementById("scrubberFill");
    const scrubberBuffer = document.getElementById("scrubberBuffer");
    const scrubberThumb = document.getElementById("scrubberThumb");
    const timeReadout = document.getElementById("timeReadout");
    const playerStatus = document.getElementById("playerStatus");
    const localInput = document.getElementById("localVideoInput");

    // Playback is always user-initiated. Never autoplay or loop the guide.
    video.autoplay = false;
    video.removeAttribute("autoplay");
    video.loop = false;
    video.removeAttribute("loop");
    video.muted = false;
    video.removeAttribute("muted");
    video.controls = false;
    video.removeAttribute("controls");
    video.playsInline = true;
    video.setAttribute("playsinline", "");

    const speeds = [1, 1.25, 0.75];
    let speedIdx = 0;
    let uiTimer = null;
    let currentObjectUrl = null;
    let playRequestPending = false;
    let playRequestToken = 0;

    // Zero-Lag Scrubbing State
    let dragging = false;
    let wasPlayingBeforeDrag = false;
    let cachedTrackRect = null;
    let dragRatio = 0;
    let visualRafId = null;
    let lastPreviewSeekAt = 0;
    let previewSeekTimer = null;
    let pendingCommitUntil = 0;
    let playheadRafId = null;
    let vfcId = null;
    let lastTimeText = "";

    const renderPlayhead = (ratio, timeSec, durationSec) => {
      const r = clamp01(ratio);
      scrubberFill.style.transform = `scaleX(${r.toFixed(4)})`;
      if (scrubberThumb) {
        scrubberThumb.style.left = `${(r * 100).toFixed(3)}%`;
        const scale = dragging ? 1.15 : 1;
        scrubberThumb.style.transform = `translate3d(-50%, -50%, 0) scale(${scale})`;
      }
      const text = `${formatTime(timeSec)} / ${formatTime(durationSec)}`;
      if (text !== lastTimeText) {
        lastTimeText = text;
        timeReadout.textContent = text;
        scrubberWrap.setAttribute("aria-valuenow", String(Math.round(r * 100)));
        scrubberWrap.setAttribute(
          "aria-valuetext",
          `${formatTime(timeSec)} of ${formatTime(durationSec)}`,
        );
      }
    };

    const syncFromVideo = () => {
      if (dragging || performance.now() < pendingCommitUntil) return;
      const dur = video.duration || 0;
      const cur = video.currentTime || 0;
      renderPlayhead(dur > 0 ? cur / dur : 0, cur, dur);
    };

    // Silky 60fps playhead loop (requestVideoFrameCallback with rAF fallback)
    const stopPlayheadLoop = () => {
      if (playheadRafId !== null) {
        cancelAnimationFrame(playheadRafId);
        playheadRafId = null;
      }
      if (
        vfcId !== null &&
        typeof video.cancelVideoFrameCallback === "function"
      ) {
        video.cancelVideoFrameCallback(vfcId);
        vfcId = null;
      }
    };

    const startPlayheadLoop = () => {
      stopPlayheadLoop();
      if (video.paused || video.ended || dragging) return;

      if (typeof video.requestVideoFrameCallback === "function") {
        const onFrame = () => {
          vfcId = null;
          syncFromVideo();
          if (!video.paused && !video.ended && !dragging) {
            vfcId = video.requestVideoFrameCallback(onFrame);
          }
        };
        vfcId = video.requestVideoFrameCallback(onFrame);
      } else {
        const tick = () => {
          playheadRafId = null;
          syncFromVideo();
          if (!video.paused && !video.ended && !dragging) {
            playheadRafId = requestAnimationFrame(tick);
          }
        };
        playheadRafId = requestAnimationFrame(tick);
      }
    };

    const fitStageToVideo = () => {
      const vw = video.videoWidth;
      const vh = video.videoHeight;
      if (!vw || !vh || document.fullscreenElement) return;

      const isPortraitVideo = vh >= vw;
      // Keep the 1px border + 7px padding on each side in sync with player.css.
      const FRAME_INSET = 16;
      const maxCardWidth = isPortraitVideo ? 440 : 820;
      const viewportHeight =
        window.visualViewport?.height || window.innerHeight;
      const shellWidth =
        shell?.clientWidth > 0
          ? shell.clientWidth
          : Math.max(1, window.innerWidth - 28);
      const shellHeight =
        shell?.clientHeight > 0
          ? shell.clientHeight
          : Math.max(1, viewportHeight - (topbar?.offsetHeight || 44) - 72);
      const cardWidthLimit = Math.min(shellWidth, maxCardWidth);

      // Never force a 160px minimum: on short/narrow visual viewports that
      // minimum can exceed the actual layout box and push the frame outside.
      const availableVideoWidth = Math.max(1, cardWidthLimit - FRAME_INSET);
      const availableVideoHeight = Math.max(1, shellHeight - FRAME_INSET);
      const ratio = vw / vh;
      const finalW = Math.max(
        1,
        Math.floor(Math.min(availableVideoWidth, availableVideoHeight * ratio)),
      );
      const finalH = Math.max(1, Math.floor(finalW / ratio));

      stage.style.width = `${finalW}px`;
      stage.style.height = `${finalH}px`;
      stage.style.maxWidth = "100%";
      const outerFrameWidth = Math.min(shellWidth, finalW + FRAME_INSET);
      if (playerCard) {
        playerCard.style.width = `${outerFrameWidth}px`;
        playerCard.style.maxWidth = "100%";
      }
      if (topbar) {
        topbar.style.width = `${outerFrameWidth}px`;
        topbar.style.maxWidth = "100%";
      }
      document.documentElement.style.setProperty(
        "--player-frame-width",
        `${outerFrameWidth}px`,
      );
      stage.classList.add("has-video");
      stage.classList.toggle("is-narrow", finalW < 270);
      cachedTrackRect = null;
      syncFromVideo();
    };

    const setPlayerStatus = (message = "") => {
      if (!playerStatus) return;
      playerStatus.textContent = message;
      playerStatus.classList.toggle("is-visible", Boolean(message));
    };

    const syncPlayUI = () => {
      // A pending play request is shown immediately as an active state. If the
      // browser rejects it, the Promise catch path below restores the paused UI.
      const paused = (video.paused || video.ended) && !playRequestPending;
      stage.classList.toggle("is-paused", paused);
      centerPlayIcon.innerHTML = paused ? PLAY_SVG : PAUSE_SVG;
      playIcon.innerHTML = paused ? PLAY_SVG : PAUSE_SVG;
      centerPlayIcon.dataset.icon = paused ? "play" : "pause";
      playIcon.dataset.icon = paused ? "play" : "pause";
      centerPlayBtn.setAttribute(
        "aria-label",
        paused ? "Play video" : "Pause video",
      );
      playBtn.setAttribute("aria-label", paused ? "Play" : "Pause");
      playBtn.setAttribute("aria-pressed", String(!paused));
      if (!paused) startPlayheadLoop();
      else stopPlayheadLoop();
    };

    const syncMuteUI = () => {
      muteIcon.innerHTML = video.muted ? MUTED_SVG : SOUND_SVG;
      muteBtn.setAttribute(
        "aria-label",
        video.muted ? "Unmute audio" : "Mute audio",
      );
      muteBtn.setAttribute("aria-pressed", String(video.muted));
      muteBtn.classList.toggle("is-accent", !video.muted);
    };

    const syncFullscreenUI = () => {
      const isFullscreen =
        document.fullscreenElement === stage ||
        Boolean(video.webkitDisplayingFullscreen);
      const label = isFullscreen ? "Exit fullscreen" : "Enter fullscreen";
      fullBtn.setAttribute("aria-label", label);
      fullBtn.setAttribute("title", label);
      if (fullIcon)
        fullIcon.innerHTML = isFullscreen ? MINIMIZE_SVG : MAXIMIZE_SVG;
    };

    const flashUI = () => {
      stage.classList.add("show-ui");
      clearTimeout(uiTimer);
      uiTimer = setTimeout(() => stage.classList.remove("show-ui"), 850);
    };

    const startPlayback = () => {
      if (playRequestPending || (!video.paused && !video.ended)) return;

      if (video.ended) {
        try {
          video.currentTime = 0;
        } catch {}
      }

      playRequestPending = true;
      const requestToken = ++playRequestToken;
      stage.classList.add("is-starting");
      setPlayerStatus("");
      clearTimeout(uiTimer);

      // Call play() synchronously from the user's click/tap so mobile browsers
      // keep the user-activation permission required for inline playback.
      let playPromise;
      try {
        playPromise = video.play();
        // Reflect the user's tap immediately instead of waiting for media events.
        syncPlayUI();
      } catch (error) {
        playRequestPending = false;
        stage.classList.remove("is-starting");
        setPlayerStatus("Playback could not start. Tap Play to try again.");
        console.warn("[DARIN] Playback request failed", error);
        syncPlayUI();
        return;
      }

      Promise.resolve(playPromise)
        .then(() => {
          if (requestToken !== playRequestToken) return;
          playRequestPending = false;
          stage.classList.remove("is-starting");
          setPlayerStatus("");
          syncPlayUI();
        })
        .catch((error) => {
          if (requestToken !== playRequestToken) return;
          playRequestPending = false;
          stage.classList.remove("is-starting");
          if (error?.name !== "AbortError") {
            setPlayerStatus(
              "Playback could not start. Check the video connection and tap Play to retry.",
            );
            console.warn("[DARIN] Playback request rejected", error);
          }
          syncPlayUI();
        });
    };

    const pausePlayback = () => {
      // Invalidate a still-pending play() promise so it cannot restore stale UI.
      playRequestToken += 1;
      playRequestPending = false;
      stage.classList.remove("is-starting");
      video.pause();
      // pause() changes the paused state synchronously; update controls now.
      syncPlayUI();
      flashUI();
    };

    const togglePlay = (event) => {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }

      if (playRequestPending || (!video.paused && !video.ended)) {
        pausePlayback();
      } else {
        startPlayback();
      }
    };

    // Throttled non-blocking keyframe preview seek during drag
    const performPreviewSeek = () => {
      previewSeekTimer = null;
      if (!dragging || !video.duration || video.seeking) return;
      const targetTime = dragRatio * video.duration;
      lastPreviewSeekAt = performance.now();
      if (typeof video.fastSeek === "function") {
        try {
          video.fastSeek(targetTime);
          return;
        } catch {}
      }
      video.currentTime = targetTime;
    };

    const schedulePreviewSeek = () => {
      const now = performance.now();
      const elapsed = now - lastPreviewSeekAt;
      if (!video.seeking && elapsed >= 115) {
        performPreviewSeek();
      } else if (previewSeekTimer === null) {
        previewSeekTimer = setTimeout(
          performPreviewSeek,
          Math.max(40, 115 - elapsed),
        );
      }
    };

    const updateDragFromClientX = (clientX) => {
      if (!cachedTrackRect || cachedTrackRect.width <= 0) {
        cachedTrackRect = scrubberTrack.getBoundingClientRect();
      }
      dragRatio = clamp01(
        (clientX - cachedTrackRect.left) / cachedTrackRect.width,
      );
      if (visualRafId === null) {
        visualRafId = requestAnimationFrame(() => {
          visualRafId = null;
          const dur = video.duration || 0;
          renderPlayhead(dragRatio, dragRatio * dur, dur);
        });
      }
      schedulePreviewSeek();
    };

    const finishDrag = () => {
      if (!dragging) return;
      dragging = false;
      window.DARIN_SCRUBBING = false;
      scrubberWrap.classList.remove("is-dragging");
      stage.classList.remove("is-scrubbing");
      if (previewSeekTimer !== null) {
        clearTimeout(previewSeekTimer);
        previewSeekTimer = null;
      }

      const dur = video.duration || 0;
      if (dur > 0) {
        const finalTime = dragRatio * dur;
        // Lock out stale timeupdate jumps for up to 350ms until seeked fires
        pendingCommitUntil = performance.now() + 350;
        renderPlayhead(dragRatio, finalTime, dur);
        video.currentTime = finalTime;
      }

      cachedTrackRect = null;
      if (wasPlayingBeforeDrag) {
        startPlayback();
      }
      flashUI();
    };

    scrubberWrap.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      dragging = true;
      window.DARIN_SCRUBBING = true;
      wasPlayingBeforeDrag = !video.paused;
      stopPlayheadLoop();
      if (wasPlayingBeforeDrag) video.pause();

      cachedTrackRect = scrubberTrack.getBoundingClientRect();
      scrubberWrap.classList.add("is-dragging");
      stage.classList.add("is-scrubbing");
      try {
        scrubberWrap.setPointerCapture(e.pointerId);
      } catch {}
      updateDragFromClientX(e.clientX);
    });

    scrubberWrap.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      e.stopPropagation();
      updateDragFromClientX(e.clientX);
    });

    scrubberWrap.addEventListener("pointerup", (e) => {
      if (!dragging) return;
      e.stopPropagation();
      finishDrag();
    });

    scrubberWrap.addEventListener("pointercancel", finishDrag);
    scrubberWrap.addEventListener("lostpointercapture", finishDrag);
    scrubberWrap.addEventListener(
      "touchmove",
      (e) => {
        if (dragging) e.stopPropagation();
      },
      { passive: true },
    );

    video.addEventListener("seeked", () => {
      if (!dragging) {
        pendingCommitUntil = 0;
        syncFromVideo();
        if (!video.paused) startPlayheadLoop();
      }
    });

    video.addEventListener("loadedmetadata", () => {
      fitStageToVideo();
      syncFromVideo();
    });

    video.addEventListener("loadeddata", () => {
      stage.classList.add("has-frame");
      fallback.classList.add("is-hidden");
      stage.classList.remove("is-buffering");
      setPlayerStatus("");
      fitStageToVideo();
      syncPlayUI();
    });

    video.addEventListener("waiting", () => {
      if (!dragging) stage.classList.add("is-buffering");
    });
    video.addEventListener("playing", () => {
      playRequestPending = false;
      stage.classList.remove("is-buffering", "is-starting");
      setPlayerStatus("");
      syncPlayUI();
    });
    video.addEventListener("canplay", () =>
      stage.classList.remove("is-buffering"),
    );
    video.addEventListener("resize", fitStageToVideo);

    let fitRafId = null;
    const scheduleStageFit = () => {
      if (fitRafId !== null) return;
      fitRafId = requestAnimationFrame(() => {
        fitRafId = null;
        fitStageToVideo();
      });
    };

    if (typeof ResizeObserver !== "undefined" && shell) {
      const ro = new ResizeObserver(scheduleStageFit);
      ro.observe(shell);
    } else {
      window.addEventListener("resize", scheduleStageFit, { passive: true });
    }

    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", scheduleStageFit, {
        passive: true,
      });
    }
    window.addEventListener("orientationchange", () =>
      setTimeout(scheduleStageFit, 180),
    );
    document.addEventListener("fullscreenchange", () => {
      cachedTrackRect = null;
      syncFullscreenUI();
      if (!document.fullscreenElement) setTimeout(scheduleStageFit, 60);
    });
    video.addEventListener("webkitbeginfullscreen", syncFullscreenUI);
    video.addEventListener("webkitendfullscreen", syncFullscreenUI);

    const params = new URLSearchParams(window.location.search);
    const customVideo = params.get("v");

    const normalizedCustomVideo = normalizeVideoPath(customVideo);
    let candidates = normalizedCustomVideo
      ? [normalizedCustomVideo]
      : ["./videos/guide.mp4", "./guide.mp4"];
    let candidateIdx = 0;

    video.addEventListener("error", () => {
      const mediaError = video.error;
      console.error("[DARIN] Video playback error", {
        code: mediaError?.code ?? null,
        message: mediaError?.message ?? "Unknown media error",
        source: video.currentSrc || video.src,
      });
      playRequestPending = false;
      playRequestToken += 1;
      stage.classList.remove("is-starting");
      candidateIdx += 1;
      if (candidateIdx < candidates.length) {
        video.src = candidates[candidateIdx];
        video.load();
      } else {
        stage.classList.remove("is-buffering", "is-starting");
        fallback.classList.remove("is-hidden");
        setPlayerStatus(
          "The video could not be loaded. Refresh the page or check the video file.",
        );
      }
    });

    video.addEventListener("play", () => {
      playRequestPending = false;
      stage.classList.remove("show-ui", "is-starting");
      clearTimeout(uiTimer);
      syncPlayUI();
    });
    video.addEventListener("pause", () => {
      playRequestPending = false;
      stage.classList.remove("is-starting");
      syncPlayUI();
    });
    video.addEventListener("ended", () => {
      playRequestPending = false;
      syncPlayUI();
      flashUI();
    });
    video.addEventListener("timeupdate", syncFromVideo);

    video.addEventListener("progress", () => {
      if (video.buffered.length > 0 && video.duration > 0) {
        const end = video.buffered.end(video.buffered.length - 1);
        const bufRatio = clamp01(end / video.duration);
        scrubberBuffer.style.transform = `scaleX(${bufRatio.toFixed(4)})`;
      }
    });

    centerPlayBtn.addEventListener("click", togglePlay);
    playBtn.addEventListener("click", togglePlay);
    video.addEventListener("click", (event) => {
      if (event.target === video) togglePlay(event);
    });
    stage.addEventListener(
      "pointerdown",
      (event) => {
        // Do not trigger a second UI animation under a button or timeline tap.
        if (
          event.target instanceof Element &&
          event.target.closest("button, .scrubber-wrap")
        )
          return;
        flashUI();
      },
      { passive: true },
    );

    muteBtn.addEventListener("click", () => {
      video.muted = !video.muted;
      syncMuteUI();
      flashUI();
    });

    speedBtn.addEventListener("click", () => {
      speedIdx = (speedIdx + 1) % speeds.length;
      video.playbackRate = speeds[speedIdx];
      speedBtn.textContent = `${speeds[speedIdx]}x`;
      speedBtn.setAttribute(
        "aria-label",
        `Playback speed: ${speeds[speedIdx]}x`,
      );
      flashUI();
    });

    fullBtn.addEventListener("click", () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else if (stage.requestFullscreen)
        stage.requestFullscreen().catch(() => {});
      else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
    });

    scrubberWrap.addEventListener("keydown", (e) => {
      if (!video.duration) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        video.currentTime = Math.min(video.duration, video.currentTime + 5);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        video.currentTime = Math.max(0, video.currentTime - 5);
      } else if (e.key === "Home") {
        e.preventDefault();
        video.currentTime = 0;
      } else if (e.key === "End") {
        e.preventDefault();
        video.currentTime = video.duration;
      }
    });

    localInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = URL.createObjectURL(file);
      playRequestToken += 1;
      playRequestPending = false;
      video.pause();
      stage.classList.remove("is-starting", "is-buffering");
      setPlayerStatus("");
      stage.classList.remove("has-frame");
      video.src = currentObjectUrl;
      video.preload = "metadata";
      video.load();
      fallback.classList.add("is-hidden");
      syncPlayUI();
    });

    document.addEventListener("keydown", (e) => {
      const target = e.target;
      const interactiveTarget =
        target instanceof Element &&
        target.closest(
          'button, input, textarea, select, [contenteditable="true"], [role="slider"]',
        );
      if (
        interactiveTarget ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        e.defaultPrevented
      )
        return;
      if (e.code === "Space" || e.key.toLowerCase() === "k") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "m") {
        video.muted = !video.muted;
        syncMuteUI();
      } else if (e.key === "f") {
        fullBtn.click();
      }
    });

    const startVideoSource = async () => {
      const isFileProtocol = window.location.protocol === "file:";
      const defaultCandidates = isFileProtocol
        ? ["./videos/guide.mp4", "./guide.mp4", "../videos/guide.mp4"]
        : ["./videos/guide.mp4", "./guide.mp4"];

      let activeCandidates = normalizedCustomVideo
        ? [normalizedCustomVideo]
        : defaultCandidates;

      if (!isFileProtocol && !customVideo && typeof fetch === "function") {
        try {
          const res = await fetch("./videos/playlist.json", {
            cache: "no-store",
          });
          if (res.ok) {
            const list = await res.json();
            if (Array.isArray(list) && list.length > 0) {
              const mapped = list.map(normalizeVideoPath).filter(Boolean);
              if (mapped.length > 0) {
                activeCandidates = Array.from(
                  new Set([...mapped, ...activeCandidates]),
                );
              }
            }
          }
        } catch {}
      }

      candidates = activeCandidates;
      candidateIdx = 0;
      video.pause();
      stage.classList.remove("has-frame");
      video.autoplay = false;
      video.loop = false;
      video.preload = "metadata";
      video.src = candidates[0];
      video.load();
    };

    startVideoSource();
    syncMuteUI();
    syncPlayUI();
    syncFullscreenUI();
  };

  window.DARIN_PLAYER = { init: initVideoPlayer };
})();
