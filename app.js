// ปัดๆ — logic ของแอป
// M5: กติกาครบ + การปัดด้วยนิ้ว/เมาส์, ปุ่ม, คีย์บอร์ด

const KEEP_TARGET = 5; // จำนวนเมนูที่ต้องเก็บก่อนเข้ารอบชิง
const CUSTOM_MIN_ITEMS = 5; // จำนวนการ์ดขั้นต่ำสำหรับหมวดที่ผู้ใช้สร้างเอง

const screens = {
  start: document.getElementById("screen-start"),
  category: document.getElementById("screen-category"),
  round: document.getElementById("screen-round"),
  interlude: document.getElementById("screen-interlude"),
  result: document.getElementById("screen-result"),
  empty: document.getElementById("screen-empty"),
  editor: document.getElementById("screen-editor"),
};

const INTERLUDE_MS = 1500; // หน้าคั่นก่อนรอบชิง

const els = {
  categoryGrid: document.getElementById("category-grid"),
  currentCard: document.getElementById("current-card"),
  resultImage: document.getElementById("result-image"),
  resultName: document.getElementById("result-name"),
  roundScreen: document.getElementById("screen-round"),
  roundTitle: document.getElementById("round-title"),
  keptDots: document.getElementById("kept-dots"),
  remaining: document.getElementById("remaining"),
  cardBehind: document.getElementById("card-behind"),
  btnKeep: document.getElementById("btn-keep"),
  btnReject: document.getElementById("btn-reject"),
  btnUndo: document.getElementById("btn-undo"),
};

// สถานะเกมปัจจุบัน — สร้างใหม่ทุกครั้งที่เริ่มเกม
let game = null;
// หมวดที่ผู้ใช้สร้างเอง (โหลดจาก IndexedDB)
let customCategories = [];

function getAllCategories() {
  return CATEGORIES.concat(customCategories);
}

function showScreen(name) {
  Object.values(screens).forEach((el) => el.classList.remove("is-active"));
  screens[name].classList.add("is-active");
  if (name === "start") resetStart();
}

// ===== รูปเมนู พร้อมภาพสำรองถ้ารูปโหลดไม่ขึ้น =====
// คืนค่า element ที่เป็น <img> หรือพื้นสีพร้อมชื่อเมนู
function createItemImage(item) {
  const fallback = document.createElement("div");
  fallback.className = "card-fallback";
  fallback.textContent = item.name;

  if (!item.image) return fallback;

  const img = document.createElement("img");
  img.src = item.image;
  img.alt = item.name;
  img.draggable = false;
  img.className = "item-img";
  img.addEventListener("load", () => img.classList.add("is-loaded"), { once: true });
  img.addEventListener("error", () => img.replaceWith(fallback), { once: true });
  return img;
}

// ===== การ์ดเมนู =====
function renderCard(cardEl, item) {
  cardEl.innerHTML = "";

  const imageBox = document.createElement("div");
  imageBox.className = "card-image";
  imageBox.appendChild(createItemImage(item));

  const body = document.createElement("div");
  body.className = "card-body";
  const name = document.createElement("h3");
  name.className = "card-name";
  name.textContent = item.name;
  body.appendChild(name);

  // ป้ายที่ขึ้นตอนลาก: ลากขวา = เก็บ, ลากซ้าย = ไม่เอา
  const keepStamp = document.createElement("span");
  keepStamp.className = "card-stamp stamp-keep";
  keepStamp.textContent = "เก็บ ✓";
  const rejectStamp = document.createElement("span");
  rejectStamp.className = "card-stamp stamp-reject";
  rejectStamp.textContent = "ไม่เอา ✕";

  const winStamp = document.createElement("span");
  winStamp.className = "card-stamp stamp-win";
  winStamp.textContent = "ชนะเลย ♥";

  cardEl.append(imageBox, body, keepStamp, rejectStamp, winStamp);
}

// ===== หน้าผลลัพธ์ =====
function renderResult(item, category) {
  els.resultImage.innerHTML = "";
  els.resultImage.appendChild(createItemImage(item));
  els.resultName.textContent = item.name;
  // ข้อความหัวข้อและคำค้นตั้งได้ต่อหมวดใน data/categories.js
  document.getElementById("result-heading").textContent = (category && category.resultHeading) || "วันนี้ได้...";
  // ปุ่มเปิด Google Maps ค้นหาร้านใกล้ๆ (ไม่ต้องใช้ API key) — บนมือถือจะเปิดแอป Google Maps
  const btnMaps = document.getElementById("btn-maps");
  const showMaps = !category || category.showMaps !== false;
  btnMaps.hidden = !showMaps;
  if (showMaps) {
    btnMaps.textContent = (category && category.mapsLabel) || "📍 หาร้านใกล้ฉัน";
    btnMaps.href =
      "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(item.name + ((category && category.searchSuffix) || " ใกล้ฉัน"));
  }
  launchConfetti();
}

