const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- chocolate drips ---------- */
function rnd(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
function drawDrip(svg, i) {
  const wide = svg.dataset.wide, top = svg.dataset.top, n = +svg.dataset.n || 6;
  const W = wide ? 1600 : 400, base = wide ? 8 : 16, H = wide ? 48 : 56, r = rnd(17 + i * 31);
  const pts = [];
  for (let k = 0; k < n; k++) {
    const x = (k + .5) * W / n + (r() - .5) * W / n * .5;
    pts.push({x, w: (wide ? 14 : 9) + r() * (wide ? 14 : 8), L: (wide ? 12 : 12) + r() * (H - base - (wide ? 16 : 14))});
  }
  let d = `M0 0H${W}V${base}`;
  pts.sort((a, b) => b.x - a.x).forEach(p => {
    d += `L${(p.x + p.w).toFixed(1)} ${base}C${(p.x + p.w * .55).toFixed(1)} ${base} ${(p.x + p.w * .6).toFixed(1)} ${(base + p.L).toFixed(1)} ${p.x.toFixed(1)} ${(base + p.L).toFixed(1)}C${(p.x - p.w * .6).toFixed(1)} ${(base + p.L).toFixed(1)} ${(p.x - p.w * .55).toFixed(1)} ${base} ${(p.x - p.w).toFixed(1)} ${base}`;
  });
  d += `L0 ${base}Z`;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("preserveAspectRatio", "none");
  const fill = top ? "#fff" : "#3b2320";
  svg.innerHTML = top
    ? `<path d="${d}" fill="#fff" transform="translate(0 ${H}) scale(1 -1)" opacity="0"/><path d="${d}" fill="${fill}"/>`
    : `<path d="${d}" fill="${fill}"/><path d="M0 ${base * .35}H${W}" stroke="#5a3a33" stroke-width="${wide ? 2 : 2.5}" opacity=".7"/>`;
}
$$("svg.drip").forEach(drawDrip);

/* ---------- menu ---------- */
const burger = $(".burger"), nav = $(".nav");
burger.addEventListener("click", () => { const o = nav.classList.toggle("open"); burger.setAttribute("aria-expanded", o); });
nav.addEventListener("click", e => { if (e.target.tagName === "A") { nav.classList.remove("open"); burger.setAttribute("aria-expanded", false); } });

/* ---------- catalog ---------- */
function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
}
const lines = value => String(value || '').split('\n').filter(Boolean);
const CAT = data.cat;
const cards = $("#cards");
function showTab(tab) {
  $$(".tab").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === tab));
  cards.innerHTML = CAT.map((c, i) => c.tab !== tab ? "" : `<button class="card" data-i="${i}"><span class="card__ph"><img src="${escapeHTML(c.img)}" alt="${escapeHTML(c.t)}" loading="lazy"><span class="card__price">${escapeHTML(c.p)}</span></span><span class="card__tx"><b>${escapeHTML(c.t)}</b><span>${escapeHTML(c.s)}</span></span></button>`).join("");
}
$$(".tab").forEach(b => b.addEventListener("click", () => showTab(b.dataset.tab)));
showTab("cakes");

const dlg = $("#dlg");
cards.addEventListener("click", e => {
  const b = e.target.closest(".card"); if (!b) return;
  const c = CAT[b.dataset.i];
  $("#dImg").src = c.img; $("#dImg").alt = c.t;
  $("#dTitle").textContent = c.t; $("#dPrice").textContent = c.p; $("#dText").textContent = c.d;
  $("#dList").innerHTML = lines(c.l).map(x => `<li>${escapeHTML(x)}</li>`).join("");
  $("#dOrder").onclick = () => { dlg.close(); toOrder(c.t); };
  dlg.showModal();
});
$$(".dlg__x").forEach(x => x.addEventListener("click", () => x.closest("dialog").close()));
$$("dialog").forEach(d => d.addEventListener("click", e => { if (e.target === d) d.close(); }));

