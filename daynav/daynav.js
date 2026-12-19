"use strict";
(() => {
function startExample(root, signal) {
  const scenes = [...root.querySelectorAll(".scene")];
  const playback = root.querySelector(".playback");
  const announcement = root.querySelector(".controls [aria-live]");
  let current = 0;
  let seconds = Number(scenes[current].dataset.seconds);
  let deadline = Date.now() + seconds * 1000;
  let paused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let timer;
  const format = n => String(n).padStart(2, "0");

  function render() {
    const scene = scenes[current];
    scene.querySelector(".remaining b").textContent =
      format(Math.floor(seconds / 60)) + ":" + format(seconds % 60);
    const progress = 100 * (1 - seconds / Number(scene.dataset.length));
    scene.querySelector("circle").setAttribute("stroke-dasharray", progress + " 100");
  }

  function select(step, automatic = false) {
    scenes[current].hidden = true;
    current = (current + step + scenes.length) % scenes.length;
    const scene = scenes[current];
    scene.hidden = false;
    seconds = Number(automatic ? scene.dataset.length : scene.dataset.seconds);
    deadline = Date.now() + seconds * 1000;
    playback.querySelector("span").textContent = scene.dataset.time;
    announcement.textContent = scene.querySelector(".task").textContent + " " + scene.dataset.time;
    render();
    scheduleTick();
  }

  function updatePlayback() {
    playback.classList.toggle("paused", paused);
    playback.setAttribute("aria-label", paused ? playback.dataset.play : playback.dataset.pause);
  }

  root.querySelectorAll("[data-step]").forEach(button => {
    button.addEventListener("click", () => select(Number(button.dataset.step)), { signal });
  });
  playback.addEventListener("click", () => {
    paused = !paused;
    deadline = Date.now() + seconds * 1000;
    updatePlayback();
    scheduleTick();
  }, { signal });
  function scheduleTick() {
    clearTimeout(timer);
    if (paused || document.hidden) return;
    const delay = deadline - Date.now() - (seconds - 1) * 1000;
    timer = setTimeout(() => {
      seconds = Math.ceil((deadline - Date.now()) / 1000);
      if (seconds <= 0) return select(1, true);
      render();
      scheduleTick();
    }, Math.max(0, delay));
  }

  document.addEventListener("visibilitychange", scheduleTick, { signal });
  signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
  updatePlayback();
  scheduleTick();
}

function activate() {
  const controller = new AbortController();
  const { signal } = controller;
  const menu = document.querySelector(".languages");
  document.addEventListener("click", event => {
    if (!menu.contains(event.target)) menu.open = false;
  }, { signal });
  menu.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  }, { signal });
  startExample(document.querySelector("[data-example]"), signal);
  return () => controller.abort();
}
activate();
})();
