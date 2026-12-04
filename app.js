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
const CAT = [
  {tab: "cakes", t: "Торт на день рождения", img: "c-bday", p: "от 1 900 ₽/кг", s: "Подтёки, ягоды, надпись, топпер: декор под именинника", d: "Бисквитный торт с любой из 22 начинок.", l: ["вес под число гостей", "надпись кремом или пищевая печать", "свечи и топпер по желанию"]},
  {tab: "cakes", t: "Детский торт", img: "denis-kids", p: "от 1 900 ₽/кг", s: "Паровозики, герои мультфильмов, цифры", d: "Яркий декор под любимого героя ребёнка: фигурки, печать, цифра на торте. Детям часто выбирают «Молочную девочку» или «Молочный шоколад-Банан».", l: ["фигурки и печать", "любимые детские начинки", "можно гендер-торт с цветной начинкой"]},
  {tab: "cakes", t: "Торт для мужчины", img: "c-men", p: "от 1 900 ₽/кг", s: "С юмором, с банкой энергетика, с машиной", d: "Мужские торты с характером: смешная надпись, любимый напиток на торте, хобби или работа. Самая мужская начинка, судя по заказам, «Сникерс».", l: ["надписи с юмором", "тёмные и яркие цвета", "можно бенто-открытку"]},
  {tab: "cakes", t: "Торт на юбилей", img: "c-jubilee", p: "от 1 900 ₽/кг", s: "Цифра, имя, нежный или строгий декор", d: "Юбилейный торт на большую компанию. Можно сделать в два яруса с разными начинками, чтобы угодить всем гостям.", l: ["1–3 яруса", "разные начинки на ярусах", "доставка к ресторану"]},
  {tab: "cakes", t: "Торт-сердце", img: "denis-heart", p: "от 2 200 ₽/кг", s: "Для любимых, на годовщину или свадьбу", d: "Фигурный торт в форме сердца с декором на выбор. Хорош для мамы, любимой и годовщины.", l: ["форма сердца", "декор на выбор", "любой цвет крема"]},
  {tab: "cakes", t: "Гендер-пати торт", img: "c-gender", p: "от 1 900 ₽/кг", s: "Мальчик или девочка: узнаете при разрезе", d: "Снаружи нейтральный декор, внутри розовая или голубая начинка. Вы сообщаете мне пол малыша по секрету, гости узнают на празднике.", l: ["цвет внутри знает только кондитер", "нейтральный декор", "можно с надписью Boy or girl"]},
  {tab: "cakes", t: "Корпоративный торт", img: "c-corp", p: "от 2 200 ₽/кг", s: "Логотип, фирменные цвета, вес на весь офис", d: "Торт для юбилея компании, коллег или партнёров: съедобный логотип, фирменная палитра. Уже делала торты по 10 кг.", l: ["логотип пищевой печатью", "вес на весь коллектив", "доставка в офис"]},
  {tab: "cakes", t: "Торт к чаю без декора", img: "c-plain", p: "от 1 900 ₽/кг", s: "Когда повод не нужен", d: "Чтобы порадовать себя вкусным десертом, не нужно ждать праздника: испеку торт с любимой начинкой без декора и лишних затрат.", l: ["любая начинка", "ровное кремовое покрытие", "без доплаты за декор"]},

  {tab: "wedding", t: "Свадебный торт с монограммой", img: "w-swirl", p: "от 2 200 ₽/кг", s: "Ярусы, волна из шоколада, золотые буквы", d: "Двух- и трёхъярусные свадебные торты с монограммой пары, жемчугом и волнами из шоколада.", l: ["2–3 яруса", "разные начинки на ярусах", "доставка к залу"]},
  {tab: "wedding", t: "Классический ярусный", img: "w-mono", p: "от 2 200 ₽/кг", s: "Белый торт с инициалами пары", d: "Строгий белый торт с инициалами и шоколадным декором. Ярусы можно сделать с разными начинками.", l: ["инициалы из золотого акрила", "белый крем", "живые цветы по желанию"]},
  {tab: "wedding", t: "Прямоугольный свадебный", img: "w-rect", p: "от 2 200 ₽/кг", s: "От 2 кг, начинка на выбор", d: "Удобно резать на много гостей. Можно заказать с начинкой «Фисташка-Малина».", l: ["на большую свадьбу", "легко нарезать", "ягоды или кремовый декор"]},
  {tab: "wedding", t: "Итальянский пирог", img: "w-italy", p: "от 2 200 ₽/кг", s: "Много начинки и свежие ягоды", d: "Модный свадебный формат: внутри много начинки, сверху россыпь ягод, по бокам кремовые бордюры.", l: ["много начинки", "клубника или малина сверху", "от 2 кг"]},
  {tab: "wedding", t: "Торт с капкейками", img: "w-cupcakes", p: "по запросу", s: "Один декор на торт и капкейки", d: "Небольшой торт для молодожёнов и капкейки для гостей в едином декоре. Удобная подача, не нужно резать.", l: ["торт для пары", "капкейки на всех гостей", "единый декор"]},
  {tab: "wedding", t: "Свадебный в стиле Ламбет", img: "w-lambeth", p: "от 2 200 ₽/кг", s: "Кремовые бордюры и ягоды", d: "Винтажный кремовый декор: бордюры, оборки, ягоды. Можно круглый или прямоугольный.", l: ["винтажные бордюры", "любая форма", "ягоды сверху"]},

  {tab: "bento", t: "Бенто-торт с надписью", img: "b-mini", p: "от 1 100 ₽", s: "Маленький торт в ланчбоксе на 1–2 человек", d: "Корейский десерт: небольшой торт 450–500 г с надписью или рисунком, в ланчбоксе. Бенто-начинки: «Ягодный», «Тройной шоколад», «Воздушная малина», «Карамельный банан», «Шоколадный латте», «Сникерс», «Чёрный лес», «Бабл-гам».", l: ["450–500 г", "надпись и рисунок", "ланчбокс с логотипом"]},
  {tab: "bento", t: "Бенто Макси 1 кг", img: "b-maxi", p: "от 1 700 ₽", s: "Как бенто, только на компанию", d: "Бенто-формат весом около 1 кг: на 5–6 человек.", l: ["около 1 кг", "декор входит", "любая бенто-начинка"]},
  {tab: "bento", t: "Муссовый бенто", img: "b-mousse", p: "от 1 100 ₽", s: "Пять вкусов: мусс, конфи, хрустящий слой", d: "Муссовые бенто: «Клубника-лайм-мята», «Шоколад-малина-маракуйя», «Ряженка-вишня-боб тонка», «Шоколад-карамель-ваниль», «Цитрус микс».", l: ["5 вкусов", "декор в подарок", "упаковка отдельно"]},
  {tab: "bento", t: "Бенто-подарок", img: "b-box", p: "от 1 100 ₽", s: "С лентой, открыткой или шариком", d: "Бенто-торт как готовый подарок: лента, открытка, шарик. Хорошо к цветам или вместо открытки.", l: ["надпись-признание", "лента и открытка", "к любому поводу"]},

  {tab: "desserts", t: "Меренговый рулет", img: "d-roll", p: "от 1 700 ₽", s: "900–1000 г, 15 вкусов", d: "Хрустящая меренга, крем-чиз и начинка.", l: ["вес 900–1000 г", "15 вкусов", "фисташка-малина, лаванда-смородина, кофейный"]},
  {tab: "desserts", t: "Капкейки", img: "d-cupcakes", p: "по запросу", s: "Наборы с надписями к празднику", d: "Шесть вкусов бисквита (апельсин, лимон, ваниль, кокос, шоколад, морковь) и восемь начинок: лимонный курд, вишня, малина, клубника, ганаш трёх видов, домашняя карамель.", l: ["кокос + белый шоколад", "морковный + малина", "апельсиновый + шоколадный ганаш"]},
  {tab: "desserts", t: "Пирожное «картошка»", img: "d-kartoshka", p: "по запросу", s: "В глазури, декор в русском стиле", d: "Четыре вкуса: ваниль с фисташкой, ваниль со сливочным кремом и малиной, шоколад с манго-маракуйей, шоколад со сливочным кремом и карамелью.", l: ["4 вкуса", "шоколадная глазурь", "подарочные наборы"]},
  {tab: "desserts", t: "Орешки со сгущёнкой", img: "d-nuts", p: "по запросу", s: "Как в детстве, с варёной сгущёнкой", d: "Хрустящие орешки с варёной сгущёнкой. Подарочная упаковка обсуждается.", l: ["от 100 г", "подарочная упаковка", "к чаю и в офис"]},
  {tab: "desserts", t: "Моти", img: "d-mochi", p: "по запросу", s: "Чизкейки и «а-ля торты» в рисовом тесте", d: "Моти-чизкейки (лимонный, лаванда-черника, сникерс, шоколадный, Нью-Йорк) и моти а-ля торты (медовик, чёрный лес, прага, тирамису, клубничный йогурт).", l: ["10 вкусов", "наборы в коробке", "к празднику и в подарок"]},
  {tab: "desserts", t: "Макарон", img: "d-macaron", p: "по запросу", s: "Наборы 9, 12 и 15 штук", d: "Вкусы: сникерс, трюфельный, фундучный, роза-малина, матча, лимон, лайм-кокос, фисташка, баноффи, маковая булочка.", l: ["10 вкусов", "наборы 9 / 12 / 15", "подарочная коробка"]},
];
const cards = $("#cards");
function showTab(tab) {
  $$(".tab").forEach(b => b.setAttribute("aria-selected", b.dataset.tab === tab));
  cards.innerHTML = CAT.map((c, i) => c.tab !== tab ? "" : `<button class="card" data-i="${i}"><span class="card__ph"><img src="img/${c.img}.jpg" alt="${c.t}" loading="lazy"><span class="card__price">${c.p}</span></span><span class="card__tx"><b>${c.t}</b><span>${c.s}</span></span></button>`).join("");
}
$$(".tab").forEach(b => b.addEventListener("click", () => showTab(b.dataset.tab)));
showTab("cakes");

