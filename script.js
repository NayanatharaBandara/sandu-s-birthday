// Small interactions shared by every page.
document.addEventListener("DOMContentLoaded", () => {
  const gift = document.getElementById("open-gift");
  const overlay = document.getElementById("gift-overlay");
  if (gift && overlay) gift.addEventListener("click", () => { gift.classList.add("opened"); overlay.classList.add("show"); });
  document.querySelectorAll(".wish-tile").forEach(tile => tile.addEventListener("click", () => tile.classList.toggle("expanded")));
  const celebrate = document.getElementById("celebrate");
  if (celebrate) celebrate.addEventListener("click", () => {
    const marks = ["♡","✦","✿","✧","·"];
    for (let i=0;i<85;i++) { const p=document.createElement("span"); p.className="confetti"; p.textContent=marks[Math.floor(Math.random()*marks.length)]; p.style.left=Math.random()*100+"vw"; p.style.animationDelay=Math.random()*1.2+"s"; p.style.fontSize=10+Math.random()*18+"px"; document.body.appendChild(p); setTimeout(()=>p.remove(),4800); }
  });
});