(() => {
  const PLAY_SVG = '<path d="M8 5.5v13l10.5-6.5L8 5.5z"/>';
  const PAUSE_SVG = '<rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/>';
  const MUTED_SVG = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>';
  const SOUND_SVG = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>';

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

  const formatTime = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  const normalizeVideoPath = (entry) => {
    if (!entry || typeof entry !== "string") return "";
    const trimmed = entry.trim();
    if (trimmed.startsWith("./") || trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      return trimmed;
    }
    if (trimmed.startsWith("videos/") || trimmed.startsWith("assets/")) {
      return `./${trimmed}`;
    }
    return `./videos/${trimmed}`;
  };

  const initVideoPlayer = () => {
    const shell = document.getElementById("playerShell");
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
    const scrubberWrap = document.getElementById("scrubberWrap");
    const scrubberTrack = document.getElementById("scrubberTrack");
    const scrubberFill = document.getElementById("scrubberFill");
    const scrubberBuffer = document.getElementById("scrubberBuffer");
    const scrubberThumb = document.getElementById("scrubberThumb");
    const timeReadout = document.getElementById("timeReadout");
    const localInput = document.getElementById("localVideoInput");

    const speeds = [1, 1.25, 0.75];
    let speedIdx = 0;
    let uiTimer = null;
    let currentObjectUrl = null;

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
      const pct = `${(r * 100).toFixed(3)}%`;
      if (scrubberFill) scrubberFill.style.width = pct;
      if (scrubberThumb) {
        scrubberThumb.style.left = pct;
        const scale = dragging ? 1.14 : 1;
        scrubberThumb.style.transform = `translate(-50%, -50%) scale(${scale})`;
      }

      const d = Number.isFinite(durationSec) && durationSec > 0 ? durationSec : 0;
      const cur = Number.isFinite(timeSec) && timeSec >= 0 ? timeSec : 0;
      const nextText = `${formatTime(cur)} / ${formatTime(d)}`;
      if (nextText !== lastTimeText && timeReadout) {
        lastTimeText = nextText;
        timeReadout.textContent = nextText;
      }
    };

    const syncBuffered = () => {
      if (!scrubberBuffer) return;
      const d = video.duration;
      if (!Number.isFinite(d) || d <= 0 || !video.buffered || video.buffered.length === 0) {
        scrubberBuffer.style.width = "0%";
        return;
      }
      const end = video.buffered.end(video.buffered.length - 1);
      scrubberBuffer.style.width = `${(clamp01(end / d) * 100).toFixed(3)}%`;
    };

    const formatTime = (sec) => {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  const normalizeVideoPath = (entry) => {
    if (!entry || typeof entry !== "string") return "";
    const trimmed = entry.trim();
    if (trimmed.startsWith("./") || trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      return trimmed;
    }
    if (trimmed.startsWith("videos/") || trimmed.startsWith("assets/")) {
      return `./${trimmed}`;
    }
    return `./videos/${trimmed}`;
  };

  const initVideoPlayer = () => {
    const shell = document.getElementById("playerShell");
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
    const scrubberWrap = document.getElementById("scrubberWrap");
    const scrubberTrack = document.getElementById("scrubberTrack");
    const scrubberFill = document.getElementById("scrubberFill");
    const scrubberBuffer = document.getElementById("scrubberBuffer");
    const scrubberThumb = document.getElementById("scrubberThumb");
    const timeReadout = document.getElementById("timeReadout");
    const localInput = document.getElementById("localVideoInput");

    const speeds = [1, 1.25, 0.75];
    let speedIdx = 0;
    let uiTimer = null;
    let currentObjectUrl = null;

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
      const trackW = cachedTrackRect ? cachedTrackRect.width : scrubberTrack.clientWidth || 1;
      scrubberFill.style.transform = `scaleX(${r.toFixed(4)})`;
      if (scrubberThumb) {
        const px = (r * trackW).toFixed(2);
        scrubberThumb.style.setProperty("--thumb-x", `${px}px`);
        const scale = dragging ? 1.15 : 1;
        scrubberThumb.style.transform = `translate3d(${px}px, -50%, 0) scale(${scale})`;
      }
      const text = `${formatTime(timeSec)} / ${formatTime(durationSec)}`;
      if (text !== lastTimeText) {
        lastTimeText = text;
        timeReadout.textContent = text;
        scrubberWrap.setAttribute("aria-valuenow", String(Math.round(r * 100)));
        scrubberWrap.setAttribute("aria-valuetext", `${formatTime(timeSec)} of ${formatTime(durationSec)}`);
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
      if (vfcId !== null && typeof video.cancelVideoFrameCallback === "function") {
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
      const maxBoxW = isPortraitVideo ? 440 : 820;
      const shellW = shell ? Math.min(shell.clientWidth, maxBoxW) : Math.min(window.innerWidth - 28, maxBoxW);
      const shellH = shell ? shell.clientHeight : window.innerHeight - 132;

      const availW = Math.max(180, shellW - 16);
      const availH = Math.max(180, shellH - 16);

      const ratio = vw / vh;
      let targetW = availW;
      let targetH = targetW / ratio;

      if (targetH > availH) {
        targetH = availH;
        targetW = targetH * ratio;
      }

      const finalW = Math.floor(targetW);
      const finalH = Math.floor(targetH);

      stage.style.width = `${finalW}px`;
      stage.style.height = `${finalH}px`;
      stage.classList.add("has-video");
      stage.classList.toggle("is-narrow", finalW < 270);
      cachedTrackRect = null;
      syncFromVideo();
    };

    const syncPlayUI = () => {
      const { paused } = video;
      stage.classList.toggle("is-paused", paused);
      centerPlayIcon.innerHTML = paused ? PLAY_SVG : PAUSE_SVG;
      playIcon.innerHTML = paused ? PLAY_SVG : PAUSE_SVG;
      playBtn.setAttribute("aria-label", paused ? "Play" : "Pause");
      playBtn.setAttribute("aria-pressed", String(!paused));
      if (!paused) startPlayheadLoop();
      else stopPlayheadLoop();
    };

    const syncMuteUI = () => {
      muteIcon.innerHTML = video.muted ? MUTED_SVG : SOUND_SVG;
      muteBtn.setAttribute("aria-label", video.muted ? "Unmute audio" : "Mute audio");
      muteBtn.setAttribute("aria-pressed", String(video.muted));
      muteBtn.classList.toggle("is-accent", !video.muted);
    };

    const flashUI = () => {
      stage.classList.add("show-ui");
      clearTimeout(uiTimer);
      uiTimer = setTimeout(() => stage.classList.remove("show-ui"), 850);
    };

    const togglePlay = () => {
      if (video.paused) {
        stage.classList.remove("show-ui");
        clearTimeout(uiTimer);
        video.play().catch(() => {});
      } else {
        video.pause();
        flashUI();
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
        previewSeekTimer = setTimeout(performPreviewSeek, Math.max(40, 115 - elapsed));
      }
    };

    const updateDragFromClientX = (clientX) => {
      if (!cachedTrackRect || cachedTrackRect.width <= 0) {
        cachedTrackRect = scrubberTrack.getBoundingClientRect();
      }
      dragRatio = clamp01((clientX - cachedTrackRect.left) / cachedTrackRect.width);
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
        video.play().catch(() => {});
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
    scrubberWrap.addEventListener("touchmove", (e) => {
      if (dragging) e.stopPropagation();
    }, { passive: true });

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
      fallback.classList.add("is-hidden");
      stage.classList.remove("is-buffering");
      fitStageToVideo();
      syncPlayUI();
      if (video.autoplay && video.paused) video.play().catch(() => {});
    });

    video.addEventListener("waiting", () => {
      if (!dragging) stage.classList.add("is-buffering");
    });
    video.addEventListener("playing", () => stage.classList.remove("is-buffering"));
    video.addEventListener("canplay", () => stage.classList.remove("is-buffering"));
    video.addEventListener("resize", fitStageToVideo);

    if (typeof ResizeObserver !== "undefined" && shell) {
      const ro = new ResizeObserver(() => fitStageToVideo());
      ro.observe(shell);
    } else {
      window.addEventListener("resize", fitStageToVideo, { passive: true });
    }

    window.addEventListener("orientationchange", () => setTimeout(fitStageToVideo, 180));
    document.addEventListener("fullscreenchange", () => {
      cachedTrackRect = null;
      if (!document.fullscreenElement) setTimeout(fitStageToVideo, 60);
    });

    const params = new URLSearchParams(window.location.search);
    const customVideo = params.get("v");

    let candidates = customVideo
      ? [normalizeVideoPath(customVideo)]
      : ["./videos/guide.mp4", "./guide.mp4"];
    let candidateIdx = 0;

    video.addEventListener("error", () => {
      candidateIdx += 1;
      if (candidateIdx < candidates.length) {
        video.src = candidates[candidateIdx];
        video.load();
        if (video.autoplay) video.play().catch(() => {});
      } else {
        stage.classList.remove("is-buffering");
        fallback.classList.remove("is-hidden");
      }
    });

    video.addEventListener("play", () => {
      stage.classList.remove("show-ui");
      clearTimeout(uiTimer);
      syncPlayUI();
    });
    video.addEventListener("pause", syncPlayUI);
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
    video.addEventListener("click", togglePlay);
    stage.addEventListener("pointerdown", flashUI, { passive: true });

    muteBtn.addEventListener("click", () => {
      video.muted = !video.muted;
      syncMuteUI();
      flashUI();
    });

    speedBtn.addEventListener("click", () => {
      speedIdx = (speedIdx + 1) % speeds.length;
      video.playbackRate = speeds[speedIdx];
      speedBtn.textContent = `${speeds[speedIdx]}x`;
      flashUI();
    });

    fullBtn.addEventListener("click", () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else if (stage.requestFullscreen) stage.requestFullscreen().catch(() => {});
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
      video.src = currentObjectUrl;
      fallback.classList.add("is-hidden");
      video.play().catch(() => {});
    });

    document.addEventListener("keydown", (e) => {
      if (e.target.tagName === "INPUT") return;
      if (e.code === "Space" || e.key === "k") {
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

      let activeCandidates = customVideo
        ? [normalizeVideoPath(customVideo)]
        : defaultCandidates;

      if (!isFileProtocol && !customVideo && typeof fetch === "function") {
        try {
          const res = await fetch("./videos/playlist.json", { cache: "no-store" });
          if (res.ok) {
            const list = await res.json();
            if (Array.isArray(list) && list.length > 0) {
              const mapped = list.map(normalizeVideoPath).filter(Boolean);
              if (mapped.length > 0) {
                activeCandidates = Array.from(new Set([...mapped, ...activeCandidates]));
              }
            }
          }
        } catch {}
      }

      candidates = activeCandidates;
      candidateIdx = 0;
      video.preload = "auto";
      video.src = candidates[0];
      video.load();
      if (video.autoplay) {
        video.play().catch(() => {});
      }
    };

    startVideoSource();
    syncMuteUI();
    syncPlayUI();
  };

  window.DARIN_PLAYER = { init: initVideoPlayer };
})();
