document.addEventListener("DOMContentLoaded", () => {
  const audio = document.getElementById("site-audio");
  const musicButton = document.getElementById("site-music-toggle");

  const read = (key) => { try { return sessionStorage.getItem(key); } catch (_) { return null; } };
  const write = (key, value) => { try { sessionStorage.setItem(key, value); } catch (_) {} };
  const setLabel = (message, playing) => {
    if (!musicButton) return;
    const span = musicButton.querySelector("span");
    if (span) span.textContent = message;
    musicButton.classList.toggle("is-playing", !!playing);
    musicButton.setAttribute("aria-pressed", playing ? "true" : "false");
  };
  const refreshMusic = () => {
    if (!audio) return;
    setLabel(audio.paused ? "Play music" : "Music on · Pause", !audio.paused);
  };

  if (audio) {
    audio.volume = 0.58;
    audio.loop = true;
    audio.preload = "auto";
    audio.addEventListener("play", refreshMusic);
    audio.addEventListener("pause", refreshMusic);
    audio.addEventListener("error", () => setLabel("Music file unavailable", false));

    const savedTime = Number(read("sanduMusicTime") || 0);
    if (savedTime > 0 && Number.isFinite(savedTime)) {
      audio.addEventListener("loadedmetadata", () => {
        try { audio.currentTime = Math.min(savedTime, Math.max(0, audio.duration - 1)); } catch (_) {}
      }, { once: true });
    }

    if (read("sanduMusicOn") === "yes") {
      audio.play().then(refreshMusic).catch(() => setLabel("Tap Play to continue", false));
    }
  }

  if (musicButton && audio) {
    musicButton.addEventListener("click", async () => {
      if (!audio.paused) {
        audio.pause();
        write("sanduMusicOn", "no");
        write("sanduMusicTime", String(audio.currentTime || 0));
        refreshMusic();
        return;
      }
      try {
        // First Play starts the song at the beginning; later pages resume it.
        if (read("sanduMusicOn") !== "yes" && !read("sanduMusicTime")) audio.currentTime = 0;
        await audio.play();
        write("sanduMusicOn", "yes");
        refreshMusic();
      } catch (error) {
        setLabel("Tap to retry music", false);
      }
    });
    refreshMusic();
  }

  // Preserve the song position when moving between the separate HTML pages.
  window.addEventListener("pagehide", () => {
    if (audio && read("sanduMusicOn") === "yes") write("sanduMusicTime", String(audio.currentTime || 0));
  });

  // Opening gift
  const gift = document.getElementById("open-gift");
  const overlay = document.getElementById("gift-overlay");
  if (gift && overlay) {
    gift.addEventListener("click", () => {
      if (audio && audio.paused && read("sanduMusicOn") !== "yes") {
        audio.currentTime = 0;
        audio.play().then(() => {
          write("sanduMusicOn", "yes");
          refreshMusic();
        }).catch(() => setLabel("Tap Play to start music", false));
      }
      gift.classList.add("opened");
      window.setTimeout(() => overlay.classList.add("show"), 380);
    });
  }

  document.querySelectorAll(".wish-tile").forEach((tile) => {
    tile.addEventListener("click", () => tile.classList.toggle("expanded"));
  });

  // Blow out the cake candles
  const blowButton = document.getElementById("blow-candles");
  const cake = document.getElementById("birthday-cake");
  const cakeMessage = document.getElementById("cake-message");
  const cakeHint = document.getElementById("cake-hint");
  if (blowButton && cake) {
    blowButton.addEventListener("click", () => {
      cake.classList.add("blown");
      if (cakeMessage) cakeMessage.textContent = "Your wish is on its way... ♡";
      if (cakeHint) cakeHint.textContent = "May every little dream come true, Sandu.";
      blowButton.textContent = "Wish made! ♡";
      blowButton.disabled = true;
    });
  }

  // Confetti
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
    const setBackground = () => document.body.style.setProperty("--page-photo-bg", 'url("' + photoFiles[bgIndex] + '")');
    setBackground();
    window.setInterval(() => { bgIndex = (bgIndex + 1) % photoFiles.length; setBackground(); }, 3600);
  }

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
    const restart = () => { window.clearInterval(timer); timer = window.setInterval(() => show(active + 1), 2400); };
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