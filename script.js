/* ========================================
   WHITE NOËL - MAIN IMAGE POPUP
======================================== */

const mainPopup = document.getElementById("main-popup");
const mainPopupEnter = document.getElementById("main-popup-enter");
const characterSection = document.getElementById("characters");

function closeMainPopup() {
  if (!mainPopup || mainPopup.hidden) return;

  mainPopup.hidden = true;
  document.body.classList.remove("popup-open");

  if (characterSection) {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => {
      characterSection.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start"
      });
    });
  }
}

if (mainPopup && mainPopupEnter) {
  document.body.classList.add("popup-open");
  mainPopupEnter.addEventListener("click", closeMainPopup);
}

/* ========================================
   WHITE NOËL - CHARACTER GALLERY
   Two-column archive with consistent presentation for every character
======================================== */

const characters = Array.isArray(window.CHARACTERS)
  ? window.CHARACTERS
  : [];

const characterList = document.getElementById("character-list");

if (characterList) {
  characterList.innerHTML = "";
  characterList.classList.add("character-carousel");

  if (characters.length === 0) {
    characterList.textContent = "등록된 캐릭터 데이터가 없습니다.";
  } else {
    // 좌측 기록 패널 + 우측 캐러셀을 하나의 레이아웃으로 구성
    const layout = document.createElement("div");
    layout.className = "character-layout";

    const infoColumn = document.createElement("aside");
    infoColumn.className = "character-info-column";

    const factionLogo = document.createElement("img");
    factionLogo.className = "faction-logo";
    factionLogo.alt = "";
    factionLogo.decoding = "async";
    factionLogo.hidden = true;

    const factionTagline = document.createElement("span");
    factionTagline.className = "faction-tagline";
    factionTagline.textContent = "❄ ZETA 만나러가기 ❄";
    factionTagline.hidden = true;

    const factionArrow = document.createElement("span");
    factionArrow.className = "faction-arrow";
    factionArrow.textContent = "⬇︎";
    factionArrow.setAttribute("aria-hidden", "true");
    factionArrow.hidden = true;

    const detailsPanel = document.createElement("section");
    detailsPanel.className = "character-paper";
    detailsPanel.setAttribute("aria-live", "polite");
    infoColumn.append(factionTagline, factionArrow, factionLogo, detailsPanel);

    const carouselColumn = document.createElement("div");
    carouselColumn.className = "character-carousel-column";

    const viewport = document.createElement("div");
    viewport.className = "character-viewport";

    const track = document.createElement("div");
    track.className = "character-track";
    viewport.appendChild(track);

    const controls = document.createElement("div");
    controls.className = "carousel-controls";

    const prevButton = document.createElement("button");
    prevButton.type = "button";
    prevButton.className = "carousel-arrow";
    prevButton.textContent = "‹";
    prevButton.setAttribute("aria-label", "이전 캐릭터");

    const currentName = document.createElement("span");
    currentName.className = "carousel-current-name";

    const nextButton = document.createElement("button");
    nextButton.type = "button";
    nextButton.className = "carousel-arrow";
    nextButton.textContent = "›";
    nextButton.setAttribute("aria-label", "다음 캐릭터");

    controls.append(prevButton, currentName, nextButton);
    carouselColumn.append(viewport, controls);
    layout.append(infoColumn, carouselColumn);
    characterList.appendChild(layout);

    let currentIndex = 0;

    characters.forEach((character, index) => {
      const card = document.createElement("article");
      card.className = "character-card";

      const visual = document.createElement("button");
      visual.type = "button";
      visual.className = "character-visual";
      visual.setAttribute("aria-label", character.name + " 선택");

      const image = document.createElement("img");
      image.src = character.image;
      image.alt = character.alt || character.name;
      image.loading = index < 3 ? "eager" : "lazy";
      image.addEventListener("error", () => {
        console.error("이미지를 불러오지 못했습니다:", character.image);
      });

      const name = document.createElement("span");
      name.className = "character-name";
      name.textContent = character.name;

      visual.appendChild(image);
      card.append(visual, name);
      track.appendChild(card);

      visual.addEventListener("click", () => selectCharacter(index));
    });

    const cards = Array.from(track.children);

    function updatePosition() {
      const activeCard = cards[currentIndex];
      if (!activeCard) return;

      const offset =
        viewport.clientWidth / 2 -
        (activeCard.offsetLeft + activeCard.offsetWidth / 2);

      track.style.transform = `translateX(${offset}px)`;
    }

    function renderDetails(character, index) {
      detailsPanel.innerHTML = "";
      factionTagline.hidden = !character.faction;
      factionArrow.hidden = !character.faction;
      factionTagline.dataset.faction = character.faction || "";
      factionArrow.dataset.faction = character.faction || "";
      if (character.factionLogo) {
        factionLogo.src = character.factionLogo;
        factionLogo.alt = (character.faction || "세력") + " 로고";
        factionLogo.hidden = false;
      } else {
        factionLogo.removeAttribute("src");
        factionLogo.alt = "";
        factionLogo.hidden = true;
      }

      const number = document.createElement("span");
      number.className = "paper-number";
      number.textContent =
        "ARCHIVE FILE / " + String(index + 1).padStart(2, "0");

      const heading = document.createElement("h3");
      heading.textContent = character.name;

      const line = document.createElement("div");
      line.className = "paper-divider";

      const description = document.createElement("p");
      description.className = "character-comment";
      description.textContent =
        character.description || "캐릭터 소개를 추가할 수 있습니다.";

      detailsPanel.append(number, heading, line, description);
    }

    function selectCharacter(index) {
      currentIndex = (index + characters.length) % characters.length;

      cards.forEach((card, i) => {
        const active = i === currentIndex;
        card.classList.toggle("is-active", active);
        const button = card.querySelector(".character-visual");
        button.setAttribute("aria-pressed", String(active));
      });

      const character = characters[currentIndex];
      currentName.textContent = character.faction || character.name;
      renderDetails(character, currentIndex);

      requestAnimationFrame(updatePosition);
    }

    prevButton.addEventListener("click", () => selectCharacter(currentIndex - 1));
    nextButton.addEventListener("click", () => selectCharacter(currentIndex + 1));

    let resizeFrame;
    window.addEventListener("resize", () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(updatePosition);
    });

    selectCharacter(0);
    window.addEventListener("load", updatePosition);
  }
}