/* ---------- flavour compass ---------- */
const FIL = data.fills.map(f => [f.n, Number(f.x), Number(f.y), f.b, lines(f.l)]);
const pad = $("#pad"), cherry = $("#cherry"), dots = $("#dots"), flist = $("#flist");
dots.innerHTML = FIL.map((f, i) => `<button class="dot" data-i="${i}" style="left:${8 + f[1] * .84}%;top:${8 + f[2] * .84}%" aria-label="${escapeHTML(f[0])}"><span>${escapeHTML(f[0])}</span></button>`).join("");
flist.innerHTML = FIL.map((f, i) => `<button data-i="${i}">${escapeHTML(f[0])}</button>`).join("");
let cur = -1;
function setFill(i) {
  if (i === cur) return; cur = i; const f = FIL[i];
  $("#fillName").textContent = `«${f[0]}»`; $("#fillBadge").textContent = f[3];
  $("#fillLayers").innerHTML = f[4].map(x => `<li>${escapeHTML(x)}</li>`).join("");
  $$(".dot").forEach((d, k) => d.classList.toggle("on", k === i));
  $$("#flist button").forEach((d, k) => d.classList.toggle("on", k === i));
}
function placeCherry(px, py) { // px,py in 0..100 of pad
  px = Math.max(4, Math.min(96, px)); py = Math.max(4, Math.min(96, py));
  cherry.style.left = px + "%"; cherry.style.top = py + "%";
  let best = 0, bd = 1e9;
  FIL.forEach((f, i) => { const dx = 8 + f[1] * .84 - px, dy = 8 + f[2] * .84 - py, dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; best = i; } });
  setFill(best);
}
function fromEvent(e) { const r = pad.getBoundingClientRect(); placeCherry((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); }
let drag = false;
pad.addEventListener("pointerdown", e => { drag = true; pad.setPointerCapture(e.pointerId); fromEvent(e); });
pad.addEventListener("pointermove", e => { if (drag) fromEvent(e); });
pad.addEventListener("pointerup", () => drag = false);
pad.addEventListener("pointercancel", () => drag = false);
cherry.addEventListener("keydown", e => {
  const k = {ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4]}[e.key]; if (!k) return;
  e.preventDefault(); placeCherry(parseFloat(cherry.style.left) + k[0], parseFloat(cherry.style.top) + k[1]);
});
flist.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const f = FIL[b.dataset.i]; placeCherry(8 + f[1] * .84, 8 + f[2] * .84); });
placeCherry(8 + 36 * .84, 8 + 36 * .84);
$("#fillPick").addEventListener("click", () => { $("#filling").value = FIL[cur][0]; toOrder(); });

/* ---------- gallery ---------- */
const GN = {all: "Все", wed: "Свадебные", kids: "Детям", men: "Мужчинам", love: "Любимым и маме", bento: "Бенто", corp: "Компаниям", cut: "В разрезе", sweet: "Рулеты и капкейки"};
const ALL = data.gallery;
const G0 = matchMedia("(max-width:640px)").matches ? 8 : 12;
let gf = "all", gshow = G0;
$("#filters").innerHTML = Object.entries(GN).map(([k, v]) => `<button data-f="${k}" aria-pressed="${k === "all"}">${v}</button>`).join("");
function renderGal() {
  const list = ALL.filter(x => gf === "all" || x.f === gf);
  $("#gal").innerHTML = list.slice(0, gshow).map(row => `<button data-src="${escapeHTML(row.img)}" aria-label="Увеличить фото: ${escapeHTML(row.n)}"><img src="${escapeHTML(row.img)}" alt="${escapeHTML(row.n)}" loading="lazy"></button>`).join("");
  $("#more").hidden = list.length <= gshow;
}
$("#filters").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; gf = b.dataset.f; gshow = G0; $$("#filters button").forEach(x => x.setAttribute("aria-pressed", x === b)); renderGal(); });
$("#more").addEventListener("click", () => { gshow += G0; renderGal(); });
renderGal();

/* ---------- diplomas ---------- */
$("#dips").innerHTML = data.certs.map(({img,n}) => `<button data-src="${escapeHTML(img)}" aria-label="Сертификат: ${escapeHTML(n)}"><img src="${escapeHTML(img)}" alt="Сертификат: ${escapeHTML(n)}" loading="lazy"></button>`).join("");

/* ---------- reviews ---------- */
$("#revs").innerHTML = data.reviews.map(r => `<blockquote class="rev${r.vk === "yes" ? " rev--vk" : ""}"><p>${escapeHTML(r.quote)}</p><footer><span><b>${escapeHTML(r.n)}</b><br>${escapeHTML(r.occasion)}</span><button data-src="${escapeHTML(r.img)}" aria-label="Открыть оригинал"><img src="${escapeHTML(r.img)}" alt="" loading="lazy"></button></footer></blockquote>`).join("");

