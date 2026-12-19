const menu = document.querySelector(".menu");
const nav = document.getElementById("mobile-nav");
const language = document.querySelector(".language-menu");
nav.innerHTML = document.querySelector(".header nav").innerHTML;
menu.hidden = false;

function toggleMenu(open) {
  nav.hidden = !open;
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? menu.dataset.close : menu.dataset.open);
}
menu.addEventListener("click", () => toggleMenu(nav.hidden));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) toggleMenu(false);
  if (!language.contains(event.target)) language.open = false;
});
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  if (language.open) {
    language.open = false;
    language.querySelector("summary").focus();
  } else if (!nav.hidden) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener("focusin", event => {
  if (!language.contains(event.target)) language.open = false;
  if (!nav.contains(event.target) && !menu.contains(event.target)) toggleMenu(false);
});
matchMedia("(min-width: 901px)").addEventListener("change", () => toggleMenu(false));

function showExample() {
  const selected = document.querySelector(".amounts input:checked");
  document.getElementById("amount").textContent = selected.value;
  document.querySelectorAll(".case").forEach(panel => {
    panel.hidden = panel.id !== selected.getAttribute("aria-controls");
  });
}
document.querySelector(".amounts").addEventListener("change", showExample);
window.addEventListener("pageshow", showExample);

const features = document.querySelectorAll("[data-screen]");
const front = document.querySelector(".front");

function revealFeature(item) {
  if (!item.open) return;
  const card = item.getBoundingClientRect();
  const phone = front.getBoundingClientRect();
  const top = phone.width ? Math.min(card.top, phone.top) : card.top;
  const bottom = Math.max(card.bottom, phone.bottom);
  const margin = 12;
  const available = window.innerHeight - 2 * margin;
  if (top < margin || bottom - top > available) {
    window.scrollBy({ top: top - margin, behavior: "instant" });
  } else if (bottom > window.innerHeight - margin) {
    window.scrollBy({ top: bottom - window.innerHeight + margin, behavior: "instant" });
  }
}

for (const item of features) {
  // Only adjust the viewport for an explicit selection, never the initial open item.
  item.querySelector("summary").addEventListener("click", () => {
    if (!item.open) requestAnimationFrame(() => revealFeature(item));
  });
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    for (const sibling of features) if (item !== sibling) sibling.open = false;
    front.href = item.querySelector(".feature-image").href;
    document.querySelectorAll("[data-preview]").forEach(img => {
      img.hidden = img.dataset.preview !== item.dataset.screen;
    });
  });
}

const preview = document.getElementById("preview");
for (const link of document.querySelectorAll(".zoom")) {
  link.addEventListener("click", event => {
    if (!preview.showModal || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const image = preview.querySelector("img");
    image.src = link.href;
    const source = link.closest(".feature-body") || link;
    image.alt = source.querySelector("img:not([hidden])").alt;
    preview.showModal();
  });
}
preview.addEventListener("click", event => {
  if (event.target === preview) preview.close();
});