const dlg = $("#dlg");
cards.addEventListener("click", e => {
  const b = e.target.closest(".card"); if (!b) return;
  const c = CAT[b.dataset.i];
  $("#dImg").src = `img/${c.img}.jpg`; $("#dImg").alt = c.t;
  $("#dTitle").textContent = c.t; $("#dPrice").textContent = c.p; $("#dText").textContent = c.d;
  $("#dList").innerHTML = c.l.map(x => `<li>${x}</li>`).join("");
  $("#dOrder").onclick = () => { dlg.close(); toOrder(c.t); };
  dlg.showModal();
});
$$(".dlg__x").forEach(x => x.addEventListener("click", () => x.closest("dialog").close()));
$$("dialog").forEach(d => d.addEventListener("click", e => { if (e.target === d) d.close(); }));

/* ---------- flavour compass ---------- */
const FIL = [
  ["Черничное наслаждение", 36, 36, "f-chernika", "самая популярная", ["нежный ванильный бисквит", "черничное креме с белым шоколадом", "черничное конфи", "лёгкий крем-чиз на сливках"], "Торт на юбилей"],
  ["Малина-Мята", 14, 16, "f-malina-myata", "свежая, летняя", ["воздушный ванильный бисквит", "креме йогурт-мята", "крем на творожном сыре и маскарпоне", "малиновое конфи с кислинкой"], "Торт-сердце на 80 лет"],
  ["Малиновый пломбир", 42, 18, "f-plombir", "", ["ванильный бисквит с цедрой лимона", "лимонная пропитка", "малиновая начинка", "взбитый ганаш на белом шоколаде, как пломбир"], "Торт на день рождения"],
  ["Лайм-Клубника", 10, 34, "f-laym", "", ["воздушный сливочный бисквит", "клубничное кули с лаймом", "лаймовый мусс на белом шоколаде"], "Торт с короной"],
  ["Манго-Маракуйя", 24, 8, "f-mango", "тропическая", ["нежный воздушный бисквит", "сочная экзотическая начинка", "крем на творожном сыре и маскарпоне"], "Торт-сердце для мамы"],
  ["Фисташка-Малина", 54, 30, "f-fistashka", "", ["фисташковый бисквит", "сочная малиновая начинка", "фисташковый мусс, как мороженое", "сливочный крем-чиз"], "Свадебный торт 7 кг"],
  ["Маракуйя-Клубника", 24, 56, "f-marakuya", "", ["влажный супершоколадный бисквит с пюре маракуйи", "начинка из пюре клубники", "мусс из маракуйи", "крем на творожном сыре и маскарпоне"], "Торт на 14 лет"],
  ["Красный бархат Фрамбини", 50, 58, "f-barhat", "", ["бисквит красный бархат", "мусс на молочном шоколаде", "вишня и малина", "крем-чиз на сливках"], "Торт для мужчины"],
  ["Молочная девочка", 80, 14, "f-devochka", "детская любимая", ["бисквит на сгущённом молоке", "ягодная начинка", "лёгкий крем на сливках"], "Гендер-торт"],
  ["Наполеон", 92, 38, "f-napoleon", "классика", ["тончайшие слои слоёного теста", "карамельный заварной крем"], "Торт на 14 лет"],
  ["Молочный шоколад-Банан", 78, 60, "f-banan", "", ["воздушный шоколадный бисквит", "карамельно-банановая начинка", "взбитый ганаш на молочном шоколаде"], "Детский торт"],
  ["Молочный ломтик", 66, 76, "f-lomtik", "", ["мягкие шоколадные бисквиты без пропитки", "ванильный мусс", "ганаши на тёмном и молочном шоколаде"], "Торт сыну на день рождения"],
  ["Сникерс", 90, 84, "f-snickers", "мужская любимая", ["шоколадные коржи", "сливочная карамель", "жареный арахис", "ганаш на молочном шоколаде", "крем с арахисовой пастой, как нуга"], "Бенто с лисёнком"],
  ["Тройной шоколад", 58, 94, "f-triple", "", ["воздушный шоколадный бисквит", "ганаш на молочном шоколаде", "крем из ганаша на молочном и тёмном шоколаде"], "Торт «Киса»"],
  ["Шоколад-Вишня", 34, 80, "f-vishnya", "", ["шоколадный шифоновый бисквит", "ганаш на тёмном шоколаде", "конфитюр из спелой вишни"], "Шоколадный торт"],
  ["Шоколад-Мята", 12, 88, "f-myata", "", ["бисквит с мятным вкусом", "мятная пропитка", "мятный ганаш и ганаш на тёмном шоколаде", "нежный сливочный крем"], "Свадебный торт"],
  ["Черника-Лимон", 18, 27, null, "", ["воздушный ванильный бисквит", "черничный мусс на сливках", "воздушный лимонный мусс", "лёгкий крем на сливках"]],
  ["Клубничный-Лимонад", 7, 8, null, "", ["ароматный лимонный бисквит", "клубничный мусс на сливках", "клубничное конфи", "лёгкий лимонный крем на сливках"]],
  ["Манго-Клубника", 41, 8, null, "", ["ванильный бисквит с кислинкой лимона", "заварной крем на белом шоколаде с манго и маракуйей", "клубничная начинка", "лёгкий крем на сливках"]],
  ["Малиновый закат", 57, 11, null, "", ["воздушный ванильный бисквит", "апельсиновая пропитка", "малиновый мусс с полусферами апельсинового кули", "взбитый ганаш на белом шоколаде со вкусом пломбира"]],
  ["Фруктово-Шоколадный", 16, 70, null, "", ["насыщенные шоколадные коржи", "малиновый мусс с шоколадными шариками криспи", "мусс из маракуйи с малиновым конфи"]],
  ["Шоколадно-Апельсиновый пломбир", 52, 73, null, "", ["воздушный шоколадный бисквит", "лёгкий ванильный мусс", "апельсиновый мусс", "нежный крем-чиз на сливках"]],
];
const pad = $("#pad"), cherry = $("#cherry"), dots = $("#dots"), flist = $("#flist");
dots.innerHTML = FIL.map((f, i) => `<button class="dot" data-i="${i}" style="left:${8 + f[1] * .84}%;top:${8 + f[2] * .84}%" aria-label="${f[0]}"><span>${f[0]}</span></button>`).join("");
flist.innerHTML = FIL.map((f, i) => `<button data-i="${i}">${f[0]}</button>`).join("");
let cur = -1;
function setFill(i) {
  if (i === cur) return; cur = i; const f = FIL[i];
  $(".fill__ph").hidden = !f[3];
  if (f[3]) {
    $("#fillImg").src = `img/${f[3]}.jpg`; $("#fillImg").alt = `${f[6]}, начинка ${f[0]}`;
  }
  $("#fillName").textContent = `«${f[0]}»`; $("#fillBadge").textContent = f[4];
  $("#fillLayers").innerHTML = f[5].map(x => `<li>${x}</li>`).join("");
  $("#fillCap").textContent = f[3] ? `На фото: ${f[6].charAt(0).toLowerCase() + f[6].slice(1)} с этой начинкой.` : "";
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
const G = [
  ["wed", [206, 227, 42, 84, 203, 121, 245, 73, 83]],
  ["kids", [80, 86, 275, 201, 67, 28, 63]],
  ["men", [8, 26, 183, 78, 47, 233]],
  ["love", [2, 60, 186, 211, 68, 197]],
  ["bento", [0, 1, 44, 50, 9, 7]],
  ["corp", [139, 214, 269, 23, 181]],
  ["cut", [459, 450, 448, 309, 297, 145]],
  ["sweet", [219, 218, 131, 49, 236, 357]],
];
const GN = {all: "Все", wed: "Свадебные", kids: "Детям", men: "Мужчинам", love: "Любимым и маме", bento: "Бенто", corp: "Компаниям", cut: "В разрезе", sweet: "Рулеты и капкейки"};
const ALL = []; // interleave categories
for (let k = 0; k < 10; k++) G.forEach(([c, a]) => { if (a[k] !== undefined) ALL.push([c, a[k]]); });
const G0 = matchMedia("(max-width:640px)").matches ? 8 : 12;
let gf = "all", gshow = G0;
$("#filters").innerHTML = Object.entries(GN).map(([k, v]) => `<button data-f="${k}" aria-pressed="${k === "all"}">${v}</button>`).join("");
function renderGal() {
  const list = ALL.filter(x => gf === "all" || x[0] === gf);
  $("#gal").innerHTML = list.slice(0, gshow).map(([c, i]) => `<button data-src="img/g${i}.jpg" aria-label="Увеличить фото: ${GN[c]}"><img src="img/g${i}.jpg" alt="Торт Kate's cake: ${GN[c].toLowerCase()}" loading="lazy"></button>`).join("");
  $("#more").hidden = list.length <= gshow;
}
$("#filters").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; gf = b.dataset.f; gshow = G0; $$("#filters button").forEach(x => x.setAttribute("aria-pressed", x === b)); renderGal(); });
$("#more").addEventListener("click", () => { gshow += G0; renderGal(); });
renderGal();

