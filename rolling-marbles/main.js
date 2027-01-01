const $ = (selector) => document.querySelector(selector);
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function motionAllowed() {
  return !reduced.matches;
}

const choices = [...document.querySelectorAll(".switch button")];
function changeLevel(selected) {
  choices.forEach((button, i) => {
    const active = i === selected;
    const article = document.getElementById(button.getAttribute("aria-controls"));
    const image = document.querySelectorAll(".phone img")[i];
    const reveal = active && article.hidden;
    button.setAttribute("aria-pressed", String(active));
    article.hidden = image.hidden = !active;
    if (reveal && motionAllowed()) {
      for (const el of [article, image]) {
        el.getAnimations().forEach((a) => a.cancel());
        el.animate(
          [
            { opacity: 0.2, transform: "translateY(10px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          { duration: 330, easing: "ease-out" },
        );
      }
    }
  });
}
choices.forEach((button, i) => button.addEventListener("click", () => changeLevel(i)));
changeLevel(1);
$(".switch").hidden = false;

// Fixtures from assets/levels.json. Each bridge exchanges two adjacent lanes if crossed.
const puzzles = [
  {
    id: 1,
    source: "初級 第1問",
    rows: [{ x: 0, cross: false, type: "tap" }],
    goal: "BA",
    flag: null,
    how: "緑の橋をタップして、道を交差させよう。",
    hint: "ハートは右、星は左の穴へ。",
  },
  {
    id: 2,
    source: "初級 第2問",
    rows: [{ x: 0, cross: true, type: "slide" }],
    goal: "ACB",
    flag: null,
    how: "矢印を押して、緑の橋をひとつ右へずらそう。",
    hint: "星と月の道を入れ替えよう。",
  },
  {
    id: 11,
    source: "中級 第1問",
    rows: [
      { x: 1, cross: true, type: "slide" },
      { x: 0, cross: true, type: "tap" },
    ],
    goal: "BAC",
    flag: { after: 1, lane: 1, ball: "A" },
    how: "ハートのボールを真ん中の旗に通そう。",
    hint: "ハートの旗を通って、全員ゴールへ。",
  },
];
const colors = ["red", "blue", "gold"],
  names = ["ハート", "星", "月"];
const symbols = [
  "M12 21C10 19 1 13 1 7.5C1 1 9 0 12 5C15 0 23 1 23 7.5C23 13 14 19 12 21Z",
  "M12 0L15.6 7.8L24 9L18 15L19.5 23L12 19L4.5 23L6 15L0 9L8.4 7.8Z",
  "M10 1A11 11 0 1 0 23 14A11 11 0 0 1 10 1",
];
const board = $(".board"),
  bridge = $("#bridge"),
  lower = $("#lower"),
  side = $("#side"),
  roll = $("#roll"),
  result = $("#result"),
  flag = $("#flag"),
  game = $(".game");
let level, rows, phase, balls, playing, paths, finishTimer;
const actions = [bridge, lower, side];
const mark = (i) => String.fromCharCode(65 + i);
const index = (ch) => ch.charCodeAt(0) - 65;
const lanes = () => (level ? [20, 50, 80] : [26, 74]);

function piece(kind, i, x, y) {
  return (
    '<span class="' +
    kind +
    " " +
    colors[i] +
    '" style="left:' +
    x +
    "%;top:" +
    y +
    '%"><svg viewBox="0 0 24 24"><path d="' +
    symbols[i] +
    '"/></svg></span>'
  );
}
function trace(puzzle, rows, i) {
  let lane = i,
    passed = true,
    order = [i];
  rows.forEach(({ x, cross }, row) => {
    if (cross && (lane === x || lane === x + 1)) lane = 2 * x + 1 - lane;
    order.push(lane);
    const f = puzzle.flag;
    if (f && row + 1 === f.after && mark(i) === f.ball) passed = lane === f.lane;
  });
  return { order, passed, home: puzzle.goal[lane] === mark(i) };
}
function discardEffects() {
  clearTimeout(finishTimer);
  cancelAnimationFrame(playing);
  game.querySelectorAll(".confetti").forEach((el) => el.remove());
}
const originalTitle = $("#try-title").innerHTML;
function showEnd(done) {
  const section = $("#try");
  section.classList.toggle("complete", done);
  $("#try-title").innerHTML = done ? "次は、<br>4つのボール。" : originalTitle;
  $(".after-game").hidden = !done;
  for (const el of [$(".steps"), $(".guide ol"), $("#tip")]) el.hidden = done;
}
$("#see-hard").addEventListener("click", () => changeLevel(2));
function startPuzzle(n) {
  if ($("#try").classList.contains("complete")) showEnd(false);
  discardEffects();
  level = n;
  const puzzle = puzzles[n],
    third = !!puzzle.flag;
  rows = puzzle.rows.map((r) => ({ ...r }));
  board.classList.toggle("third", third);
  board.classList.toggle("second", n === 1);
  board.classList.toggle("teach", n === 0);
  board.hidden = false;
  $(".finish").hidden = true;
  $(".controls").hidden = false;
  result.hidden = false;
  $("#stepNo").textContent = "体験版　" + (level + 1) + " / 3";
  $("#sourceLevel").textContent = puzzle.source;
  $("#instruction").textContent = puzzle.how;
  $("#objective").textContent = third
    ? "橋は2つ。どの道を入れ替えたら、全員ゴールできる？"
    : "「ころがす」を押そう。同じ印の穴に入ればクリア！";
  $("#tip").textContent = [
    "初級2問と中級1問をこのページで遊べます。アプリのインストールは不要です。",
    "矢印のある橋は、指で左右にスライドしても動きます。タップすると直進と交差が切り替わります。",
    "上の橋は左右に動かせます。下の橋はタップで切り替え。ハートが旗を通ると、チェックが付きます。",
  ][level];
  const centers = lanes();
  $(".goals").innerHTML = centers
    .map((x, i) => piece("hole", index(puzzle.goal[i]), x, third ? 88 : 81))
    .join("");
  $(".balls").innerHTML = centers.map((x, i) => piece("ball", i, x, third ? 12 : 19)).join("");
  balls = [...board.querySelectorAll(".ball")];
  side.hidden = rows[0].type !== "slide";
  lower.hidden = flag.hidden = !third;
  board.setAttribute(
    "aria-label",
    "ボールは左から" +
      centers.map((_, i) => names[i]).join("、") +
      "。穴は左から" +
      [...puzzle.goal].map((c) => names[index(c)]).join("、") +
      "。" +
      (third ? "上の橋の下、中央にハートの旗。" : ""),
  );
  result.textContent = puzzle.hint;
  draw();
}
function draw() {
  phase = "ready";
  flag.className = "";
  flag.querySelector("span").textContent = "♥";
  const first = rows[0];
  bridge.style.left = 5 + first.x * 30 + "%";
  bridge.setAttribute("aria-label", (rows.length > 1 ? "上" : "緑") + "の橋で道を交差させる");
  bridge.setAttribute("aria-pressed", String(first.cross));
  lower.setAttribute("aria-pressed", String(!!rows[1]?.cross));
  side.textContent = first.x ? "←" : "→";
  side.classList.toggle("left", !!first.x);
  side.setAttribute("aria-label", "橋を" + (first.x ? "左" : "右") + "にずらす");
  const xs = lanes(),
    third = rows.length > 1;
  const zones = third
    ? [
        [23, 41],
        [59, 77],
      ]
    : [[34, 66]];
  paths = xs.map((x, i) => {
    const route = trace(puzzles[level], rows, i);
    let d = "M" + x + " " + (third ? 12 : 19);
    zones.forEach(([from, to], j) => {
      const a = xs[route.order[j]],
        b = xs[route.order[j + 1]],
        z = (to - from) * 0.46;
      d += "V" + from + "C" + a + " " + (from + z) + " " + b + " " + (to - z) + " " + b + " " + to;
    });
    d += "V" + (third ? 88 : 81);
    const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
    line.setAttribute("d", d);
    return { line, ...route };
  });
  $("#paths").replaceChildren(...paths.map((p) => p.line));
  for (const b of balls) {
    b.getAnimations().forEach((a) => a.cancel());
    b.style.removeProperty("transform");
    b.style.removeProperty("filter");
    b.style.left = xs[balls.indexOf(b)] + "%";
    b.style.top = third ? "12%" : "19%";
  }
  roll.textContent = "ころがす";
  for (const b of [...actions, roll]) {
    b.disabled = false;
    b.removeAttribute("aria-disabled");
  }
}

function edit(which, move) {
  if (phase === "running" || phase === "win") return;
  const row = rows[which];
  if (move && row.type !== "slide") return;
  board.classList.remove("teach");
  if (move) row.x = Math.min(1, Math.max(0, row.x + move));
  else row.cross = !row.cross;
  draw();
  result.textContent =
    (rows.length === 2 ? (which ? "下の橋" : "上の橋") : "橋") +
    "は" +
    (row.cross ? "交差" : "まっすぐ") +
    "。ころがしてみよう！";
  if (motionAllowed() && !move) {
    [bridge, lower][which].animate(
      [{ transform: "scale(1)" }, { transform: "scale(.955)" }, { transform: "scale(1)" }],
      { duration: 200 },
    );
  }
}
let dragX = null,
  dragHandled = false;
bridge.addEventListener("click", (e) => {
  if (!dragHandled || !e.detail) edit(0, 0);
  dragHandled = false;
});
side.addEventListener("click", () => edit(0, rows[0].x ? -1 : 1));
lower.addEventListener("click", () => edit(1, 0));
bridge.addEventListener("pointerdown", (e) => {
  dragHandled = false;
  if (!level || !e.isPrimary || e.button !== 0) return;
  dragX = e.clientX;
  bridge.setPointerCapture(e.pointerId);
});
bridge.addEventListener("pointercancel", () => {
  dragX = null;
});
bridge.addEventListener("pointerup", (e) => {
  if (dragX !== null && Math.abs(e.clientX - dragX) > 22) {
    dragHandled = true;
    edit(0, Math.sign(e.clientX - dragX));
  }
  dragX = null;
});
$("#reset").addEventListener("click", () => startPuzzle(level));
$("#again").addEventListener("click", () => {
  startPuzzle(0);
  bridge.focus({ preventScroll: true });
  if (board.getBoundingClientRect().bottom > innerHeight) board.scrollIntoView({ block: "center" });
});
function celebrate() {
  if (!motionAllowed()) return;
  for (let i = 0; i < 36; i++) {
    const bit = document.createElement("i");
    bit.className = "confetti";
    bit.setAttribute("aria-hidden", "true");
    bit.style.background = ["#00ae85", "#ff5482", "#ffc21b", "#5887ff", "#9c66f5"][i % 5];
    game.append(bit);
    const w = board.offsetWidth,
      dx = w * (Math.random() - 0.5) * 1.14,
      h = w * (0.37 + Math.random() * 0.61);
    const keyframes = Array.from({ length: 20 }, (_, j) => {
      const t = j / 19;
      return {
        opacity: Math.min(1, 5 - 5 * t),
        transform:
          "translate(" +
          dx * t +
          "px," +
          (-4 * h * t * (1 - t) + w * 0.26 * t) +
          "px) rotate(" +
          t * (380 + i * 35) +
          "deg)",
      };
    });
    bit.animate(keyframes, {
      duration: 850 + Math.random() * 550,
      delay: Math.random() * 120,
      fill: "both",
    }).onfinish = () => bit.remove();
  }
}
function complete() {
  if (phase !== "win" || level !== 2) return;
  const focused = document.activeElement === roll;
  showEnd(true);
  board.hidden = true;
  $(".controls").hidden = true;
  result.hidden = true;
  $(".finish").hidden = false;
  if (focused) $(".finish h3").focus({ preventScroll: true });
  const rect = $(".finish").getBoundingClientRect();
  if (rect.top < 0 || rect.bottom > innerHeight)
    $(".finish").scrollIntoView({ block: "center", behavior: motionAllowed() ? "smooth" : "instant" });
}
function finish(win) {
  phase = win ? "win" : "miss";
  const missedFlag = paths.some((path) => !path.passed);
  if (win) {
    result.textContent = [
      "ぴったり！ 次はボールが3つ。",
      "お見事！ 次はハートの旗が登場。",
      "旗も通って、3問クリア！",
    ][level];
    roll.textContent = ["第2問へ", "第3問へ", "結果を見る"][level];
    actions.forEach((el) => (el.disabled = true));
    celebrate();
    if (level === 2) finishTimer = setTimeout(complete, motionAllowed() ? 1050 : 160);
  } else {
    result.textContent = missedFlag
      ? paths.every((p) => p.home)
        ? "穴は正解！ ハートが旗を通るように、上の橋を左で交差させよう。"
        : "ハートが旗を通っていません。上の橋を左で交差させよう。"
      : [
          "緑の橋をタップして、道を交差させよう。",
          "橋を右にずらして、星と月の道を交差させよう。",
          "旗は通過！ 下の橋をまっすぐにしよう。",
        ][level];
    roll.textContent = "道を直す";
    if (motionAllowed())
      balls.forEach((ball, i) => {
        if (!paths[i].home || !paths[i].passed)
          ball.animate(
            [{ translate: "0" }, { translate: "-5px" }, { translate: "5px" }, { translate: "0" }],
            { duration: 290 },
          );
      });
  }
  for (const el of [...actions, roll]) el.removeAttribute("aria-disabled");
}
roll.addEventListener("click", () => {
  if (phase === "running") return;
  if (phase === "win") return level === 2 ? complete() : startPuzzle(level + 1);
  if (phase === "miss") {
    draw();
    return;
  }
  phase = "running";
  board.classList.remove("teach");
  for (const b of [...actions, roll]) b.setAttribute("aria-disabled", "true");
  const win = paths.every((p) => p.passed && p.home),
    t0 = performance.now();
  const lengths = paths.map((p) => p.line.getTotalLength());
  const duration = level === 2 ? 1320 : 1000;
  let flagged = false;
  function frame(now) {
    let finished = true;
    const animate = motionAllowed();
    balls.forEach((ball, i) => {
      // Offset starts at crossings to keep both marbles visible.
      const elapsed = animate ? now - t0 - i * (level === 2 ? 445 : 410) : duration + 300;
      const t = Math.max(0, Math.min(1, elapsed / duration));
      const point = paths[i].line.getPointAtLength(lengths[i] * t * (0.48 + 0.52 * t));
      ball.style.left = point.x + "%";
      ball.style.top = point.y + "%";
      const sink = win ? Math.max(0, Math.min(1, (elapsed - duration) / 245)) : 0;
      ball.style.transform = "translate(-50%,-50%) scale(" + (1 - 0.61 * sink * sink) + ")";
      if (sink) ball.style.filter = "brightness(" + (1 - sink * 0.23) + ")";
      if (i === 0 && level === 2 && point.y >= 50 && !flagged) {
        flagged = true;
        flag.className = paths[i].passed ? "passed" : "missed";
        flag.querySelector("span").textContent = paths[i].passed ? "✓" : "♥";
      }
      if (elapsed < duration + (win ? 245 : 0)) finished = false;
    });
    if (finished) finish(win);
    else playing = requestAnimationFrame(frame);
  }
  playing = requestAnimationFrame(frame);
});
$(".game").hidden = false;
startPuzzle(0);
