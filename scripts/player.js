(() => {
  const PLAY_SVG = '<path d="M8 5.5v13l10.5-6.5L8 5.5z"/>';
  const PAUSE_SVG = '<rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/>';
  const MUTED_SVG = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>';
  const SOUND_SVG = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>';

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
    const scrubberFill = document.getElementById("scrubberFill");
    const scrubberBuffer = document.getElementById("scrubberBuffer");
    const timeReadout = document.getElementById("timeReadout");
    const localInput = document.getElementById("localVideoInput");

    const speeds = [1, 1.25, 0.75];
    let speedIdx = 0;
    let uiTimer = null;
    let dragging = false;

    const syncPlayUI = () => {
      const { paused } = video;
      stage.classList.toggle("is-paused", paused);
      centerPlayIcon.innerHTML = paused ? PLAY_SVG : PAUSE_SVG;
      playIcon.innerHTML = paused ? PLAY_SVG : PAUSE_SVG;
      playBtn.setAttribute("aria-label", paused ? "Play" : "Pause");
    };

    const syncMuteUI = () => {
      muteIcon.innerHTML = video.muted ? MUTED_SVG : SOUND_SVG;
      muteBtn.setAttribute("aria-label", video.muted ? "Unmute audio" : "Mute audio");
      muteBtn.classList.toggle("is-accent", !video.muted);
    };

    const flashUI = () => {
      stage.classList.add("show-ui");
      clearTimeout(uiTimer);
      uiTimer = setTimeout(() => stage.classList.remove("show-ui"), 2400);
    };

    const togglePlay = () => {
      if (video.paused) video.play().catch(() => {});
      else video.pause();
      flashUI();
    };

    video.addEventListener("loadedmetadata", () => {
      stage.classList.toggle("is-landscape", video.videoWidth > video.videoHeight);
      timeReadout.textContent = `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`;
    });

    video.addEventListener("loadeddata", () => {
      fallback.classList.add("is-hidden");
      syncPlayUI();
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
      } else {
        fallback.classList.remove("is-hidden");
      }
    });

    video.addEventListener("play", syncPlayUI);
    video.addEventListener("pause", syncPlayUI);

    video.addEventListener("timeupdate", () => {
      const dur = video.duration || 0;
      const pct = dur > 0 ? (video.currentTime / dur) * 100 : 0;
      scrubberFill.style.width = `${pct.toFixed(2)}%`;
      scrubberWrap.setAttribute("aria-valuenow", String(Math.round(pct)));
      timeReadout.textContent = `${formatTime(video.currentTime)} / ${formatTime(dur)}`;
    });

    video.addEventListener("progress", () => {
      if (video.buffered.length > 0 && video.duration > 0) {
        const end = video.buffered.end(video.buffered.length - 1);
        scrubberBuffer.style.width = `${((end / video.duration) * 100).toFixed(2)}%`;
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

    const seekFromClientX = (clientX) => {
      const rect = scrubberWrap.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      if (video.duration) video.currentTime = ratio * video.duration;
    };

    scrubberWrap.addEventListener("pointerdown", (e) => {
      dragging = true;
      scrubberWrap.setPointerCapture(e.pointerId);
      seekFromClientX(e.clientX);
    });
    scrubberWrap.addEventListener("pointermove", (e) => {
      if (dragging) seekFromClientX(e.clientX);
    });
    scrubberWrap.addEventListener("pointerup", () => {
      dragging = false;
    });

    localInput.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      video.src = URL.createObjectURL(file);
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
      if (window.location.protocol !== "http:" && window.location.protocol !== "https:") {
        fallback.classList.remove("is-hidden");
        return;
      }

      if (!customVideo && typeof fetch === "function") {
        try {
          const res = await fetch("./videos/playlist.json", { cache: "no-store" });
          if (res.ok) {
            const list = await res.json();
            if (Array.isArray(list) && list.length > 0) {
              const mapped = list.map(normalizeVideoPath).filter(Boolean);
              if (mapped.length > 0) {
                candidates = Array.from(new Set([...mapped, ...candidates]));
              }
            }
          }
        } catch {}
      }

      candidateIdx = 0;
      video.src = candidates[0];
    };

    startVideoSource();
    syncMuteUI();
    syncPlayUI();
  };

  window.DARIN_PLAYER = { init: initVideoPlayer };
})();
