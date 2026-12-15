(() => {
  const launcher = document.getElementById("archive-bgm-launcher");
  const caption = document.getElementById("archive-bgm-caption");
  const overlay = document.getElementById("archive-bgm-overlay");
  const closeButton = document.getElementById("archive-bgm-close");
  const audio = document.getElementById("archive-bgm-audio");
  const playButton = document.getElementById("archive-bgm-play");
  const title = document.getElementById("archive-bgm-title");
  const status = document.getElementById("archive-bgm-status");
  const list = document.getElementById("archive-bgm-list");
  const seek = document.getElementById("archive-bgm-seek");
  const elapsed = document.getElementById("archive-bgm-elapsed");
  const duration = document.getElementById("archive-bgm-duration");
  const shuffleButton = document.getElementById("archive-bgm-shuffle");
  const repeatButton = document.getElementById("archive-bgm-repeat");

  if (!launcher || !overlay || !audio || !playButton || !list) return;

  const tracks = [
    { title: "Snowlight", file: "1-Snowlight.mp3" },
    { title: "White Reverie", file: "2-White Reverie.mp3" },
    { title: "Ivory Dream", file: "3-Ivory Dream.mp3" },
    { title: "Somewhere in White", file: "4-Somewhere in White.mp3" },
    { title: "Winter’s Hush", file: "5-Winter's Hush.mp3" },
    { title: "Fading White", file: "6-Fading White.mp3" },
    { title: "Melt Away", file: "7-Melt Away.mp3" },
    { title: "After the Snowfall", file: "8-After the Snowfall.mp3" },
    { title: "Softly, Nowhere", file: "9-Softly, Nowhere.mp3" }
  ];

  let currentIndex = 0;
  let shuffle = false;
  let repeat = false;
  let lastFocus = null;
  let autoplayBlocked = false;

  function timeText(value) {
    return Number.isFinite(value)
      ? Math.floor(value / 60) + ":" + String(Math.floor(value % 60)).padStart(2, "0")
      : "--:--";
  }

  function paintSwitchState(playing) {
    launcher.classList.toggle("is-on", playing);
    launcher.classList.toggle("is-off", !playing);
    launcher.setAttribute("aria-pressed", String(playing));
    launcher.setAttribute("aria-label", playing ? "BGM 끄기" : "BGM 켜기");
    if (caption) caption.textContent = playing ? "BGM ON" : "BGM OFF";
  }

  function paintPlaybackState(playing) {
    paintSwitchState(playing);
    const icon = playButton.querySelector(".archive-bgm-play-icon");
    const label = playButton.querySelector(".archive-bgm-play-label");
    if (icon) icon.textContent = playing ? "Ⅱ" : "▶";
    if (label) label.textContent = playing ? "일시정지" : "재생";
    playButton.setAttribute("aria-label", playing ? "일시정지" : "재생");
    renderTracks();
  }

  function renderTracks() {
    list.replaceChildren(...tracks.map((track, index) => {
      const row = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "archive-bgm-track" + (index === currentIndex ? " is-current" : "");
      button.setAttribute("aria-current", index === currentIndex ? "true" : "false");

      const marker = document.createElement("span");
      marker.className = "archive-bgm-marker";
      marker.textContent = index === currentIndex && !audio.paused ? "Ⅱ" : "";

      const name = document.createElement("span");
      name.textContent = track.title;
      button.append(marker, name);
      button.addEventListener("click", () => selectTrack(index, true));
      row.append(button);
      return row;
    }));
  }

  function setTrackSource() {
    const track = tracks[currentIndex];
    if (audio.dataset.trackIndex === String(currentIndex)) return;
    audio.pause();
    audio.dataset.trackIndex = String(currentIndex);
    audio.src = new URL("./audio/audio/" + encodeURIComponent(track.file), document.baseURI).href;
    audio.load();
  }

  async function playCurrentTrack() {
    setTrackSource();
    if (status) status.textContent = "음원을 불러와 재생 중입니다.";
    try {
      const result = audio.play();
      if (result && typeof result.then === "function") await result;
      autoplayBlocked = false;
      if (status) status.textContent = "재생 중";
      paintPlaybackState(true);
    } catch (error) {
      paintPlaybackState(false);
      autoplayBlocked = !!(error && error.name === "NotAllowedError");
      if (status) {
        status.textContent = autoplayBlocked
          ? "브라우저가 자동재생을 막았습니다. 눈꽃 버튼을 눌러 재생하세요."
          : "음원을 불러오지 못했습니다. 연결을 확인해주세요.";
      }
      console.error("BGM 재생 실패:", audio.currentSrc, error);
    }
  }

  function selectTrack(index, shouldPlay) {
    const nextIndex = (index + tracks.length) % tracks.length;
    if (nextIndex !== currentIndex) {
      currentIndex = nextIndex;
      audio.pause();
      audio.removeAttribute("src");
      delete audio.dataset.trackIndex;
      audio.currentTime = 0;
      seek.value = "0";
      elapsed.textContent = "0:00";
      duration.textContent = "--:--";
    } else if (audio.dataset.trackIndex === String(currentIndex) && Number.isFinite(audio.duration)) {
      audio.currentTime = 0;
    }
    title.textContent = tracks[currentIndex].title;
    renderTracks();
    if (shouldPlay) playCurrentTrack();
  }

  function openPlayer() {
    lastFocus = document.activeElement;
    overlay.hidden = false;
    document.body.classList.add("archive-bgm-active");
    closeButton.focus();
  }

  function closePlayer() {
    overlay.hidden = true;
    document.body.classList.remove("archive-bgm-active");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    else launcher.focus();
  }

  function nextTrack(direction) {
    if (shuffle && direction > 0 && tracks.length > 1) {
      let nextIndex = currentIndex;
      while (nextIndex === currentIndex) nextIndex = Math.floor(Math.random() * tracks.length);
      selectTrack(nextIndex, true);
    } else {
      selectTrack(currentIndex + direction, true);
    }
  }

  launcher.addEventListener("click", () => {
    if (audio.paused) playCurrentTrack();
    else audio.pause();
  });
  if (caption) caption.addEventListener("click", () => {
    openPlayer();
    if (autoplayBlocked) playCurrentTrack();
  });
  closeButton.addEventListener("click", closePlayer);
  overlay.addEventListener("click", event => {
    if (event.target === overlay) closePlayer();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !overlay.hidden) closePlayer();
  });

  playButton.addEventListener("click", () => {
    if (audio.paused) playCurrentTrack();
    else audio.pause();
  });
  document.getElementById("archive-bgm-previous").addEventListener("click", () => nextTrack(-1));
  document.getElementById("archive-bgm-next").addEventListener("click", () => nextTrack(1));

  shuffleButton.addEventListener("click", () => {
    shuffle = !shuffle;
    shuffleButton.setAttribute("aria-pressed", String(shuffle));
    shuffleButton.setAttribute("aria-label", "셔플 " + (shuffle ? "켜짐" : "꺼짐"));
  });
  repeatButton.addEventListener("click", () => {
    repeat = !repeat;
    audio.loop = repeat;
    repeatButton.setAttribute("aria-pressed", String(repeat));
    repeatButton.setAttribute("aria-label", "반복 " + (repeat ? "켜짐" : "꺼짐"));
  });

  seek.addEventListener("input", () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = audio.duration * Number(seek.value) / 100;
    }
  });
  audio.addEventListener("loadedmetadata", () => {
    duration.textContent = timeText(audio.duration);
  });
  audio.addEventListener("timeupdate", () => {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      seek.value = String(audio.currentTime / audio.duration * 100);
      elapsed.textContent = timeText(audio.currentTime);
      duration.textContent = timeText(audio.duration);
    }
  });
  audio.addEventListener("play", () => {
    if (status) status.textContent = "재생 중";
    paintPlaybackState(true);
  });
  audio.addEventListener("pause", () => paintPlaybackState(false));
  audio.addEventListener("error", () => {
    if (status) status.textContent = "음원을 불러오지 못했습니다. 연결을 확인해주세요.";
    console.error("BGM 음원 오류:", audio.currentSrc, audio.error);
  });
  audio.addEventListener("ended", () => {
    if (!repeat) nextTrack(1);
  });

  title.textContent = tracks[0].title;
  paintSwitchState(false);
  renderTracks();
  playCurrentTrack();
})();