// ===== ไอคอน SVG ลายเส้นหนาให้เข้ากับสไตล์ป้ายร้าน =====
const CATEGORY_ICONS = {
  food: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <path d="M16 14c0-2.5 2-2.5 2-5M22 13c0-2.5 2-2.5 2-5" stroke="#141414" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M27 21L41 9M31 22L42 15" stroke="#141414" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M8 22h32a16 16 0 0 1-32 0Z" fill="#D62828" stroke="#141414" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M11 27.5h26" stroke="#FFE680" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M17 38.5h14" stroke="#141414" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M13 22c2-3 5-3 7 0s5 3 7 0 5-3 7 0" stroke="#141414" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`,
  dessert: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <path d="M26 7l-3 12" stroke="#D62828" stroke-width="4" stroke-linecap="round"/>
    <path d="M26 7l-3 12" stroke="#141414" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M14 19a10 10 0 0 1 20 0" fill="#FFFFFF" stroke="#141414" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M13 19h22l-3 22H16l-3-22Z" fill="#F4B886" stroke="#141414" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M11 19h26" stroke="#141414" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M14.5 26h19" stroke="#FFE680" stroke-width="4" stroke-linecap="round"/>
    <circle cx="20" cy="36" r="2.2" fill="#141414"/>
    <circle cx="25.5" cy="37" r="2.2" fill="#141414"/>
    <circle cx="29" cy="33.5" r="2.2" fill="#141414"/>
    <circle cx="22.5" cy="32.5" r="2.1" fill="#141414"/>
  </svg>`,
  activity: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <circle cx="22" cy="26" r="15" fill="#D62828" stroke="#141414" stroke-width="2.6"/>
    <circle cx="22" cy="26" r="9.5" fill="#FFFFFF" stroke="#141414" stroke-width="2.4"/>
    <circle cx="22" cy="26" r="4.2" fill="#FFE680" stroke="#141414" stroke-width="2.2"/>
    <path d="M22 26L38 10" stroke="#141414" stroke-width="2.8" stroke-linecap="round"/>
    <path d="M33 9l6 1-1 6-5-2-2-5h2Z" fill="#FFE680" stroke="#141414" stroke-width="2.2" stroke-linejoin="round"/>
  </svg>`,
};

// ===== หน้าเลือกหมวด: สร้างปุ่มจาก CATEGORIES + หมวดที่ผู้ใช้สร้างเอง =====
function renderCategories() {
  els.categoryGrid.innerHTML = "";

  CATEGORIES.forEach((cat) => {
    const btn = document.createElement("button");
    btn.className = "category-card";
    btn.dataset.category = cat.id;

    const coverSrc = cat.coverImage || (cat.items.find((it) => it.image) || {}).image;
    if (coverSrc) {
      const bg = document.createElement("img");
      bg.src = coverSrc;
      bg.alt = "";
      bg.setAttribute("aria-hidden", "true");
      bg.draggable = false;
      bg.className = "category-bg";
      bg.addEventListener("error", () => bg.remove(), { once: true });
      btn.appendChild(bg);
    }

    const badge = document.createElement("span");
    badge.className = "category-badge";
    const unit = cat.id === "activity" ? "กิจกรรม" : "เมนู";
    badge.textContent = `${cat.items.length} ${unit}`;

    const emoji = document.createElement("span");
    emoji.className = "category-emoji";
    if (CATEGORY_ICONS[cat.id]) emoji.innerHTML = CATEGORY_ICONS[cat.id];
    else emoji.textContent = cat.emoji;

    const name = document.createElement("span");
    name.className = "category-name";
    name.textContent = cat.name;

    btn.append(badge, emoji, name);
    els.categoryGrid.appendChild(btn);
  });

  customCategories.forEach((cat) => {
    const wrap = document.createElement("div");
    wrap.className = "category-card-wrap";

    const btn = document.createElement("button");
    btn.className = "category-card is-custom";
    btn.dataset.category = cat.id;

    const coverSrc = (cat.items.find((it) => it.image) || {}).image;
    if (coverSrc) {
      const bg = document.createElement("img");
      bg.src = coverSrc;
      bg.alt = "";
      bg.setAttribute("aria-hidden", "true");
      bg.draggable = false;
      bg.className = "category-bg";
      bg.addEventListener("error", () => bg.remove(), { once: true });
      btn.appendChild(bg);
    }

    const badge = document.createElement("span");
    badge.className = "category-badge is-left";
    badge.textContent = `${cat.items.length} การ์ด`;

    const emoji = document.createElement("span");
    emoji.className = "category-emoji";
    emoji.textContent = cat.emoji || "⭐";

    const name = document.createElement("span");
    name.className = "category-name";
    name.textContent = cat.name;

    btn.append(badge, emoji, name);

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "category-edit-btn";
    editBtn.dataset.editCategory = cat.id;
    editBtn.setAttribute("aria-label", `แก้ไขหมวด ${cat.name}`);
    editBtn.title = "แก้ไขหมวด";
    editBtn.textContent = "✎";

    wrap.append(btn, editBtn);
    els.categoryGrid.appendChild(wrap);
  });
}

