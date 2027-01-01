// PHOTO SETUP: add files to assets/images/ and update these paths when ready.
const photoGallery = [
  { src: "assets/images/sandu-01.jpg", caption: "the brightest smile" },
  { src: "assets/images/sandu-02.jpg", caption: "little adventures" },
  { src: "assets/images/sandu-03.jpg", caption: "made of sunshine" },
  { src: "assets/images/sandu-04.jpg", caption: "forever favourite" }
];

const scenes = [...document.querySelectorAll(".scene")];
const dots = [...document.querySelectorAll(".nav-dot")];
const progress = document.getElementById("progress");
let currentScene = 0;

function showScene(index) {
  currentScene = Math.max(0, Math.min(index, scenes.length - 1));
  scenes.forEach((scene, i) => {
    scene.classList.toggle("active", i === currentScene);
    scene.setAttribute("aria-hidden", i === currentScene ? "false" : "true");
  });
  dots.forEach((dot, i) => {
    dot.classList.toggle("active", i === currentScene);
    dot.setAttribute("aria-current", i === currentScene ? "step" : "false");
  });
  progress.style.width = ((currentScene + 1) / scenes.length * 100) + "%";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-next]").forEach(button => {
  button.addEventListener("click", () => showScene(currentScene + 1));
});
dots.forEach(dot => dot.addEventListener("click", () => showScene(Number(dot.dataset.go))));

document.querySelectorAll(".gift-card").forEach(card => {
  card.addEventListener("click", () => {
    const isOpen = card.classList.toggle("open");
    card.setAttribute("aria-expanded", String(isOpen));
  });
});

const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxCaption = document.getElementById("lightbox-caption");
document.querySelectorAll(".gallery-card").forEach(card => {
  card.addEventListener("click", () => {
    const photo = photoGallery[Number(card.dataset.photo)];
    const image = new Image();
    image.onload = () => {
      lightboxImage.src = photo.src;
      lightboxCaption.textContent = photo.caption;
      lightbox.classList.add("open");
    };
    image.onerror = () => {
      lightboxCaption.textContent = "Add your photo at " + photo.src + " to see this memory here.";
      lightboxImage.removeAttribute("src");
      lightbox.classList.add("open");
    };
    image.src = photo.src;
  });
});
function closeLightbox() {
  lightbox.classList.remove("open");
  lightboxImage.removeAttribute("src");
}
document.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
lightbox.addEventListener("click", event => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeLightbox();
});

function celebrate() {
  const symbols = ["♡", "✦", "✿", "·"];
  for (let i = 0; i < 75; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.color = ["#bd777d", "#d8a6a0", "#b8bda9", "#e6c9a8"][i % 4];
    piece.style.fontSize = (10 + Math.random() * 13) + "px";
    piece.style.animationDelay = Math.random() * .8 + "s";
    document.body.appendChild(piece);
    window.setTimeout(() => piece.remove(), 4200);
  }
}
document.getElementById("confetti-button").addEventListener("click", celebrate);

// Start at the opening scene.
showScene(0);
