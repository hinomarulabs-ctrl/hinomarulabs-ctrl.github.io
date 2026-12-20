const menu = document.querySelector(".language-menu");
const toggle = document.querySelector(".burger");
const links = document.querySelector(".links");
const closeNav = () => toggle.setAttribute("aria-expanded", "false");
toggle.addEventListener("click", () => {
  menu.open = false;
  toggle.setAttribute(
    "aria-expanded",
    String(toggle.getAttribute("aria-expanded") !== "true"),
  );
});
document.addEventListener("click", (event) => {
  if (!menu.contains(event.target) || event.target.closest("a"))
    menu.open = false;
  if (!toggle.contains(event.target)) closeNav();
});
document.addEventListener("focusin", (event) => {
  if (!menu.contains(event.target)) menu.open = false;
  if (!links.contains(event.target) && !toggle.contains(event.target))
    closeNav();
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (menu.open) {
    menu.open = false;
    menu.querySelector("summary").focus();
  } else if (toggle.getAttribute("aria-expanded") === "true") {
    closeNav();
    toggle.focus();
  }
});
for (const group of document.querySelectorAll(".gallery")) {
  const buttons = [...group.querySelectorAll("button")];
  const panel = (btn) =>
    document.getElementById(btn.getAttribute("aria-controls"));
  const select = (btn) => {
    for (const opt of buttons) {
      opt.setAttribute("aria-pressed", String(opt === btn));
      panel(opt).hidden = opt !== btn;
    }
  };
  for (const [i, btn] of buttons.entries()) {
    panel(btn).setAttribute("aria-live", "polite");
    btn.addEventListener("click", () => select(btn));
    btn.addEventListener("keydown", (event) => {
      const dir = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (!dir) return;
      event.preventDefault();
      const next = buttons[(i + dir + buttons.length) % buttons.length];
      next.focus();
      select(next);
    });
  }
  select(group.querySelector('[aria-pressed="true"]'));
}
document.documentElement.classList.add("enhanced");

const movie = document.querySelector("video");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let inView = false;
let manualPause = false;
let requested = false;

function play() {
  movie.play().catch(() => {
    // Native controls remain available when autoplay is blocked.
    if (movie.error) document.querySelector("figcaption").hidden = false;
  });
}
function syncPlayback() {
  if (!inView || document.hidden) {
    if (document.hidden || (!requested && !document.fullscreenElement)) movie.pause();
  } else if (requested || (!reduced.matches && !manualPause)) {
    requested = false;
    play();
  }
}
movie.addEventListener("pause", () => {
  if (inView && !document.hidden && !movie.ended) manualPause = true;
});
movie.addEventListener("play", () => {
  manualPause = false;
});
movie.addEventListener("error", () => {
  document.querySelector("figcaption").hidden = false;
});
document.querySelector(".watch").addEventListener("click", () => {
  requested = !inView;
  manualPause = false;
  movie.currentTime = 0;
  play();
});
new IntersectionObserver(
  ([entry]) => {
    inView = entry.intersectionRatio >= 0.28;
    syncPlayback();
  },
  { threshold: [0, 0.28] },
).observe(movie);
document.addEventListener("visibilitychange", syncPlayback);
reduced.addEventListener("change", () => {
  if (reduced.matches) movie.pause();
  else syncPlayback();
});