// ===== ตัวช่วย =====
// สับลำดับแบบสุ่ม (Fisher–Yates) คืนค่า array ใหม่ ไม่แก้ของเดิม
function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// ===== เริ่มเกม =====
function startCategory(categoryId) {
  const category = getAllCategories().find((c) => c.id === categoryId);
  if (!category || category.items.length === 0) return;

  game = {
    category,
    phase: "select",              // "select" = รอบคัดเลือก, "final" = รอบชิง
    deck: shuffle(category.items), // แต่ละเมนูอยู่ในสำรับครั้งเดียว จึงไม่ซ้ำ
    index: 0,                      // ใบที่กำลังแสดงอยู่
    kept: [],                      // เมนูที่เก็บไว้
    finalists: [],                 // เมนูในรอบชิง
    history: [],                   // ประวัติการปัดในรอบปัจจุบัน สำหรับปุ่มย้อนกลับ
  };
  renderRound();
  showScreen("round");
  showHintOnce();
}

// ===== แสดงหน้ารอบคัดเลือก / รอบชิง =====
function renderRound() {
  const isFinal = game.phase === "final";
  const list = isFinal ? game.finalists : game.deck;
  const current = list[game.index];
  const hasNext = game.index + 1 < list.length;

  els.roundScreen.classList.toggle("is-final", isFinal);
  els.roundTitle.textContent = isFinal ? "รอบชิง!" : "เลือกเมนูที่สนใจ";
  els.btnKeep.textContent = isFinal ? "เลือกเมนูนี้ →" : "เก็บ →";

  // ตัวนับ: จุด 5 จุดในรอบคัดเลือก, ซ่อนในรอบชิง
  els.keptDots.hidden = isFinal;
  if (!isFinal) {
    els.keptDots.innerHTML = "";
    for (let i = 0; i < KEEP_TARGET; i++) {
      const dot = document.createElement("span");
      dot.className = "dot" + (i < game.kept.length ? " is-on" : "");
      els.keptDots.appendChild(dot);
    }
    els.keptDots.setAttribute("aria-label", `เก็บแล้ว ${game.kept.length}/${KEEP_TARGET}`);
  }

  els.remaining.textContent = isFinal
    ? `เหลือ ${game.finalists.length - game.index} เมนู`
    : `เหลือ ${game.deck.length - game.index} ใบ`;

  els.btnUndo.disabled = game.history.length === 0;

  renderCard(els.currentCard, current);

  // การ์ดข้างหลังแสดงเมนูถัดไปเลย (รูปจึงโหลดไว้ล่วงหน้าด้วย)
  els.cardBehind.hidden = !hasNext;
  if (hasNext) renderCard(els.cardBehind, list[game.index + 1]);
  resetBehind();
}

// การ์ดข้างหลัง: progress 0 = เล็กอยู่ข้างหลัง, 1 = ขยายเต็มที่แทนใบบน
function setBehindProgress(p) {
  const y = 12 * (1 - p);
  const s = 0.95 + 0.05 * p;
  els.cardBehind.style.transform = `translateY(${y}px) scale(${s})`;
}

// กลับเป็นขนาดเล็กทันที ไม่มี animation (ใช้ตอนเปลี่ยนใบ)
function resetBehind() {
  const el = els.cardBehind;
  el.style.transition = "none";
  el.style.transform = "";
  void el.offsetWidth;
  el.style.transition = "";
}

// ===== รอบคัดเลือก =====
function selectKeep() {
  game.history.push({ action: "keep", index: game.index });
  game.kept.push(game.deck[game.index]);
  if (game.kept.length >= KEEP_TARGET) {
    startFinal();
    return;
  }
  nextSelectCard();
}

function selectReject() {
  game.history.push({ action: "reject", index: game.index });
  nextSelectCard();
}

function nextSelectCard() {
  game.index++;
  if (game.index < game.deck.length) {
    renderRound();
    return;
  }
  // การ์ดหมดก่อนเก็บครบ 5
  const n = game.kept.length;
  if (n === 0) showScreen("empty");
  else if (n === 1) showWinner(game.kept[0]);
  else startFinal();
}

// ===== รอบชิง =====
function startFinal() {
  game.phase = "final";
  game.finalists = shuffle(game.kept);
  game.index = 0;
  game.history = [];
  renderRound();

  // หน้าคั่นสั้นๆ ก่อนเข้ารอบชิง
  document.getElementById("interlude-count").textContent = `ได้ ${game.finalists.length} เมนูแล้ว!`;
  showScreen("interlude");
  const gameAtStart = game;
  setTimeout(() => {
    if (game === gameAtStart && screens.interlude.classList.contains("is-active")) showScreen("round");
  }, INTERLUDE_MS);
}

// ปัดขวา: เมนูนี้ชนะทันที
function finalKeep() {
  showWinner(game.finalists[game.index]);
}

