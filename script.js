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


const characterPopup = document.getElementById("character-popup");
const characterPopupImage = document.getElementById("character-popup-image");
const characterPopupLogo = document.getElementById("character-popup-logo");
const characterPopupFactionLink = document.getElementById("character-popup-faction-link");
const factionDestinationUrls = {
  REVERIE: "http://zeta-ai.io/ko/plots/d542e3e9-2a74-4781-8c4d-11259bcab2f2/profile?share_id=16hz4xivl",
  REGRET: "https://zeta-ai.io/ko/plots/48ff9a41-6f82-4ef6-a12f-45e411d111e3/profile?share_id=m2jly7p8",
  CELESTE: "https://zeta-ai.io/ko/plots/1287e5a5-c739-47d9-97f6-49eae3c662b6/profile?share_id=1ujq85mh",
  DELIGHT: "https://zeta-ai.io/ko/plots/0f963899-e47d-4656-abf3-bc9750db420d/profile"
};
const characterPopupClose = document.getElementById("character-popup-close");
const characterPopupProfile = document.getElementById("character-popup-profile");
const characterPopupMeta = document.getElementById("character-popup-meta");
const characterPopupRole = document.getElementById("character-popup-role");
const characterPopupFacts = document.getElementById("character-popup-facts");
const characterPopupQuote = document.getElementById("character-popup-quote");

function openCharacterPopup(character) {
  if (!characterPopup || !characterPopupImage) return;
  const factionColors = {
    REVERIE: "#d8c8ef",
    REGRET: "#efadb3",
    CELESTE: "#b7d6ff",
    DELIGHT: "#b6e4c2"
  };
  characterPopup.dataset.faction = character.faction || "";
  characterPopup.style.setProperty("--popup-accent", factionColors[character.faction] || "#d8e2ee");
  characterPopupImage.src = character.popupImage || character.image;
  characterPopupImage.alt = character.name + " 캐릭터 이미지";
  const profile = character.popupProfile;
  if (characterPopupProfile) {
    characterPopupProfile.hidden = !profile;
    if (profile) {
      characterPopupMeta.textContent = profile.meta || "";
      characterPopupRole.textContent = profile.role || "";
      characterPopupQuote.textContent = profile.quote || "";
      characterPopupFacts.replaceChildren();
      (profile.facts || []).forEach((fact) => {
        const article = document.createElement("article");
        article.className = "character-popup-fact";
        const label = document.createElement("h3");
        label.textContent = fact.label || "";
        const detail = document.createElement("p");
        detail.textContent = fact.text || "";
        article.append(label, detail);
        characterPopupFacts.append(article);
      });
    }
  }
  if (characterPopupFactionLink) {
    const destination = factionDestinationUrls[character.faction];
    if (destination) {
      characterPopupFactionLink.href = destination;
      characterPopupFactionLink.removeAttribute("aria-disabled");
      characterPopupFactionLink.setAttribute("aria-label", (character.faction || "세력") + " ZETA 플롯 열기");
    } else {
      characterPopupFactionLink.removeAttribute("href");
      characterPopupFactionLink.setAttribute("aria-disabled", "true");
    }
  }
  if (characterPopupLogo) {
    characterPopupLogo.src = character.factionLogo || "";
    characterPopupLogo.alt = (character.faction || "세력") + " 소속 로고";
  }
  characterPopup.hidden = false;
  document.body.classList.add("character-popup-open");
  characterPopupClose?.focus();
}

function closeCharacterPopup() {
  if (!characterPopup || characterPopup.hidden) return;
  characterPopup.hidden = true;
  characterPopupImage?.removeAttribute("src");
  document.body.classList.remove("character-popup-open");
}

