// Geometry in the 1254-unit coordinate system of the toy. Render only the
// moving parts so the same hero still works with JavaScript disabled.
(() => {
  const visual = document.querySelector(".visual"),
    canvas = visual.querySelector("canvas");
  const ctx = canvas.getContext("2d"),
    pause = visual.querySelector(".motion");
  if (!ctx) return;
  const S = 1254,
    clamp = (x) => Math.max(0, Math.min(x, 1)),
    ease = (x) => x * x * (3 - 2 * x);
  const path = [
    "M473 312 L437 477 C416 596 758 648 744 776 L711 942",
    "M846 383 L805 539 C786 676 387 583 356 737 L335 869",
  ].map((d) => {
    const curve = document.createElementNS("http://www.w3.org/2000/svg", "path");
    curve.setAttribute("d", d);
    return curve;
  });
  const distances = path.map((p) => p.getTotalLength());
  const slots = [
    [473, 312],
    [846, 383],
  ];
  const holes = [
    [711, 942],
    [335, 869],
  ];
  const straight = new Path2D("M442 449L355 750 M807 522L740 817");
  const changeover = new Path2D(
    "M255 500 Q271 418 345 439L907 548Q1004 568 972 664L947 763Q932 852 845 828L262 729Q177 713 204 624Z",
  );
  function disk(x, y, r, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  function stops(g, colors) {
    colors.forEach(([t, c]) => g.addColorStop(t, c));
    return g;
  }
  function switchRails(alpha) {
    if (!alpha) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const mint = stops(ctx.createLinearGradient(619, 475, 565, 790), [
      [0, "#daffdc"],
      [0.018, "#9cffbc"],
      [0.08, "#82f7ad"],
      [0.78, "#72f199"],
      [0.91, "#58da85"],
      [0.98, "#23984b"],
      [1, "#137639"],
    ]);
    ctx.fillStyle = mint;
    ctx.strokeStyle = "#70e892";
    ctx.lineWidth = 9;
    ctx.stroke(changeover);
    ctx.fill(changeover);
    ctx.lineCap = "butt";
    for (const [w, c] of [
      [67, "#e0ffca"],
      [62, "#002e22"],
      [54, "#005543"],
      [40, "#006451"],
    ]) {
      ctx.strokeStyle = c;
      ctx.lineWidth = w;
      ctx.stroke(straight);
    }
    ctx.restore();
  }
  function pocket(i) {
    const [x, y] = slots[i];
    const inner = stops(ctx.createRadialGradient(x + 24, y + 42, 20, x + 4, y + 10, 169), [
      [0, "#ffe9bf"],
      [0.35, "#ffdf9f"],
      [0.7, "#e6ac61"],
      [0.93, "#a16429"],
      [1, "#784b1d"],
    ]);
    disk(x, y, 148, inner);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(i ? 805 : 437, i ? 539 : 477);
    ctx.strokeStyle = "#003d2d";
    ctx.lineWidth = 61;
    ctx.stroke();
    ctx.strokeStyle = "#00543c";
    ctx.lineWidth = 49;
    ctx.stroke();
  }
  const glyphs = [[], []];
  // A motif consists of points on the visible hemisphere. Roll it under
  // a fixed light source with a second copy on the opposite hemisphere.
  for (let j = 0; j < 96; j++) {
    const t = (j * Math.PI) / 48;
    const x = 0.55 * Math.sin(t) ** 3,
      y =
        -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.032 -
        0.055;
    glyphs[0].push([x, y, Math.sqrt(1 - x * x - y * y)]);
  }
  for (let j = 0; j < 10; j++) {
    const t = (j * Math.PI) / 5 - Math.PI / 2,
      r = j % 2 ? 0.33 : 0.62;
    const n = [Math.cos(t) * r, Math.sin(t) * r];
    const t2 = t + Math.PI / 5,
      r2 = j % 2 ? 0.62 : 0.33;
    for (let k = 0; k < 12; k++) {
      const x = n[0] + ((Math.cos(t2) * r2 - n[0]) * k) / 12,
        y = n[1] + ((Math.sin(t2) * r2 - n[1]) * k) / 12;
      glyphs[1].push([x, y, Math.sqrt(1 - x * x - y * y)]);
    }
  }
  function sphere(x, y, id, r, angle, twist) {
    if (r < 1) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(r, r);
    disk(0.02, 0.05, 1.03, "#6126004a");
    const colors = id
      ? ["#539dff", "#075dfe", "#0033d9", "#001879", "#103ed2"]
      : ["#ff827f", "#ff0310", "#d20004", "#8b0000", "#f22115"];
    disk(
      0,
      0,
      1,
      stops(ctx.createRadialGradient(-0.32, -0.52, 0.02, -0.04, -0.04, 1.08), [
        [0, colors[0]],
        [0.27, colors[1]],
        [0.71, colors[2]],
        [0.89, colors[3]],
        [0.95, colors[4]],
        [1, colors[3]],
      ]),
    );
    ctx.save();
    ctx.rotate(twist);
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.clip();
    for (const a of [angle, angle + Math.PI]) {
      const cos = Math.cos(a),
        sin = Math.sin(a);
      if (cos < -0.66) continue;
      ctx.beginPath();
      for (let [u, v, z] of glyphs[id]) {
        let yy = v * cos + z * sin;
        if (z * cos - v * sin < 0) yy = Math.sign(sin) * Math.sqrt(1 - u * u);
        ctx.lineTo(u, yy);
      }
      ctx.closePath();
      ctx.fillStyle = stops(ctx.createLinearGradient(0, -1, 0, 1), [
        [0, "#ffffff"],
        [0.7, "#fff9f1"],
        [1, "#dbcabf"],
      ]);
      ctx.fill();
    }
    ctx.restore();
    ctx.save();
    ctx.translate(-0.29, -0.69);
    ctx.rotate(-0.42);
    ctx.scale(1, 0.33);
    disk(
      0,
      0,
      0.48,
      stops(ctx.createRadialGradient(0, 0, 0.04, 0, 0, 0.48), [
        [0, "white"],
        [0.35, "#fffffff9"],
        [0.56, "#ffffff5a"],
        [1, "#ffffff00"],
      ]),
    );
    ctx.restore();
    ctx.beginPath();
    ctx.arc(0, 0, 0.91, 3.5, 5.4);
    ctx.strokeStyle = "#ffffff30";
    ctx.lineWidth = 0.046;
    ctx.stroke();
    ctx.restore();
  }
  function sparkle(x, y, t) {
    if (t <= 0 || t >= 1) return;
    ctx.save();
    ctx.translate(x, y);
    for (let k = 0; k < 7; k++) {
      ctx.rotate((Math.PI * 2) / 7);
      const radius = (k % 2 ? 23 : 36) * Math.sin(t * Math.PI);
      ctx.save();
      ctx.translate(0, -90 - 112 * (1 - (1 - t) ** 2));
      ctx.rotate(t * 2);
      ctx.fillStyle = k % 2 ? "#fffdf1" : "#ffbd00";
      ctx.strokeStyle = "#ff9f00";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5,
          rad = radius * (i % 2 ? 0.49 : 1);
        ctx.lineTo(rad * Math.cos(a), rad * Math.sin(a));
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  function render(ms) {
    ctx.clearRect(0, 0, S, S);
    const alpha = ease(clamp((ms - 1380) / 210)) * ease(clamp((2820 - ms) / 240));
    switchRails(alpha);
    for (const i of [0, 1]) {
      const t = ms - 3180 - i * 1050;
      if (t <= 0 || ms >= 7370) continue;
      const u = clamp((t - 70) / 1640),
        f = u * (0.53 + 0.47 * u);
      const pos = path[i].getPointAtLength(distances[i] * f);
      const sink = clamp((t - 1710) / 350);
      const back = ease(clamp((ms - 6790 - i * 150) / 420));
      const scale = sink === 1 ? back : (1 - 0.22 * u) * (1 - sink * sink);
      ctx.save();
      ctx.globalAlpha = clamp(t / 65) * clamp((7370 - ms) / 110);
      pocket(i);
      if (back > 0) sphere(...slots[i], i, 147 * scale, 0, 0.18);
      else
        sphere(
          pos.x,
          pos.y,
          i,
          147 * scale,
          (f * distances[i]) / 135,
          0.18 + (i ? -1 : 1) * 0.55 * Math.sin(f * Math.PI),
        );
      ctx.restore();
      sparkle(...holes[i], (t - 1880) / 670);
    }
  }
  let inView = false,
    paused = false,
    time = 0,
    frame = 0,
    last = 0,
    mode = "idle";
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  function loop(now) {
    if (last) time = (time + Math.min(65, now - last)) % 8900;
    last = now;
    const active = (time > 1380 && time < 2830) || (time > 3180 && time < 7380);
    if (active || mode === "active") render(time);
    mode = active ? "active" : "idle";
    frame = requestAnimationFrame(loop);
  }
  function run() {
    cancelAnimationFrame(frame);
    last = 0;
    visual.classList.toggle("live", !media.matches);
    pause.hidden = media.matches;
    if (media.matches) {
      ctx.clearRect(0, 0, S, S);
      time = 0;
      return;
    }
    if (!paused && inView && !document.hidden) frame = requestAnimationFrame(loop);
  }
  function resize() {
    const side = Math.min(1254, Math.ceil(visual.offsetWidth * (devicePixelRatio || 1)));
    if (!side) return;
    canvas.width = canvas.height = side;
    ctx.setTransform(side / S, 0, 0, side / S, 0, 0);
    render(time);
  }
  pause.addEventListener("click", () => {
    paused = !paused;
    document.body.classList.toggle("paused", paused);
    pause.classList.toggle("play", paused);
    pause.title = document.documentElement.lang==="ja" ? (paused ? "アニメーションを再生" : "アニメーションを一時停止") : (paused ? copy.resume : copy.pause);
    pause.setAttribute("aria-label", pause.title);
    pause.querySelector("path").setAttribute("d", paused ? "M6 3L20 12L6 21Z" : "M8 5V19M16 5V19");
    run();
  });
  media.addEventListener("change", run);
  document.addEventListener("visibilitychange", run);
  new ResizeObserver(resize).observe(visual);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    run();
  }).observe(visual);
  if (!media.matches) {
    const phone = document.querySelector(".phone");
    new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (!paused && !media.matches)
        phone.animate([{ transform: "translateY(18px) rotate(2deg)" }, { transform: "none" }], {
          duration: 640,
          easing: "ease-out",
        });
    }).observe(phone);
  }
  const track = document.querySelector(".scroll-rail"),
    bead = track.querySelector("i");
  let trackVisible = false,
    pending = false;
  function updateRail() {
    pending = false;
    if (!trackVisible || paused || media.matches) return;
    const box = track.getBoundingClientRect(),
      distance = clamp((innerHeight - box.top) / (innerHeight * 0.65)) * (box.width - 26);
    bead.style.transform = "translateX(" + distance + "px) rotate(" + distance / 13 + "rad)";
  }
  function scroll() {
    if (trackVisible && !pending) {
      pending = true;
      requestAnimationFrame(updateRail);
    }
  }
  new IntersectionObserver(([entry]) => {
    trackVisible = entry.isIntersecting;
    scroll();
  }).observe(track);
  window.addEventListener("scroll", scroll, { passive: true });
  window.addEventListener("resize", scroll);
  pause.addEventListener("click", scroll);
  resize();
  run();
})();