// ปัดซ้าย: ตัดเมนูนี้ออก ถ้าเหลือเมนูเดียว เมนูนั้นชนะอัตโนมัติ
function finalReject() {
  game.history.push({ action: "reject", index: game.index });
  game.index++;
  const left = game.finalists.length - game.index;
  if (left === 1) showWinner(game.finalists[game.index]);
  else renderRound();
}

// ===== ย้อนกลับ (Undo) =====
function onUndo() {
  if (busy || !game || game.history.length === 0) return;
  hideHint();
  const prev = game.history.pop();
  if (game.phase === "select" && prev.action === "keep") {
    game.kept.pop();
  }
  game.index = prev.index;
  renderRound();
  els.currentCard.classList.remove("is-undo-in");
  void els.currentCard.offsetWidth;
  els.currentCard.classList.add("is-undo-in");
}

// ===== ผลลัพธ์ =====
function showWinner(item) {
  renderResult(item, game && game.category);
  game = null; // จบเกม — ปุ่มปัดจะไม่ทำอะไรจนกว่าจะเริ่มเกมใหม่
  showScreen("result");
}

// ปัดขึ้น / กดหัวใจ: เมนูที่กำลังแสดงชนะทันที (ใช้ได้ทั้งสองรอบ)
function onWin() {
  if (!game) return;
  const list = game.phase === "select" ? game.deck : game.finalists;
  showWinner(list[game.index]);
}

function onKeep() {
  if (!game) return;
  if (game.phase === "select") selectKeep();
  else finalKeep();
}

function onReject() {
  if (!game) return;
  if (game.phase === "select") selectReject();
  else finalReject();
}

// ===== การปัด =====
const SWIPE_THRESHOLD = 0.3; // ลากเกิน 30% ของความกว้างการ์ด = ปัด
const FLICK_SPEED = 0.5;     // สะบัดเร็วกว่านี้ (px ต่อ ms) = ปัด แม้ลากไม่ถึง 30%
const FLICK_MIN_DIST = 30;   // แต่ต้องลากอย่างน้อยเท่านี้ (px) กันแตะเฉยๆ
const FLY_MS = 300;          // เวลาการ์ดบินออก
const SNAP_MS = 250;         // เวลาการ์ดเด้งกลับ

let busy = false; // true ระหว่างการ์ดกำลังบินออก — กันกดซ้ำ
let drag = null;

function stamps() {
  return {
    keep: els.currentCard.querySelector(".stamp-keep"),
    reject: els.currentCard.querySelector(".stamp-reject"),
    win: els.currentCard.querySelector(".stamp-win"),
  };
}

// ลากขึ้นมากกว่าลากข้าง = กำลังปัดขึ้น
function isUpward(dx, dy) {
  return -dy > Math.abs(dx);
}

function setStampOpacity(keep, reject, win) {
  const s = stamps();
  if (s.keep) s.keep.style.opacity = keep;
  if (s.reject) s.reject.style.opacity = reject;
  if (s.win) s.win.style.opacity = win;
}

function setCardPosition(dx, dy) {
  const card = els.currentCard;
  const y = dy < 0 ? dy : dy * 0.3; // ลากขึ้นได้เต็มที่ ลากลงขยับนิดเดียว
  card.style.transform = `translate(${dx}px, ${y}px) rotate(${dx * 0.06}deg)`;
  const full = card.offsetWidth * SWIPE_THRESHOLD;
  const clamp = (v) => Math.min(Math.max(v, 0), 1);
  if (isUpward(dx, dy)) setStampOpacity(0, 0, clamp(-dy / full));
  else setStampOpacity(clamp(dx / full), clamp(-dx / full), 0);
  // ยิ่งลากไกล การ์ดข้างหลังยิ่งขยายขึ้นมา
  setBehindProgress(clamp(Math.max(Math.abs(dx), -dy) / full));
}

els.currentCard.addEventListener("pointerdown", (e) => {
  if (busy || !game || drag) return;
  if (e.pointerType === "mouse" && e.button !== 0) return;
  hideHint();
  const card = els.currentCard;
  try { card.setPointerCapture(e.pointerId); } catch (_) { /* บางเบราว์เซอร์ไม่รองรับ — ไม่เป็นไร */ }
  card.classList.remove("is-anim");
  card.classList.add("is-dragging");
  els.cardBehind.classList.add("is-dragging");
  drag = {
    id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0,
    lastX: e.clientX, lastY: e.clientY, lastT: e.timeStamp, vx: 0, vy: 0
  };
});

els.currentCard.addEventListener("pointermove", (e) => {
  if (!drag || e.pointerId !== drag.id) return;
  drag.dx = e.clientX - drag.x0;
  drag.dy = e.clientY - drag.y0;
  const dt = e.timeStamp - drag.lastT;
  if (dt > 0) {
    // เฉลี่ยความเร็วให้นิ่งขึ้น
    drag.vx = drag.vx * 0.5 + ((e.clientX - drag.lastX) / dt) * 0.5;
    drag.vy = drag.vy * 0.5 + ((e.clientY - drag.lastY) / dt) * 0.5;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    drag.lastT = e.timeStamp;
  }
  setCardPosition(drag.dx, drag.dy);
});