/* ---------- diplomas ---------- */
const DIP = [[289, "Свидетельство «Кондитер»"], [292, "Свадебные торты"], [376, "Бенто-торты"], [415, "Меренговые рулеты"], [330, "Макарон"], [346, "Моти"], [374, "Мадлен"], [397, "Зефирные цветы"], [404, "Шоколадные плитки"], [437, "Я кондитер 2.0"], [438, "Стань домашним кондитером"], [439, "Муссовые торты и пирожные"]];
$("#dips").innerHTML = DIP.map(([i, t]) => `<button data-src="img/dip${i}.jpg" aria-label="Сертификат: ${t}"><img src="img/dip${i}.jpg" alt="Сертификат: ${t}" loading="lazy"></button>`).join("");

/* ---------- reviews ---------- */
const REV = [
  ["Екатерина, мы всей большой компанией говорим, что торт это просто шедевр, оооочень вкусный, ну а про красоту 2000 из 100 баллов. Спасибо вам огромное. Теперь только у вас будем заказывать.", "Заказчик", "торт на 14 лет", 284],
  ["Здравствуйте, спасибо большое за такой шикарный торт, столько гостей подошли и сказали, какой он вкусный!! Это вообще бомба, желаем удачи в вашем деле)))", "Заказчик", "из переписки", 57],
  ["Тортик очень нежный, очень вкусный, оформление, упаковка вообще нереальное. Спасибо вам огромное, обязательно буду заказывать что-то ещё.", "Заказчик", "из переписки", 100],
  ["Торт шикарный, нежненький и с кислинкой, как я и хотела! Всем очень понравилось, от декора муж в приятном удивлении.", "Заказчица", "из переписки", 385],
  ["Торт получился восхитительный!!! Спасибо большое за такое кулинарное произведение искусства. Всем очень понравилось.", "Ольга", "отзыв, 5 звёзд", 151],
  ["Очень вкусный и красивый торт! Благодарим от всего коллектива автосервиса «АвтоДинамика».", "Женя Ширяева", "отзыв ВКонтакте", 269, "vk"],
  ["Екатерина, добрый вечер. Ваш торт бомбический. Огромное спасибо.", "Светлана", "прямоугольный торт с ягодами", 190],
  ["Катюша, торт изумительный, ты как всегда на высоте. Спасибо. Ну очень вкусноооо.", "Постоянный заказчик", "из переписки", 456],
  ["Торт божественный, от души благодарим.", "Заказчики", "бенто с котиками", 52],
  ["Торт супер, вкус офигенный!!!!", "Заказчик", "торт со змеёй", 224],
];
$("#revs").innerHTML = REV.map(r => `<blockquote class="rev${r[4] ? " rev--vk" : ""}"><p>${r[0]}</p><footer><span><b>${r[1]}</b><br>${r[2]}</span><button data-src="img/${r[4] ? "g" : "rev"}${r[3]}.jpg" aria-label="Открыть оригинал"><img src="img/${r[4] ? "g" : "rev"}${r[3]}.jpg" alt="" loading="lazy"></button></footer></blockquote>`).join("");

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
what.innerHTML = ["Помогите выбрать", ...CAT.map(c => c.t)].map(x => `<option>${x}</option>`).join("");
$("#filling").innerHTML = ["Помогите выбрать", ...FIL.map(f => f[0]), "Бенто-начинка", "Муссовый бенто"].map(x => `<option>${x}</option>`).join("");
function setWhat(t) { const o = [...what.options].find(o => o.text === t || (t === "Свадебный торт" && o.text === "Свадебный торт с монограммой")); if (o) what.value = o.text; }
$$("[data-what]").forEach(a => a.addEventListener("click", () => setWhat(a.dataset.what)));