$("#revsMore").addEventListener("click", () => $("#revs").classList.add("all"));

/* ---------- lightbox ---------- */
const lb = $("#lb");
document.addEventListener("click", e => {
  const b = e.target.closest("[data-src], .wed__pics img, .corp img, .mousse__row img"); if (!b) return;
  $("#lbImg").src = b.dataset.src || b.src; $("#lbImg").alt = b.alt || ""; lb.showModal();
});

/* ---------- order ---------- */
function toOrder(what) { if (what) setWhat(what); $("#order").scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"}); }
const what = $("#what");
what.innerHTML = ["Помогите выбрать", ...CAT.map(c => c.t)].map(x => `<option>${escapeHTML(x)}</option>`).join("");
$("#filling").innerHTML = ["Помогите выбрать", ...FIL.map(f => f[0]), "Бенто-начинка", "Муссовый бенто"].map(x => `<option>${escapeHTML(x)}</option>`).join("");
function setWhat(t) { const o = [...what.options].find(o => o.text === t || (t === "Свадебный торт" && o.text === "Свадебный торт с монограммой")); if (o) what.value = o.text; }
$$("[data-what]").forEach(a => a.addEventListener("click", () => setWhat(a.dataset.what)));

const LEAD_URL = "https://script.google.com/macros/s/AKfycbzMg2wsIyNnrBEt9jVCjQfehUG-T11jgj-SZEHsY9nUe1ZSBlSzB93Olv0ZCPmL55YLzg/exec";
const form = $("#form"), sent = $("#sent"), failed = $("#failed"), sendBtn = form.querySelector('[type="submit"]');
form.addEventListener("input", e => { if (e.target.setCustomValidity) e.target.setCustomValidity(""); sent.hidden = failed.hidden = true; });
form.addEventListener("submit", async e => {
  e.preventDefault(); if (sendBtn.disabled) return;
  const f = form.elements;
  if (f.name.value.trim().length < 2) f.name.setCustomValidity("Укажите имя.");
  if (!/^(?:[78]\d{10}|\d{10})$/.test(f.phone.value.replace(/\D/g, ""))) f.phone.setCustomValidity("Проверьте номер телефона.");
  if (!form.reportValidity()) return;
  const comment = f.comment.value.trim().replace(/\s*\n\s*/g, "; ");
  const details = ["Сайт Kate's cake", "что: " + f.what.value, f.when.value.trim() && "когда: " + f.when.value.trim(), f.guests.value.trim() && "гостей/вес: " + f.guests.value.trim(), "начинка: " + f.filling.value, "получение: " + f.get.value, "связь: " + f.contact.value, comment].filter(Boolean).join(", ");
  const payload = {site: location.hostname, name: f.name.value.trim(), phone: f.phone.value.trim(), details, comment, website: f.website.value};
  sendBtn.disabled = true; sendBtn.textContent = "Отправляем…"; sent.hidden = failed.hidden = true;
  try {
    const r = await fetch(LEAD_URL, {method: "POST", headers: {"Content-Type": "text/plain;charset=utf-8"}, body: JSON.stringify(payload), signal: AbortSignal.timeout(20000)});
    if (!r.ok || (await r.json()).ok !== true) throw new Error("lead");
    if (!payload.website) window.ym?.(114896914, "reachGoal", "lead");
    form.reset(); sent.hidden = false;
  } catch { failed.hidden = false; }
  finally { sendBtn.textContent = "Отправить заявку"; sendBtn.disabled = false; }
});

/* ---------- floating button ---------- */
const fab = $(".fab");
const fabTick = () => { const o = $("#order").getBoundingClientRect(); fab.classList.toggle("show", scrollY > 900 && o.top > innerHeight * .6); };
addEventListener("scroll", fabTick, {passive: true}); fabTick();

/* ---------- Metrica: clicks on contacts ---------- */
document.addEventListener("click", event => {
  const link = event.target.closest("a[href]");
  if (!link) return;
  const vkChat = ["vk.ru", "vk.com"].includes(link.hostname) && link.pathname === "/im";
  if (link.protocol === "tel:" || vkChat || ["max.ru", "vk.me", "wa.me", "t.me"].includes(link.hostname)) {
    window.ym?.(114896914, "reachGoal", "contact");
  }
});