function endDrag(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const { dx, dy } = drag;
  // ถ้าหยุดนิ่งก่อนปล่อยนิ้ว ไม่ถือว่าสะบัด
  const stale = e.timeStamp - drag.lastT > 100;
  const vx = stale ? 0 : drag.vx;
  const vy = stale ? 0 : drag.vy;
  drag = null;
  els.currentCard.classList.remove("is-dragging");
  els.cardBehind.classList.remove("is-dragging");

  if (e.type === "pointercancel") { snapBack(); return; }

  const limit = els.currentCard.offsetWidth * SWIPE_THRESHOLD;
  if (isUpward(dx, dy)) {
    const up = -dy;
    if (up > limit || (-vy > FLICK_SPEED && up > FLICK_MIN_DIST)) flyOut("up");
    else snapBack();
    return;
  }
  const farEnough = Math.abs(dx) > limit;
  const flicked = Math.abs(vx) > FLICK_SPEED && Math.abs(dx) > FLICK_MIN_DIST && Math.sign(vx) === Math.sign(dx);
  if (farEnough || flicked) flyOut(dx < 0 ? "left" : "right");
  else snapBack();
}
els.currentCard.addEventListener("pointerup", endDrag);
els.currentCard.addEventListener("pointercancel", endDrag);

function snapBack() {
  const card = els.currentCard;
  card.classList.add("is-anim");
  card.style.transitionDuration = SNAP_MS + "ms";
  setCardPosition(0, 0);
  card.style.transform = "";
}

// การ์ดบินออก แล้วค่อยนับผล — ใช้ทั้งการปัด, ปุ่ม และคีย์บอร์ด
function flyOut(dir) {
  if (busy || !game) return;
  busy = true;
  hideHint();

  const card = els.currentCard;
  setStampOpacity(dir === "right" ? 1 : 0, dir === "left" ? 1 : 0, dir === "up" ? 1 : 0);
  setBehindProgress(1); // ใบถัดไปขยายขึ้นมาแทน

  card.classList.add("is-anim");
  card.style.transitionDuration = FLY_MS + "ms";
  if (dir === "up") {
    const distance = window.innerHeight + card.offsetHeight;
    card.style.transform = `translate(0, ${-distance}px)`;
  } else {
    const sign = dir === "left" ? -1 : 1;
    const distance = window.innerWidth / 2 + card.offsetWidth * 1.2;
    card.style.transform = `translate(${sign * distance}px, 40px) rotate(${sign * 25}deg)`;
  }

  const gameAtStart = game;
  setTimeout(() => {
    card.classList.remove("is-anim");
    card.style.transform = "";
    card.style.transitionDuration = "";
    busy = false;
    if (game !== gameAtStart) return; // ผู้เล่นออกจากเกมระหว่างการ์ดบิน
    // ใบข้างหลังขยายเต็มแล้ว จึงสลับเป็นใบบนได้เลยโดยไม่มีรอยต่อ
    if (dir === "up") onWin();
    else if (dir === "right") onKeep();
    else onReject();
  }, FLY_MS);
}

els.btnKeep.addEventListener("click", () => flyOut("right"));
els.btnReject.addEventListener("click", () => flyOut("left"));
els.btnUndo.addEventListener("click", onUndo);
document.getElementById("btn-win").addEventListener("click", () => flyOut("up"));

// คีย์บอร์ด: ลูกศรขวา = เก็บ, ลูกศรซ้าย = ไม่เอา, ลูกศรขึ้น = ชนะเลย
// ===== หน้าเริ่ม: ปัดไปทางไหนก็ได้ (หรือแตะ) เพื่อเริ่ม =====
const startHero = screens.start.querySelector(".start-hero");
const START_SWIPE_MIN = 40; // ปัดเกินนี้ (px) = ชื่อแอปบินออกตามทิศที่ปัด, น้อยกว่านี้ = นับเป็นแตะ
let startDrag = null;
let starting = false;

function goFromStart(dx = 0, dy = 0) {
  if (starting) return;
  starting = true;
  const dist = Math.hypot(dx, dy);
  if (dist >= START_SWIPE_MIN) {
    const k = (Math.max(window.innerWidth, window.innerHeight) * 1.2) / dist;
    startHero.style.transition = "transform 250ms ease-in, opacity 250ms ease-in";
    startHero.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
    startHero.style.opacity = "0";
    setTimeout(() => showScreen("category"), 250);
  } else {
    showScreen("category");
  }
}

function resetStart() {
  starting = false;
  startDrag = null;
  startHero.style.transition = "none";
  startHero.style.transform = "";
  startHero.style.opacity = "";
}