const LEAD_URL = "https://script.google.com/macros/s/AKfycby3_mdaCfx-Kv0MWD1RiwXnmTO47GtAS9zrH0WZsPcyeEGYHIRrXQjAU_EtMCfIypOW/exec";
const form = $("#form"), sent = $("#sent"), failed = $("#failed"), sendBtn = form.querySelector('[type="submit"]');
form.addEventListener("input", e => { if (e.target.setCustomValidity) e.target.setCustomValidity(""); sent.hidden = failed.hidden = true; });
form.addEventListener("submit", async e => {
  e.preventDefault(); if (sendBtn.disabled) return;
  const f = form.elements;
  if (f.name.value.trim().length < 2) f.name.setCustomValidity("Укажите имя.");
  if (!/^(?:[78]\d{10}|\d{10})$/.test(f.phone.value.replace(/\D/g, ""))) f.phone.setCustomValidity("Проверьте номер телефона.");
  if (!form.reportValidity()) return;
  const comment = f.comment.value.trim().replace(/\s*\n\s*/g, "; ");
  const details = ["Макет kates-cake-omsk", "что: " + f.what.value, f.when.value.trim() && "когда: " + f.when.value.trim(), f.guests.value.trim() && "гостей/вес: " + f.guests.value.trim(), "начинка: " + f.filling.value, "получение: " + f.get.value, "связь: " + f.contact.value, comment].filter(Boolean).join(", ");
  const payload = {site: location.hostname, name: f.name.value.trim(), phone: f.phone.value.trim(), details, comment, website: f.website.value};
  sendBtn.disabled = true; sendBtn.textContent = "Отправляем…"; sent.hidden = failed.hidden = true;
  try {
    const r = await fetch(LEAD_URL, {method: "POST", headers: {"Content-Type": "text/plain;charset=utf-8"}, body: JSON.stringify(payload), signal: AbortSignal.timeout(20000)});
    if (!r.ok || (await r.json()).ok !== true) throw new Error("lead");
    form.reset(); sent.hidden = false;
  } catch { failed.hidden = false; }
  finally { sendBtn.textContent = "Отправить заявку"; sendBtn.disabled = false; }
});

/* ---------- floating button ---------- */
const fab = $(".fab");
const fabTick = () => { const o = $("#order").getBoundingClientRect(); fab.classList.toggle("show", scrollY > 900 && o.top > innerHeight * .6); };
addEventListener("scroll", fabTick, {passive: true}); fabTick();
