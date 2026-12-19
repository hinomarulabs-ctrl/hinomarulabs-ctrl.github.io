(() => {
  const header = document.querySelector("header");
  const menu = header.querySelector(".menu");
  const nav = header.querySelector("nav");
  menu.hidden = false;
  function toggleMenu(open) {
    menu.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("open", open);
  }
  menu.addEventListener("click", () => toggleMenu(!nav.classList.contains("open")));
  document.addEventListener("click", event => {
    if (!menu.contains(event.target)) toggleMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      toggleMenu(false);
      menu.focus();
    }
  });
  header.addEventListener("focusout", event => {
    if (!header.contains(event.relatedTarget)) toggleMenu(false);
  });

  const hero = document.querySelector(".hero");
  const controls = hero.querySelector(".controls");
  const slides = [...hero.querySelectorAll("[data-slide]")];
  const screen = hero.querySelector(".phone img");
  const photo = hero.querySelector(".scene img");
  const small = hero.querySelector(".scene source");
  const backgrounds = ["reef", "school", "medaka"];
  const backgroundsDir = new URL(".", photo.src);
  const screensDir = new URL(".", screen.src);
  const descriptions = {
    home: screen.alt,
    graph: document.querySelector('[data-slide="graph"]').dataset.alt,
    history: document.querySelector('[data-slide="history"]').dataset.alt,
    plan: document.querySelector(".features img").alt,
    switch: document.querySelector('[data-screen="switch"]').dataset.alt
  };
  function showPhone(img, name) {
    img.src = new URL(name + ".webp", screensDir);
    img.alt = descriptions[name];
  }
  let index = 0;
  function move(direction) {
    index = (index + slides.length + direction) % slides.length;
    slides.forEach((slide, i) => { slide.hidden = i !== index; });
    const name = slides[index].dataset.slide;
    hero.dataset.view = name;
    showPhone(screen, name);
    photo.src = new URL(backgrounds[index] + ".webp", backgroundsDir);
    small.srcset = index === 0 ? new URL("reef-small.webp", backgroundsDir) : photo.src;
    controls.querySelector(".meter i").style.transform = "translateX(" + (100 * index) + "%)";
    controls.querySelector("span").textContent = "0" + (index + 1) + " / 0" + slides.length;
  }
  controls.hidden = false;
  controls.querySelectorAll("button").forEach((button, i) => {
    button.addEventListener("click", () => move(i ? 1 : -1));
  });
  controls.addEventListener("keydown", event => {
    if (event.key === "ArrowRight") move(1);
    if (event.key === "ArrowLeft") move(-1);
  });
  let touch;
  hero.addEventListener("touchstart", event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  hero.addEventListener("touchend", event => {
    if (!touch) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - touch.clientX;
    if (Math.abs(dx) > 55 && Math.abs(dx) > 1.6 * Math.abs(end.clientY - touch.clientY)) {
      move(dx < 0 ? 1 : -1);
    }
    touch = null;
  }, { passive: true });

  const picker = document.querySelector(".feature-picker");
  const tabs = [...picker.querySelectorAll('[role="tab"]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));
  const preview = document.querySelector(".features img");
  function selectFeature(active) {
    if (active.getAttribute("aria-selected") === "true") return;
    tabs.forEach((tab, i) => {
      const selected = tab === active;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].setAttribute("aria-hidden", String(!selected));
    });
    const name = active.dataset.screen;
    showPhone(preview, name);
    preview.closest("figure").classList.toggle("bottom", name === "switch");
  }
  tabs.forEach((tab, i) => {
    panels[i].setAttribute("role", "tabpanel");
    panels[i].setAttribute("aria-labelledby", tab.id);
    panels[i].tabIndex = 0;
    tab.addEventListener("click", () => selectFeature(tab));
    tab.addEventListener("keydown", event => {
      let next;
      switch (event.key) {
        case "ArrowRight": next = (i + 1) % tabs.length; break;
        case "ArrowLeft": next = (i + tabs.length - 1) % tabs.length; break;
        case "Home": next = 0; break;
        case "End": next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      selectFeature(tabs[next]);
      tabs[next].focus();
    });
  });
  selectFeature(tabs[0]);
  picker.hidden = false;
  preview.addEventListener("load", () => {
    if (matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      preview.animate([{ opacity: .45 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
    }
  });

  const dialog = document.querySelector("dialog");
  const zoom = document.querySelector(".zoom");
  if (dialog.showModal) {
    zoom.hidden = false;
    zoom.addEventListener("click", () => {
      const image = preview.cloneNode();
      image.loading = "eager";
      dialog.prepend(image);
      dialog.showModal();
    });
    dialog.addEventListener("close", () => dialog.querySelector("img")?.remove());
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
  }
})();