screens.start.addEventListener("pointerdown", (e) => {
  if (starting || startDrag) return;
  if (e.pointerType === "mouse" && e.button !== 0) return;
  startDrag = { id: e.pointerId, x0: e.clientX, y0: e.clientY };
  try { screens.start.setPointerCapture(e.pointerId); } catch (_) { /* ไม่เป็นไร */ }
  startHero.style.transition = "none";
});

screens.start.addEventListener("pointermove", (e) => {
  if (!startDrag || e.pointerId !== startDrag.id) return;
  const dx = e.clientX - startDrag.x0;
  const dy = e.clientY - startDrag.y0;
  startHero.style.transform = `translate(${dx * 0.6}px, ${dy * 0.6}px)`; // ชื่อแอปขยับตามนิ้ว
});

screens.start.addEventListener("pointerup", (e) => {
  if (!startDrag || e.pointerId !== startDrag.id) return;
  const dx = e.clientX - startDrag.x0;
  const dy = e.clientY - startDrag.y0;
  startDrag = null;
  goFromStart(dx, dy);
});

screens.start.addEventListener("pointercancel", () => {
  startDrag = null;
  startHero.style.transition = "transform 200ms ease-out";
  startHero.style.transform = "";
});

// คีย์บอร์ดบนหน้าเริ่ม: Enter / Space / ลูกศร
const START_KEYS = { ArrowLeft: [-100, 0], ArrowRight: [100, 0], ArrowUp: [0, -100], ArrowDown: [0, 100], Enter: [0, 0], " ": [0, 0] };
document.addEventListener("keydown", (e) => {
  if (!screens.start.classList.contains("is-active") || !(e.key in START_KEYS)) return;
  e.preventDefault();
  goFromStart(...START_KEYS[e.key]);
});

document.addEventListener("keydown", (e) => {
  if (!screens.round.classList.contains("is-active")) return;
  if (e.key === "ArrowUp") { e.preventDefault(); flyOut("up"); }
  else if (e.key === "ArrowLeft") { e.preventDefault(); flyOut("left"); }
  else if (e.key === "ArrowRight") { e.preventDefault(); flyOut("right"); }
  else if (e.key === "Backspace" || e.key === "z" || e.key === "Z") { e.preventDefault(); onUndo(); }
});

// ===== คำอธิบายครั้งแรก =====
const hintEl = document.getElementById("swipe-hint");
let hintShown = false;
let hintTimer = null;

function showHintOnce() {
  if (hintShown) return;
  hintShown = true;
  hintEl.hidden = false;
  hintTimer = setTimeout(hideHint, 4000);
}

function hideHint() {
  clearTimeout(hintTimer);
  hintEl.hidden = true;
}

// หน้า "ยังไม่ถูกใจเมนูไหนเลย" → สุ่ม 1 เมนูจากทั้งหมดในหมวด
document.getElementById("btn-random").addEventListener("click", () => {
  if (game) showWinner(pickRandom(game.category.items));
});

// ===== เอฟเฟกต์ฉลอง (CSS ล้วน) =====
const CONFETTI_COLORS = ["#D62828", "#FFE680", "#141414", "#FFFFFF"];

function launchConfetti() {
  const box = document.getElementById("confetti");
  box.innerHTML = "";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 60; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = Math.random() * 100 + "%";
    piece.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    piece.style.animationDelay = Math.random() * 0.6 + "s";
    piece.style.animationDuration = 2.2 + Math.random() * 1.6 + "s";
    piece.style.setProperty("--drift", (Math.random() * 120 - 60) + "px");
    piece.style.setProperty("--spin", (Math.random() * 720 - 360) + "deg");
    box.appendChild(piece);
  }
}

// ===== หน้าสร้าง/แก้ไขหมวดเอง =====
const editorEls = {
  title: document.getElementById("editor-title"),
  body: document.querySelector("#screen-editor .editor-body"),
  btnBack: document.getElementById("btn-editor-back"),
  btnDelete: document.getElementById("btn-editor-delete"),
  spacer: document.getElementById("editor-spacer"),
  emojiPicker: document.getElementById("emoji-picker"),
  emojiInput: document.getElementById("editor-emoji"),
  nameInput: document.getElementById("editor-name"),
  showMapsInput: document.getElementById("editor-show-maps"),
  countBadge: document.getElementById("editor-count-badge"),
  draftFile: document.getElementById("add-item-file"),
  draftPreview: document.getElementById("draft-photo-preview"),
  draftPlaceholder: document.getElementById("draft-photo-placeholder"),
  btnClearDraftImg: document.getElementById("btn-clear-draft-img"),
  addItemName: document.getElementById("add-item-name"),
  btnAddItem: document.getElementById("btn-add-item"),
  itemList: document.getElementById("editor-item-list"),
  replaceFile: document.getElementById("replace-item-file"),
  error: document.getElementById("editor-error"),
  btnSave: document.getElementById("btn-editor-save"),
};

