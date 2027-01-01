document.addEventListener("DOMContentLoaded", () => {
  // Shared music control: playback starts only after the visitor taps Play,
  // because browsers block sound autoplay without a user gesture.
  const audio = document.getElementById("site-audio");
  const musicButton = document.getElementById("site-music-toggle");

  const setMusicPreference = (enabled) => {
    try { sessionStorage.setItem("sanduMusicOn", enabled ? "yes" : "no"); } catch (_) {}
  };
  const getMusicPreference = () => {
    try { return sessionStorage.getItem("sanduMusicOn") === "yes"; } catch (_) { return false; }
  };
  const renderMusicButton = () => {
    if (!musicButton || !audio) return;
    const playing = !audio.paused && !audio.ended;
    musicButton.classList.toggle("is-playing", playing);
    const label = musicButton.querySelector("span");
    if (label) label.textContent = playing ? "Music on · Pause" : "Play music";
    musicButton.setAttribute("aria-pressed", playing ? "true" : "false");
  };

  if (audio) {
    audio.volume = 0.58;
    audio.loop = true;
    audio.addEventListener("play", renderMusicButton);
    audio.addEventListener("pause", renderMusicButton);
    audio.addEventListener("ended", renderMusicButton);
    // Try to continue between pages if the visitor already enabled music.
    // If the browser blocks this, the visible Play button remains available.
    if (getMusicPreference()) {
      audio.play().then(renderMusicButton).catch(renderMusicButton);
    }
  }

  if (musicButton && audio) {
    musicButton.addEventListener("click", async () => {
      if (audio.paused) {
        try {
          await audio.play();
          setMusicPreference(true);
        } catch (error) {
          setMusicPreference(false);
          const label = musicButton.querySelector("span");
          if (label) label.textContent = "Tap to play again";
        }
      } else {
        audio.pause();
        setMusicPreference(false);
      }
      renderMusicButton();
    });
    renderMusicButton();
  }

  // Opening gift
  const gift = document.getElementById("open-gift");
  const overlay = document.getElementById("gift-overlay");
  if (gift && overlay) {
    gift.addEventListener("click", () => {
      if (audio && audio.paused) {
        audio.play().then(() => {
          setMusicPreference(true);
          renderMusicButton();
        }).catch(renderMusicButton);
      }
      gift.classList.add("opened");
      window.setTimeout(() => overlay.classList.add("show"), 380);
    });
  }

  // Expandable birthday wishes
  document.querySelectorAll(".wish-tile").forEach((tile) => {
    tile.addEventListener("click", () => tile.classList.toggle("expanded"));
  });

  // Birthday cake candles
  const blowButton = document.getElementById("blow-candles");
  const cake = document.getElementById("birthday-cake");
  const cakeMessage = document.getElementById("cake-message");
  const cakeHint = document.getElementById("cake-hint");
  if (blowButton && cake) {
    blowButton.addEventListener("click", () => {
      if (cake.classList.contains("blown")) return;
      cake.classList.add("blown");
      if (cakeMessage) cakeMessage.textContent = "Your wish is on its way... ♡";
      if (cakeHint) cakeHint.textContent = "May every little dream come true, Sandu.";
      blowButton.textContent = "Wish made! ♡";
      blowButton.disabled = true;
    });
  }

  // Confetti celebration
  const celebrate = document.getElementById("celebrate");
  if (celebrate) {
    celebrate.addEventListener("click", () => {
      const marks = ["♡", "✦", "✿", "✧", "♥"];
      for (let i = 0; i < 85; i++) {
        const piece = document.createElement("span");
        piece.className = "confetti";
        piece.textContent = marks[Math.floor(Math.random() * marks.length)];
        piece.style.left = Math.random() * 100 + "vw";
        piece.style.animationDelay = Math.random() * 1.2 + "s";
        piece.style.fontSize = 10 + Math.random() * 18 + "px";
        document.body.appendChild(piece);
        window.setTimeout(() => piece.remove(), 4800);
      }
    });
  }

  // Rotating photo backgrounds
  const photoFiles = [
    "assets/photos/appachchis-family.jpeg", "assets/photos/sandu-portrait.jpeg",
    "assets/photos/memory-collage.jpeg", "assets/photos/family-moment.jpeg",
    "assets/photos/family-portrait.jpeg", "assets/photos/memory-01.jpeg",
    "assets/photos/memory-02.jpeg", "assets/photos/memory-03.jpeg",
    "assets/photos/memory-04.jpeg", "assets/photos/memory-05.jpeg",
    "assets/photos/memory-06.jpeg", "assets/photos/memory-07.jpeg",
    "assets/photos/memory-08.jpeg", "assets/photos/sandu-photogenic.jpeg",
    "assets/photos/sandu-sister-01.jpeg", "assets/photos/sandu-sister-02.jpeg",
    "assets/photos/sandu-sister-03.jpeg", "assets/photos/sandu-sister-04.jpeg",
    "assets/photos/together.jpeg"
  ];
  if (document.body.classList.contains("photo-bg-page")) {
    let bgIndex = 0;
    const setBackground = () => {
      document.body.style.setProperty("--page-photo-bg", 'url("' + photoFiles[bgIndex] + '")');
    };
    setBackground();
    window.setInterval(() => {
      bgIndex = (bgIndex + 1) % photoFiles.length;
      setBackground();
    }, 3600);
  }

  // Memories carousel
  const slides = [...document.querySelectorAll(".memory-slide")];
  const dots = [...document.querySelectorAll(".carousel-dot")];
  const counter = document.getElementById("photo-counter");
  if (slides.length) {
    let active = 0;
    let timer;
    const show = (index) => {
      active = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle("active", i === active));
      dots.forEach((dot, i) => dot.classList.toggle("active", i === active));
      if (counter) counter.textContent = String(active + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
    };
    const restart = () => {
      window.clearInterval(timer);
      timer = window.setInterval(() => show(active + 1), 2400);
    };
    document.getElementById("photo-prev")?.addEventListener("click", () => { show(active - 1); restart(); });
    document.getElementById("photo-next")?.addEventListener("click", () => { show(active + 1); restart(); });
    dots.forEach((dot) => dot.addEventListener("click", () => { show(Number(dot.dataset.go)); restart(); }));
    const carousel = document.querySelector(".photo-carousel");
    carousel?.addEventListener("mouseenter", () => window.clearInterval(timer));
    carousel?.addEventListener("mouseleave", restart);
    let startX = 0;
    carousel?.addEventListener("touchstart", (event) => { startX = event.changedTouches[0].clientX; }, { passive: true });
    carousel?.addEventListener("touchend", (event) => {
      const delta = event.changedTouches[0].clientX - startX;
      if (Math.abs(delta) > 45) { show(active + (delta < 0 ? 1 : -1)); restart(); }
    }, { passive: true });
    show(0);
    restart();
  }
});