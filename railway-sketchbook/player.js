const player = document.querySelector("[data-player]");

if (player) {
  const video = player.querySelector("video");
  const play = player.querySelector("button");
  const status = document.querySelector("[data-film-error]");
  let observer;

  async function startPlayback(event) {
    observer?.disconnect();
    video.controls = true;

    try {
      await video.play();
    } catch {
      if (!event) video.controls = false;
    }

    if (event?.detail === 0) video.focus({ preventScroll: true });
  }

  document.querySelector("[data-start-film]").addEventListener("click", startPlayback);
  play.addEventListener("click", startPlayback);
  video.addEventListener("error", () => { status.hidden = false; }, true);
  video.addEventListener("playing", () => {
    status.hidden = true;
    play.hidden = true;
    video.controls = true;
  });

  play.hidden = false;
  video.controls = false;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!reducedMotion.matches && "IntersectionObserver" in window) {
    observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= 0.35) startPlayback();
    }, { threshold: 0.35 });
    observer.observe(video);
  }
}

const languageMenu = document.querySelector(".language-menu");

if (languageMenu) {
  document.addEventListener("click", (event) => {
    if (languageMenu.open && !languageMenu.contains(event.target)) languageMenu.open = false;
  });
  languageMenu.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !languageMenu.open) return;
    languageMenu.open = false;
    languageMenu.querySelector("summary").focus();
  });
}