let editorState = {
  editingId: null,
  createdAt: null,
  items: [],
  draftImage: "",
  replaceIndex: -1,
};

function showEditorError(msg) {
  if (!msg) {
    editorEls.error.hidden = true;
    editorEls.error.textContent = "";
  } else {
    editorEls.error.textContent = msg;
    editorEls.error.hidden = false;
  }
}

function syncEmojiPicker(emoji) {
  editorEls.emojiPicker.querySelectorAll(".emoji-opt").forEach((btn) => {
    btn.classList.toggle("is-selected", btn.dataset.emoji === emoji);
  });
}

function setDraftImage(dataUrl) {
  editorState.draftImage = dataUrl || "";
  if (editorState.draftImage) {
    editorEls.draftPreview.src = editorState.draftImage;
    editorEls.draftPreview.hidden = false;
    editorEls.draftPlaceholder.hidden = true;
    editorEls.btnClearDraftImg.hidden = false;
  } else {
    editorEls.draftPreview.removeAttribute("src");
    editorEls.draftPreview.hidden = true;
    editorEls.draftPlaceholder.hidden = false;
    editorEls.btnClearDraftImg.hidden = true;
  }
  editorEls.draftFile.value = "";
}

function renderEditorItems() {
  const n = editorState.items.length;
  const ready = n >= CUSTOM_MIN_ITEMS;
  editorEls.countBadge.textContent = ready ? `ครบแล้ว (${n} การ์ด)` : `${n}/${CUSTOM_MIN_ITEMS} ขั้นต่ำ`;
  editorEls.countBadge.classList.toggle("is-ready", ready);

  editorEls.itemList.innerHTML = "";
  editorState.items.forEach((item, idx) => {
    const li = document.createElement("li");
    li.className = "editor-item";

    const thumbBtn = document.createElement("button");
    thumbBtn.type = "button";
    thumbBtn.className = "editor-item-thumb";
    thumbBtn.setAttribute("aria-label", `เปลี่ยนรูป ${item.name}`);
    thumbBtn.title = "แตะเพื่อเพิ่มหรือเปลี่ยนรูป";
    if (item.image) {
      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.name;
      thumbBtn.appendChild(img);
    } else {
      const span = document.createElement("span");
      span.className = "editor-item-thumb-empty";
      span.textContent = "📷";
      thumbBtn.appendChild(span);
    }
    thumbBtn.addEventListener("click", () => {
      editorState.replaceIndex = idx;
      editorEls.replaceFile.value = "";
      editorEls.replaceFile.click();
    });

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.className = "editor-item-name";
    nameInput.value = item.name;
    nameInput.maxLength = 50;
    nameInput.setAttribute("aria-label", `ชื่อการ์ดที่ ${idx + 1}`);
    nameInput.addEventListener("input", (e) => {
      editorState.items[idx].name = e.target.value;
      showEditorError("");
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "editor-item-del";
    delBtn.setAttribute("aria-label", `ลบ ${item.name}`);
    delBtn.textContent = "✕";
    delBtn.addEventListener("click", () => {
      editorState.items.splice(idx, 1);
      renderEditorItems();
      showEditorError("");
    });

    li.append(thumbBtn, nameInput, delBtn);
    editorEls.itemList.appendChild(li);
  });
}

function openEditor(categoryId = null) {
  const existing = categoryId ? customCategories.find((c) => c.id === categoryId) : null;
  if (existing) {
    editorState = {
      editingId: existing.id,
      createdAt: existing.createdAt || Date.now(),
      items: existing.items.map((it) => ({ ...it })),
      draftImage: "",
      replaceIndex: -1,
    };
    editorEls.title.textContent = "แก้ไขหมวด";
    editorEls.emojiInput.value = existing.emoji || "⭐";
    editorEls.nameInput.value = existing.name || "";
    editorEls.showMapsInput.checked = existing.showMaps !== false;
    editorEls.btnDelete.hidden = false;
    editorEls.spacer.hidden = true;
  } else {
    editorState = {
      editingId: null,
      createdAt: null,
      items: [],
      draftImage: "",
      replaceIndex: -1,
    };
    editorEls.title.textContent = "สร้างหมวดเอง";
    editorEls.emojiInput.value = "⭐";
    editorEls.nameInput.value = "";
    editorEls.showMapsInput.checked = true;
    editorEls.btnDelete.hidden = true;
    editorEls.spacer.hidden = false;
  }

  syncEmojiPicker(editorEls.emojiInput.value);
  setDraftImage("");
  editorEls.addItemName.value = "";
  showEditorError("");
  renderEditorItems();
  editorEls.body.scrollTop = 0;
  showScreen("editor");
}

function addDraftItem() {
  const name = editorEls.addItemName.value.trim();
  if (!name) {
    showEditorError("กรุณาใส่ชื่อรายการก่อนเพิ่มการ์ด");
    editorEls.addItemName.focus();
    return;
  }
  editorState.items.push({
    id: "item-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
    name,
    image: editorState.draftImage,
  });
  editorEls.addItemName.value = "";
  setDraftImage("");
  showEditorError("");
  renderEditorItems();
  editorEls.addItemName.focus();
}

editorEls.emojiPicker.addEventListener("click", (e) => {
  const opt = e.target.closest(".emoji-opt");
  if (!opt) return;
  editorEls.emojiInput.value = opt.dataset.emoji;
  syncEmojiPicker(opt.dataset.emoji);
});

editorEls.emojiInput.addEventListener("input", () => {
  syncEmojiPicker(editorEls.emojiInput.value.trim());
});

editorEls.draftFile.addEventListener("change", async (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  showEditorError("");
  try {
    const dataUrl = await CustomStore.compressImageFile(file);
    setDraftImage(dataUrl);
  } catch (err) {
    showEditorError(err.message || "ไม่สามารถใช้รูปนี้ได้");
    editorEls.draftFile.value = "";
  }
});

editorEls.btnClearDraftImg.addEventListener("click", () => setDraftImage(""));

editorEls.replaceFile.addEventListener("change", async (e) => {
  const file = e.target.files && e.target.files[0];
  const idx = editorState.replaceIndex;
  editorState.replaceIndex = -1;
  if (!file || idx < 0 || idx >= editorState.items.length) return;
  showEditorError("");
  try {
    const dataUrl = await CustomStore.compressImageFile(file);
    editorState.items[idx].image = dataUrl;
    renderEditorItems();
  } catch (err) {
    showEditorError(err.message || "ไม่สามารถใช้รูปนี้ได้");
  }
});

editorEls.btnAddItem.addEventListener("click", addDraftItem);
editorEls.addItemName.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    addDraftItem();
  }
});