/* BGM player rebuilt as an isolated mobile-first component. */
(() => {
  const mobileBgmDisabled = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
  if (mobileBgmDisabled) {
    document.getElementById("bgm-launcher")?.remove();
    document.getElementById("bgm-overlay")?.remove();
    return;
  }
  const audio = document.getElementById("bgm-audio");
  const launcher = document.getElementById("bgm-launcher");
  const overlay = document.getElementById("bgm-overlay");
  const closeButton = document.getElementById("bgm-dismiss");
  const playButton = document.getElementById("bgm-play");
  const playIcon = playButton && playButton.querySelector(".bgm-play-icon");
  const playLabel = playButton && playButton.querySelector(".bgm-play-label");
  const title = document.getElementById("bgm-song-title");
  const status = document.getElementById("bgm-status");
  const list = document.getElementById("bgm-songs");
  const seek = document.getElementById("bgm-seek");
  const elapsed = document.getElementById("bgm-elapsed");
  const length = document.getElementById("bgm-length");
  const songs = [
    "1-Snowlight", "2-White Reverie", "3-Ivory Dream",
    "4-Somewhere in White", "5-Winter's Hush", "6-Fading White",
    "7-Melt Away", "8-After the Snowfall", "9-Softly, Nowhere"
  ];
  let current = 0;
  let shuffle = false;
  let repeat = false;

  const songTitle = name => name.replace(/^\d+-/, "");
  const timeText = value => Number.isFinite(value)
    ? Math.floor(value / 60) + ":" + String(Math.floor(value % 60)).padStart(2, "0")
    : "--:--";

  function paintPlayState(playing) {
    if (playIcon) playIcon.textContent = playing ? "Ⅱ" : "▶";
    if (playLabel) playLabel.textContent = playing ? "일시정지" : "재생";
    if (playButton) playButton.setAttribute("aria-label", playing ? "일시정지" : "재생");
    renderSongs();
  }

  function renderSongs() {
    if (!list) return;
    list.replaceChildren(...songs.map((song, index) => {
      const row = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "bgm-song" + (index === current ? " is-current" : "");
      button.setAttribute("aria-current", index === current ? "true" : "false");
      const marker = document.createElement("span");
      marker.className = "bgm-song-marker";
      marker.textContent = index === current && audio && !audio.paused ? "Ⅱ" : "";
      const name = document.createElement("span");
      name.textContent = songTitle(song);
      button.append(marker, name);
      button.addEventListener("click", () => selectSong(index, true));
      row.append(button);
      return row;
    }));
  }

  function selectSong(index, shouldPlay) {
    current = (index + songs.length) % songs.length;
    const source = "./audio/audio/" + encodeURIComponent(songs[current]) + ".mp3";
    audio.src = new URL(source, document.baseURI).href;
    audio.load();
    title.textContent = songTitle(songs[current]);
    seek.value = "0";
    elapsed.textContent = "0:00";
    length.textContent = "--:--";
    if (status) status.textContent = "선택한 곡을 불러오는 중";
    renderSongs();
    if (shouldPlay) startPlayback();
  }

  function startPlayback() {
    if (!audio) return;
    audio.volume = 0.75;
    const result = audio.play();
    if (result && typeof result.then === "function") {
      result.then(() => {
        if (status) status.textContent = "재생 중";
        paintPlayState(true);
      }).catch(error => {
        paintPlayState(false);
        if (status) status.textContent = error && error.name === "NotAllowedError"
          ? "재생 버튼을 한 번 더 눌러주세요."
          : "음원을 불러오지 못했습니다.";
      });
    }
  }

  function openPlayer() {
    overlay.hidden = false;
    launcher.hidden = true;
    document.body.classList.add("no-scroll");
    closeButton.focus();
    if (!audio.src) selectSong(0, false);
    if (audio.paused) startPlayback();
  }

  function closePlayer() {
    overlay.hidden = true;
    launcher.hidden = false;
    document.body.classList.remove("no-scroll");
    launcher.focus();
  }

  function step(direction) {
    if (shuffle && direction > 0 && songs.length > 1) {
      let next = current;
      while (next === current) next = Math.floor(Math.random() * songs.length);
      selectSong(next, true);
    } else selectSong(current + direction, true);
  }

  launcher.addEventListener("click", openPlayer);
  closeButton.addEventListener("click", closePlayer);
  overlay.addEventListener("click", event => { if (event.target === overlay) closePlayer(); });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !overlay.hidden) closePlayer();
  });
  playButton.addEventListener("click", () => {
    if (audio.paused) startPlayback();
    else audio.pause();
  });
  document.getElementById("bgm-previous").addEventListener("click", () => step(-1));
  document.getElementById("bgm-next").addEventListener("click", () => step(1));
  document.getElementById("bgm-shuffle").addEventListener("click", event => {
    shuffle = !shuffle;
    event.currentTarget.setAttribute("aria-pressed", String(shuffle));
    event.currentTarget.setAttribute("aria-label", "셔플 " + (shuffle ? "켜짐" : "꺼짐"));
  });
  document.getElementById("bgm-repeat").addEventListener("click", event => {
    repeat = !repeat;
    audio.loop = repeat;
    event.currentTarget.setAttribute("aria-pressed", String(repeat));
    event.currentTarget.setAttribute("aria-label", "반복 " + (repeat ? "켜짐" : "꺼짐"));
  });
  seek.addEventListener("input", () => {
    if (audio.duration > 0) audio.currentTime = audio.duration * Number(seek.value) / 100;
  });
  audio.addEventListener("loadedmetadata", () => { length.textContent = timeText(audio.duration); });
  audio.addEventListener("timeupdate", () => {
    if (audio.duration > 0) {
      seek.value = String(audio.currentTime / audio.duration * 100);
      elapsed.textContent = timeText(audio.currentTime);
      length.textContent = timeText(audio.duration);
    }
  });
  audio.addEventListener("play", () => paintPlayState(true));
  audio.addEventListener("pause", () => paintPlayState(false));
  audio.addEventListener("error", () => {
    if (status) status.textContent = "음원을 불러오지 못했습니다.";
  });
  audio.addEventListener("ended", () => {
    if (!repeat) step(1);
  });
  selectSong(0, false);
})();

