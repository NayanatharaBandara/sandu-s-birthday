(() => {
  const audio = document.getElementById("site-audio");
  const musicButton = document.getElementById("site-music-toggle");
  const read = (key) => { try { return sessionStorage.getItem(key); } catch (_) { return null; } };
  const write = (key, value) => { try { sessionStorage.setItem(key, value); } catch (_) {} };
  const refreshMusic = () => {
    if (!audio || !musicButton) return;
    const playing = !audio.paused;
    const label = musicButton.querySelector("span");
    if (label) label.textContent = playing ? "Music on · Pause" : "Play music";
    musicButton.classList.toggle("is-playing", playing);
    musicButton.setAttribute("aria-pressed", playing ? "true" : "false");
  };

  if (audio) {
    audio.volume = 0.58;
    audio.loop = true;
    audio.preload = "auto";
    audio.addEventListener("play", refreshMusic);
    audio.addEventListener("pause", refreshMusic);
    audio.addEventListener("error", () => {
      const label = musicButton && musicButton.querySelector("span");
      if (label) label.textContent = "Music unavailable";
    });
  }
  if (audio) {
    // Try audible autoplay immediately on the opening page.
    audio.play().then(() => {
      write("sanduMusicOn", "yes");
      refreshMusic();
    }).catch(() => {
      // Browsers that block autoplay start the song on the visitor's first gesture.
      const startAfterGesture = () => {
        if (!audio.paused) return;
        audio.play().then(() => {
          write("sanduMusicOn", "yes");
          refreshMusic();
        }).catch(() => {});
      };
      ["pointerdown", "touchstart", "keydown"].forEach(type => {
        document.addEventListener(type, startAfterGesture, { once: true, passive: true });
      });
    });
  }

  if (musicButton && audio) {
    musicButton.addEventListener("click", async () => {
      if (!audio.paused) {
        audio.pause();
        write("sanduMusicOn", "no");
        refreshMusic();
        return;
      }
      try {
        await audio.play();
        write("sanduMusicOn", "yes");
        refreshMusic();
      } catch (_) {
        const label = musicButton.querySelector("span");
        if (label) label.textContent = "Tap to play";
      }
    });
  }

  const initPage = () => {
    const gift = document.getElementById("open-gift");
    const overlay = document.getElementById("gift-overlay");
    if (gift && overlay && !gift.dataset.bound) {
      gift.dataset.bound = "yes";
      gift.addEventListener("click", () => {
        gift.classList.add("opened");
        window.setTimeout(() => overlay.classList.add("show"), 380);
      });
    }

    document.querySelectorAll(".wish-tile").forEach(tile => {
      if (tile.dataset.bound) return;
      tile.dataset.bound = "yes";
      tile.addEventListener("click", () => tile.classList.toggle("expanded"));
    });

    const blowButton = document.getElementById("blow-candles");
    const cake = document.getElementById("birthday-cake");
    if (blowButton && cake && !blowButton.dataset.bound) {
      blowButton.dataset.bound = "yes";
      blowButton.addEventListener("click", () => {
        cake.classList.add("blown");
        const message = document.getElementById("cake-message");
        const hint = document.getElementById("cake-hint");
        if (message) message.textContent = "Your wish is on its way... ♡";
        if (hint) hint.textContent = "May every little dream come true, Sandu.";
        blowButton.textContent = "Wish made! ♡";
        blowButton.disabled = true;
      });
    }

    const celebrate = document.getElementById("celebrate");
    if (celebrate && !celebrate.dataset.bound) {
      celebrate.dataset.bound = "yes";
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

    const rsvpForm = document.getElementById("rsvp-form");
    if (rsvpForm && !rsvpForm.dataset.bound) {
      rsvpForm.dataset.bound = "yes";
      rsvpForm.addEventListener("submit", event => {
        event.preventDefault();
        const recipient = document.getElementById("rsvp-recipient").value;
        const name = document.getElementById("rsvp-name").value.trim();
        const thought = document.getElementById("rsvp-thought").value.trim();
        if (!recipient || !name || !thought) return;
        const isSandu = recipient === "sandu";
        const number = isSandu ? "94716962409" : "94705370260";
        const heading = isSandu ? "Birthday message for Sandu ♡" : "A message for the website creator";
        const message = heading + "\nFrom: " + name + "\n\n" + thought;
        window.open("https://wa.me/" + number + "?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");
      });
    }

    const photos = ["assets/photos/appachchis-family.jpeg","assets/photos/sandu-portrait.jpeg","assets/photos/memory-collage.jpeg","assets/photos/family-moment.jpeg","assets/photos/family-portrait.jpeg","assets/photos/memory-01.jpeg","assets/photos/memory-02.jpeg","assets/photos/memory-03.jpeg","assets/photos/memory-04.jpeg","assets/photos/memory-05.jpeg","assets/photos/memory-06.jpeg","assets/photos/memory-07.jpeg","assets/photos/memory-08.jpeg","assets/photos/sandu-photogenic.jpeg","assets/photos/sandu-sister-01.jpeg","assets/photos/sandu-sister-02.jpeg","assets/photos/sandu-sister-03.jpeg","assets/photos/sandu-sister-04.jpeg","assets/photos/together.jpeg"];
    if (document.body.classList.contains("photo-bg-page")) {
      let index = 0;
      const setBackground = () => document.body.style.setProperty("--page-photo-bg", 'url("' + photos[index] + '")');
      setBackground();
      if (!document.body.dataset.bgTimer) {
        document.body.dataset.bgTimer = "yes";
        window.setInterval(() => { index = (index + 1) % photos.length; setBackground(); }, 3600);
      }
    }

    const slides = [...document.querySelectorAll(".memory-slide")];
    const dots = [...document.querySelectorAll(".carousel-dot")];
    const counter = document.getElementById("photo-counter");
    if (slides.length && !slides[0].dataset.bound) {
      slides[0].dataset.bound = "yes";
      let active = 0;
      let timer;
      const show = index => {
        active = (index + slides.length) % slides.length;
        slides.forEach((slide, i) => slide.classList.toggle("active", i === active));
        dots.forEach((dot, i) => dot.classList.toggle("active", i === active));
        if (counter) counter.textContent = String(active + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
      };
      const restart = () => { clearInterval(timer); timer = setInterval(() => show(active + 1), 2400); };
      document.getElementById("photo-prev")?.addEventListener("click", () => { show(active - 1); restart(); });
      document.getElementById("photo-next")?.addEventListener("click", () => { show(active + 1); restart(); });
      dots.forEach(dot => dot.addEventListener("click", () => { show(Number(dot.dataset.go)); restart(); }));
      const carousel = document.querySelector(".photo-carousel");
      carousel?.addEventListener("mouseenter", () => clearInterval(timer));
      carousel?.addEventListener("mouseleave", restart);
      let startX = 0;
      carousel?.addEventListener("touchstart", event => { startX = event.changedTouches[0].clientX; }, { passive: true });
      carousel?.addEventListener("touchend", event => {
        const dx = event.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 45) { show(active + (dx < 0 ? 1 : -1)); restart(); }
      }, { passive: true });
      show(0);
      restart();
    }
  };

  const navigate = async url => {
    try {
      const response = await fetch(url, { credentials: "same-origin" });
      if (!response.ok) throw new Error("Could not load page");
      const next = new DOMParser().parseFromString(await response.text(), "text/html");
      const keepAudio = document.getElementById("site-audio");
      const keepButton = document.getElementById("site-music-toggle");
      document.body.className = next.body.className;
      document.body.replaceChildren();
      [...next.body.childNodes].forEach(node => {
        if (node.nodeType === 1 && (node.id === "site-audio" || node.id === "site-music-toggle" || (node.tagName === "SCRIPT" && node.src.includes("script.js")))) return;
        document.body.appendChild(document.importNode(node, true));
      });
      if (keepAudio) document.body.appendChild(keepAudio);
      if (keepButton) document.body.appendChild(keepButton);
      history.pushState({}, "", url);
      document.title = next.title;
      window.scrollTo(0, 0);
      initPage();
      refreshMusic();
    } catch (_) {
      window.location.href = url;
    }
  };

  document.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === "_blank") return;
    const target = new URL(link.href, location.href);
    if (target.origin !== location.origin || !/\.html?$/.test(target.pathname) || target.pathname === location.pathname) return;
    event.preventDefault();
    navigate(target.href);
  });
  window.addEventListener("popstate", () => navigate(location.href));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initPage, { once: true });
  else initPage();
  refreshMusic();
})();