editorEls.btnBack.addEventListener("click", () => showScreen("category"));

editorEls.btnSave.addEventListener("click", async () => {
  const name = editorEls.nameInput.value.trim();
  const emoji = editorEls.emojiInput.value.trim() || "⭐";
  if (!name) {
    showEditorError("กรุณาใส่ชื่อหมวด");
    editorEls.nameInput.focus();
    return;
  }

  const cleanedItems = editorState.items.map((it) => ({ ...it, name: it.name.trim() }));
  if (cleanedItems.some((it) => !it.name)) {
    showEditorError("กรุณาใส่ชื่อการ์ดให้ครบทุกใบ");
    return;
  }

  if (cleanedItems.length < CUSTOM_MIN_ITEMS) {
    const need = CUSTOM_MIN_ITEMS - cleanedItems.length;
    showEditorError(`ต้องมีการ์ดอย่างน้อย ${CUSTOM_MIN_ITEMS} ใบ (ขาดอีก ${need} ใบ)`);
    return;
  }

  const category = {
    id: editorState.editingId || ("custom-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6)),
    name,
    emoji,
    resultHeading: "วันนี้ได้...",
    searchSuffix: " ใกล้ฉัน",
    mapsLabel: "📍 ค้นหาใน Google Maps",
    showMaps: editorEls.showMapsInput.checked,
    isCustom: true,
    createdAt: editorState.createdAt || Date.now(),
    items: cleanedItems,
  };

  editorEls.btnSave.disabled = true;
  try {
    await CustomStore.save(category);
    customCategories = await CustomStore.loadAll();
    renderCategories();
    showScreen("category");
  } catch (err) {
    showEditorError(err.message || "บันทึกหมวดไม่สำเร็จ (พื้นที่เครื่องอาจเต็ม)");
  } finally {
    editorEls.btnSave.disabled = false;
  }
});

editorEls.btnDelete.addEventListener("click", async () => {
  if (!editorState.editingId) return;
  const label = editorEls.nameInput.value.trim() || "หมวดนี้";
  if (!window.confirm(`ต้องการลบหมวด "${label}" ใช่ไหม?`)) return;
  try {
    await CustomStore.remove(editorState.editingId);
    customCategories = await CustomStore.loadAll();
    renderCategories();
    showScreen("category");
  } catch (err) {
    showEditorError(err.message || "ลบหมวดไม่สำเร็จ");
  }
});

// ===== ปุ่มต่างๆ =====
document.addEventListener("click", (e) => {
  const editBtn = e.target.closest("[data-edit-category]");
  if (editBtn) {
    openEditor(editBtn.dataset.editCategory);
    return;
  }
  if (e.target.closest("#btn-create-category")) {
    openEditor(null);
    return;
  }
  const catBtn = e.target.closest("[data-category]");
  if (catBtn) {
    startCategory(catBtn.dataset.category);
    return;
  }
  const goBtn = e.target.closest("[data-go]");
  if (goBtn) showScreen(goBtn.dataset.go);
});

renderCategories();
CustomStore.loadAll().then((list) => {
  customCategories = list;
  renderCategories();
});

// ===== ลงทะเบียน Service Worker (PWA) =====
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => { });
  });
}