characterPopupClose?.addEventListener("click", closeCharacterPopup);
characterPopup?.addEventListener("click", (event) => {
  if (event.target === characterPopup) closeCharacterPopup();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeCharacterPopup();
});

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

    const factionDestinationLink = document.createElement("a");
    factionDestinationLink.className = "faction-destination-link";
    factionDestinationLink.target = "_blank";
    factionDestinationLink.rel = "noopener noreferrer";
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
    factionDestinationLink.append(factionTagline, factionArrow, factionLogo);
    infoColumn.append(factionDestinationLink, detailsPanel);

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

      visual.addEventListener("click", () => {
        selectCharacter(index);
        openCharacterPopup(character);
      });
    });

    const firstPreview = track.firstElementChild?.cloneNode(true);
    const lastPreview = track.lastElementChild?.cloneNode(true);
    if (firstPreview && lastPreview) {
      firstPreview.classList.remove("is-active");
      lastPreview.classList.remove("is-active");
      firstPreview.setAttribute("aria-hidden", "true");
      lastPreview.setAttribute("aria-hidden", "true");
      firstPreview.inert = true;
      lastPreview.inert = true;
      track.prepend(lastPreview);
      track.append(firstPreview);
    }
    const cards = Array.from(track.children);

    function updatePosition() {
      const activeCard = cards[currentIndex + 1];
      if (!activeCard) return;

      const offset =
        viewport.clientWidth / 2 -
        (activeCard.offsetLeft + activeCard.offsetWidth / 2);

      track.style.transform = `translateX(${offset}px)`;
    }

    function renderDetails(character, index) {
      detailsPanel.innerHTML = "";
      const destination = factionDestinationUrls[character.faction];
      factionDestinationLink.hidden = !destination;
      if (destination) {
        factionDestinationLink.href = destination;
        factionDestinationLink.removeAttribute("aria-disabled");
        factionDestinationLink.setAttribute("aria-label", (character.faction || "세력") + " ZETA 플롯 열기");
      } else {
        factionDestinationLink.removeAttribute("href");
        factionDestinationLink.setAttribute("aria-disabled", "true");
      }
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
        const active = i === currentIndex + 1;
        card.classList.toggle("is-active", active);
        const button = card.querySelector(".character-visual");
        button.setAttribute("aria-pressed", String(active));
      });

      const character = characters[currentIndex];
      currentName.textContent = character.faction || character.name;
      currentName.dataset.faction = character.faction || "";
      renderDetails(character, currentIndex);

      requestAnimationFrame(updatePosition);
    }

    const portraitNav = document.getElementById("mobile-character-portraits");
    if (portraitNav) {
      const factionOrder = { REVERIE: 0, CELESTE: 1, REGRET: 2, DELIGHT: 3 };
      const portraitEntries = characters
        .map((character, index) => ({ character, index }))
        .sort((a, b) =>
          (factionOrder[a.character.faction] ?? 99) -
          (factionOrder[b.character.faction] ?? 99) || a.index - b.index
        );

      portraitEntries.forEach(({ character, index }, displayIndex) => {
        const portraitButton = document.createElement("button");
        portraitButton.type = "button";
        portraitButton.className = "mobile-character-portrait";
        portraitButton.setAttribute("aria-label", character.name + " 기록 열기");
        const portrait = document.createElement("img");
        portrait.src = character.image;
        portrait.alt = "";
        portrait.loading = displayIndex < 7 ? "eager" : "lazy";
        portrait.decoding = "async";
        const portraitName = document.createElement("span");
        portraitName.textContent = character.name;
        portraitButton.append(portrait, portraitName);
        portraitButton.addEventListener("click", () => {
          selectCharacter(index);
          openCharacterPopup(character);
        });
        portraitNav.appendChild(portraitButton);
      });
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


/* Rotate the four faction artworks in the mobile introduction once per second. */
(() => {
  const slides = Array.from(document.querySelectorAll(".mobile-intro-slide"));
  if (slides.length < 2) return;
  let active = 0;
  window.setInterval(() => {
    slides[active].classList.remove("is-active");
    active = (active + 1) % slides.length;
    slides[active].classList.add("is-active");
  }, 3000);
})();


/* Keep the intro as the main screen and swap portraits for a compact carousel. */
(() => {
  const gate = document.getElementById("mobile-entry-gate");
  const enter = document.getElementById("mobile-entry-button");
  const portraitNav = document.getElementById("mobile-character-portraits");
  const carouselHost = document.getElementById("mobile-entry-carousel-host");
  const carousel = document.getElementById("character-list");
  if (!gate || !enter || !portraitNav || !carouselHost || !carousel) return;

  const carouselHome = carousel.parentElement;
  const initialLabel = "캐릭터 크게보기 <span aria-hidden=\"true\">↓</span>";
  let entered = false;
  document.body.classList.add("mobile-entry-active");

  enter.addEventListener("click", () => {
    entered = !entered;
    if (entered) {
      carouselHost.hidden = false;
      carouselHost.appendChild(carousel);
      portraitNav.hidden = true;
      gate.classList.add("is-entered");
      document.body.classList.add("archive-intro-mode");
      enter.innerHTML = "아이콘 목록 보기 <span aria-hidden=\"true\">↑</span>";
      enter.setAttribute("aria-expanded", "true");
    } else {
      if (carouselHome) carouselHome.appendChild(carousel);
      carouselHost.hidden = true;
      portraitNav.hidden = false;
      gate.classList.remove("is-entered");
      enter.innerHTML = initialLabel;
      enter.setAttribute("aria-expanded", "false");
    }
    window.dispatchEvent(new Event("resize"));
  });
})();


/* Keep the entry archive count in sync with the character data. */
(() => {
  const count = document.getElementById("mobile-entry-record-count");
  if (count) count.textContent = String(characters.length).padStart(2, "0") + " 인물기록";
})();


/* Open the REVERIE outpost introduction from its mobile intro emblem. */
(() => {
  const trigger = document.getElementById("mobile-reverie-logo");
  const detail = document.getElementById("mobile-reverie-detail");
  const back = document.getElementById("mobile-reverie-back");
  if (!trigger || !detail || !back) return;
  trigger.addEventListener("click", () => {
    detail.hidden = false;
    back.focus({ preventScroll:true });
  });
  back.addEventListener("click", () => {
    detail.hidden = true;
    trigger.focus({ preventScroll:true });
  });
})();


/* Open the REGRET outpost introduction from its mobile intro emblem. */
(() => {
  const trigger = document.getElementById("mobile-regret-logo");
  const detail = document.getElementById("mobile-regret-detail");
  const back = document.getElementById("mobile-regret-back");
  if (!trigger || !detail || !back) return;
  trigger.addEventListener("click", () => {
    detail.hidden = false;
    back.focus({ preventScroll:true });
  });
  back.addEventListener("click", () => {
    detail.hidden = true;
    trigger.focus({ preventScroll:true });
  });
})();


/* Open the CELESTE broadcast station introduction from its intro emblem. */
(() => {
  const trigger = document.getElementById("mobile-celeste-logo");
  const detail = document.getElementById("mobile-celeste-detail");
  const back = document.getElementById("mobile-celeste-back");
  if (!trigger || !detail || !back) return;
  trigger.addEventListener("click", () => {
    detail.hidden = false;
    back.focus({ preventScroll:true });
  });
  back.addEventListener("click", () => {
    detail.hidden = true;
    trigger.focus({ preventScroll:true });
  });
})();


/* Open the DELIGHT hospital introduction from its mobile intro emblem. */
(() => {
  const trigger = document.getElementById("mobile-delight-logo");
  const detail = document.getElementById("mobile-delight-detail");
  const back = document.getElementById("mobile-delight-back");
  if (!trigger || !detail || !back) return;
  trigger.addEventListener("click", () => {
    detail.hidden = false;
    back.focus({ preventScroll:true });
  });
  back.addEventListener("click", () => {
    detail.hidden = true;
    trigger.focus({ preventScroll:true });
  });
})();

// Reveal the unknown portrait once per page, after returning from any outpost.
(() => {
  const portraits = document.getElementById("mobile-character-portraits");
  if (!portraits) return;
  function revealPortrait() {
    if (portraits.querySelector(".mystery-portrait")) return;
    const mystery = document.createElement("button");
    mystery.type = "button";
    mystery.setAttribute("aria-label", "???");
    const gallery = document.getElementById("if-gallery");
    const bgm = document.getElementById("archive-bgm-audio");
    const music = document.getElementById("gallery-music");
    function stopMusic() {
      music.pause();
      music.currentTime = 0;
    }
    window.addEventListener("pagehide", stopMusic);
    const rows = gallery.querySelector(".if-rows");
    const current = ["Han-Yu-dam", "Kwon-Lee-heon", "Nam-Do-ha", "Lee-Ro-woon"];
    function addRow(names, suffix) {
      const strip = document.createElement("div");
      for (const name of names.concat(names)) {
        const image = document.createElement("img");
        image.alt = "";
        image.src = "./images/" + name + suffix;
        strip.append(image);
      }
      const slices = strip.cloneNode(true);
      slices.className = "if-glitch";
      strip.append(slices);
      rows.append(strip);
    }
    mystery.addEventListener("click", () => {
      if (mystery.classList.contains("is-broken")) return;
      if (!rows.childElementCount) {
        addRow(current, ".jpg");
        addRow([current[1], current[2], current[0], current[3]], "_past.jpeg");
      }
      // Start directly within the tap so mobile browsers allow playback.
      bgm.pause();
      music.play().catch(error => {
        if (error.name !== "AbortError") console.error("갤러리 음악 재생 실패", error);
      });
      mystery.classList.add("is-broken");
      setTimeout(() => {
        mystery.classList.remove("is-broken");
        if (mystery.getClientRects().length) gallery.showModal(); else stopMusic();
      }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 650);
    });
    gallery.querySelector("button").addEventListener("click", () => gallery.close());
    gallery.addEventListener("close", () => {
      stopMusic();
      mystery.focus({preventScroll:true});
    });
    mystery.className = "mobile-character-portrait mystery-portrait";
    const name = document.createElement("span");
    name.textContent = "???";
    const globe = document.createElement("img");
    globe.src = "./images/snow globe.png";
    globe.alt = "";
    const broken = globe.cloneNode();
    broken.src = "./images/Broken snow globe.png";
    const icon = document.createElement("div");
    icon.className = "globe-icon";
    icon.append(globe, broken);
    mystery.append(icon, name);
    portraits.append(mystery);
  }
  document.querySelectorAll(".mobile-faction-back").forEach(back => {
    back.addEventListener("click", revealPortrait);
  });
})();
