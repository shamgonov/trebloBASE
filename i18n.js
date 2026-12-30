(function () {
  "use strict";
  var W = window;
  W.TTX = W.TTX || {};
  var CYR = /[\u0400-\u04FF]/;

  function settings() {
    try { return JSON.parse(localStorage.getItem("tteSettings") || "{}"); } catch (e) { return {}; }
  }
  function lang() { return (settings().lang || "ru") === "en" ? "en" : "ru"; }

  var TAB_EN = {
    "Жанры": "Genres", "Вокал": "Vocals", "Продакшн": "Production",
    "Инструменты": "Instruments", "Настроение": "Mood", "Эпохи": "Eras", "Прочее": "Other"
  };
  var EN2RU = {};
  for (var k in TAB_EN) EN2RU[TAB_EN[k]] = k;
  W.TTX.EN2RU = EN2RU;

  var SEG = {
"Эпохи":"Eras","Вокал":"Vocal","Инструменты":"Instruments",
"Формат и контекст":"Format & context","Темп и ритм":"Tempo & rhythm",
"География и языки":"Geography & languages","Продакшн":"Production",
"Темы и лирика":"Themes & lyrics","Настроение/атмосфера":"Mood/atmosphere",
"Жанры и стили":"Genres & styles","Прочее":"Other",
"Десятилетия":"Decades","Стилистические эпохи":"Stylistic eras",
"Европоп":"Europop","Мейнстрим-поп":"Mainstream pop","Региональный поп и идолы":"Regional pop & idols",
"Синтпоп и электропоп":"Synth-pop & electropop","Альтернатива и инди":"Alternative & indie",
"Гараж и сёрф":"Garage & surf","Классик-рок и рок-н-ролл":"Classic rock & rock'n'roll",
"Прогрессив и арт":"Progressive & art rock","Психоделия и гранж":"Psychedelia & grunge",
"Хард-рок и AOR":"Hard rock & AOR","Экспериментальный рок":"Experimental rock",
"Классик-рок и западные сцены":"Classic rock & western scenes","Инди и альтернатива":"Indie & alternative",
"Метал и экстремальные":"Metal & extreme","Панк и хардкор":"Punk & hardcore",
"Бум-бэп и классика":"Boom bap & classics","Гангста и уличные сцены":"Gangsta & street scenes",
"Трэп и современный":"Trap & modern","Хип-хоп":"Hip-hop","Хип-хоп и производные":"Hip-hop & derivatives",
"Африка":"Africa","Ближний Восток и Северная Африка":"Middle East & North Africa",
"Европа и Балканы":"Europe & Balkans","Карибы и Океания":"Caribbean & Oceania",
"Этника и фьюжн":"Ethnic & fusion","Южная и Восточная Азия":"South & East Asia",
"Азия и Океания":"Asia & Oceania","Коренные и традиции мира":"Indigenous & world traditions",
"Карибы и Атлантика":"Caribbean & Atlantic","Европейский фольклор":"European folklore",
"DnB и джангл":"DnB & jungle","IDM и экспериментальная электроника":"IDM & experimental electronics",
"Брейкбит и брейккор":"Breakbeat & breakcore","Синтвейв и вейпорвейв":"Synthwave & vaporwave",
"Техно":"Techno","Транс":"Trance","Хардстайл и HARD-сцена":"Hardstyle & hard scene",
"Хаус":"House","Чиптюн и 8-бит":"Chiptune & 8-bit",
"Электроника и клубные жанры":"Electronic & club genres","Эмбиент и даунтемпо":"Ambient & downtempo",
"Электроника и клубные":"Electronic & club","Чиптюн и демосцена":"Chiptune & demoscene",
"Авангард и эксперимент":"Avant-garde & experimental","Барокко и ренессанс":"Baroque & Renaissance",
"Камерная":"Chamber music","Классицизм и романтизм":"Classicism & romanticism",
"Классическая музыка":"Classical music","Опера и вокальные формы":"Opera & vocal forms",
"Современная классика":"Modern classical","Академические формы":"Academic forms",
"Средневековье и Ренессанс":"Middle Ages & Renaissance","Американа":"Americana",
"Кантри":"Country","Сингер-сонграйтер":"Singer-songwriter",
"Фолк и народная":"Folk & traditional","Фолк-кроссоверы":"Folk crossovers",
"Фолк и сингер-сонграйтер":"Folk & singer-songwriter","Ансамбли и хоры":"Ensembles & choirs",
"Битбокс и ритм-вокал":"Beatbox & rhythm vocal","Типы вокала":"Vocal types",
"Биг-бенд и свинг":"Big band & swing","Боп и пост-боп":"Bebop & post-bop",
"Вокальный джаз":"Vocal jazz","Современный джаз":"Modern jazz",
"Традиционный джаз":"Traditional jazz","Фьюжн и джаз-рок":"Fusion & jazz-rock",
"Свинг и биг-бенды":"Swing & big bands","Блюз":"Blues",
"Электрический и чикагский":"Electric & Chicago blues","Бразильская":"Brazilian",
"Латинская музыка":"Latin music","Мексиканская и региональная":"Mexican & regional",
"Танцевальная латина":"Dance Latin","Тропическая":"Tropical",
"Фламенко и иберика":"Flamenco & Iberian","Альт-метал и индастриал":"Alt-metal & industrial",
"Блэк-метал":"Black metal","Дум и сладж":"Doom & sludge","Дэт и брутал":"Death & brutal",
"Метал":"Metal","Металкор и грайндкор":"Metalcore & grindcore",
"Пауэр и симфоник":"Power & symphonic","Прог-метал и авангард":"Prog-metal & avant-garde",
"Современный R&B":"Modern R&B","Соул и ретро":"Soul & retro","Фанк и диско":"Funk & disco",
"Духовые":"Winds & brass","Клавишные и синтезаторы":"Keys & synthesizers",
"Народные и прочие":"Folk & other","Струнные смычковые":"Bowed strings",
"Ударные и перкуссия":"Drums & percussion","Народные и редкие инструменты":"Folk & rare instruments",
"Гитара и техника игры":"Guitar & technique","Видеоигры":"Video games",
"Кино и ТВ":"Film & TV","Промо и трейлеры":"Promo & trailers",
"Театр и мюзикл":"Theatre & musical","Классический панк":"Classic punk",
"Пост-панк и new wave":"Post-punk & new wave","Хардкор-панк":"Hardcore punk",
"Исполнение и релиз":"Performance & release","Медиа и контекст":"Media & context",
"Эпохи и десятилетия":"Eras & decades","Производство и звук":"Production & sound",
"Интернет-культуры":"Internet cultures","Даб":"Dub","Дэнсхолл и рагга":"Dancehall & ragga",
"Реггей и рутс":"Reggae & roots","Ска":"Ska","Реггей и ска":"Reggae & ska",
"Баллады":"Ballads","Ритм и грув":"Rhythm & groove","Темп":"Tempo",
"Госпел и христианская":"Gospel & Christian","Праздники":"Holidays",
"Мировые религиозные традиции":"World religious traditions","Города и сцены":"Cities & scenes",
"Страны и регионы":"Countries & regions","Языки":"Languages","Сцены и места":"Scenes & places",
"Страны и языки":"Countries & languages","Запись и оборудование":"Recording & equipment",
"Продюсирование и аранжировка":"Producing & arranging","Сведение и мастеринг":"Mixing & mastering",
"Эффекты и обработка":"Effects & processing","Темы и сюжеты":"Themes & plots",
"Юмор и ирония":"Humor & irony","Поводы и события":"Occasions & events",
"Сюжеты и интересы":"Plots & interests","Детская музыка":"Children's music",
"Атмосфера и фактура":"Atmosphere & texture","Эмоции и настроение":"Emotions & mood",
"Ретро и эстрада":"Retro & variety","Прочие метки":"Other labels",
"Эпоха":"Era","Жанр":"Genre","Жанr":"Genre","Вокал":"Vocal",
"Инструмент":"Instrument","Формат":"Format","Тема":"Theme",
"География":"Geography","Сведение":"Mixing","Атмосфера":"Atmosphere",
"Жанры":"Genres","Настроение":"Mood","\u2605 Избранные":"\u2605 Favorites"
};
  var PHR = {
"Выбрано:":"Selected:","Исключить (avoid):":"Excluded (avoid):","Выбрано":"Selected","Исключить (avoid)":"Excluded (avoid)","Подборки:":"Presets:","— выбери подборку —":"— pick a preset —","Скопировано!":"Copied!","Выбранные теги":"Selected tags","Исключения (avoid)":"Excluded (avoid)","Свернуть":"Minimize","Продолжать предыдущую сессию":"Continue previous session","Светлая":"Light","Детали тега":"Tag details","Закрыть":"Close","Готово":"Done","Сбросить настройки":"Reset settings","Подборки":"Presets","Нет тегов":"No tags","Ничего не нашлось — попробуй другое слово.":"Nothing found — try another word.","Копировать исключения":"Copy excluded","Найденные теги":"Found tags","Копировать выбранные":"Copy selected","Пока нет сохранённых":"No saved presets yet","Вкладки (порядок и видимость)":"Tabs (order and visibility)","Копировать найденные":"Copy found","Тема":"Theme","Показывать":"Show","Найти":"Search","Список пуст.":"List is empty.","Настройки":"Settings","Тёмная":"Dark","Язык":"Language","Системная":"System"};

  var STATIC_EN = {
    presetsToggle: "Presets \u25BE", presetLoad: "Load", presetSave: "Save current",
    presetDelete: "Delete", presetExport: "Export", presetImport: "Import",
    shareCopyBtn: "Share", sharePasteBtn: "Paste",
    mobPresetsToggle: "Presets \u25BE", mobPresetSave: "Save", mobPresetLoad: "Load",
    mobPresetDelete: "Delete", mobPresetExport: "Export", mobPresetImport: "Import",
    mobShare: "Share", mobPaste: "Paste",
    copyBtn: "Copy", selWinBtn: "To window", clearSelBtn: "Clear",
    copyAvoidBtn: "Copy", avWinBtn: "To window", clearAvBtn: "Clear",
    drNavCatalog: "\u2191 Catalog", drNavDetails: "Details",
    drPresetLoad: "Load", drPresetSave: "Save",
    favClear: "Clear", favTabBtn: "★ Favorites"
  };

  var RU_SUB = "Полный каталог тегов Treblo: ветки, подветки, темп и BPM";
  var EN_SUB = "Full catalog of Treblo tags: branches, subbranches, tempo and BPM";
  var RU_HINT = "Выбери вкладку сверху — раскроется её каталог. Поиск — строка над переключателем режима.";
  var EN_HINT = "Pick a tab above \u2014 its catalog opens below. Search \u2014 the bar above the mode switch.";
  var RU_DESC = "Выберите тег, чтобы увидеть описание";
  var EN_DESC = "Select a tag to see its description";
  var RU_EMPTY = "Пока пусто. Жми \u2605 на карточках тегов — они соберутся здесь.";
  var EN_EMPTY = "Nothing here yet. Hit \u2605 on tag cards \u2014 they will gather here.";

  function setIf(el, text) { if (el && el.textContent !== text) el.textContent = text; }

  function dyn(t) {
    var s = t;
    s = s.replace(/Найдено:\s*(\d+)\s*·\s*Выбрано:\s*(\d+)/, "Found: $1 · Selected: $2");
    s = s.replace(/Тегов:\s*(\d+)/, "Tags: $1");
    s = s.replace(/Выбрано:\s*(\d+)/, "Selected: $1");
    s = s.replace(/Исключить:\s*(\d+)/, "Avoid: $1");
    s = s.replace(/Избранные\s*\((\d+)\)/, "Favorites ($1)");
    return (s === t) ? null : s;
  }

  function seg(text) {
    if (text.indexOf(" > ") === -1 && text.indexOf(" | ") === -1) {
      return SEG[text.trim()] || null;
    }
    var parts = text.split(/( [|>] )/);
    var out = "", changed = false;
    for (var i = 0; i < parts.length; i++) {
      if (i % 2) { out += parts[i]; continue; }
      var tr = SEG[parts[i].trim()];
      if (tr) { out += tr; changed = true; } else { out += parts[i]; }
    }
    return changed ? out : null;
  }

  function transNode(node) {
    if (!node || node.nodeType !== 3) return;
    var t = node.nodeValue;
    if (!t || !CYR.test(t)) return;
    var key = t.replace(/^\s+|\s+$/g, "");
    var cand = PHR[key] || dyn(t) || seg(t);
    if (cand && cand !== t) node.nodeValue = cand;
  }

  function transAttrs(el) {
    var tl = el.getAttribute && el.getAttribute("title");
    if (tl && CYR.test(tl)) {
      var c = PHR[tl] || dyn(tl) || seg(tl);
      if (c && c !== tl) el.setAttribute("title", c);
    }
    var ph = el.getAttribute && el.getAttribute("placeholder");
    if (ph && CYR.test(ph)) {
      if (ph.indexOf("Поиск тегов") !== -1) el.setAttribute("placeholder", "Search tags: rap, rock, ambient\u2026");
    }
    var al = el.getAttribute && el.getAttribute("aria-label");
    if (al && al.indexOf("В избранное") !== -1) {
      el.setAttribute("aria-label", al.replace("В избранное:", "Favorite:"));
    }
  }

  function walk(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.nodeName === "SCRIPT" || root.nodeName === "STYLE") return;
    transAttrs(root);
    var kids = root.childNodes;
    for (var i = 0; i < kids.length; i++) {
      if (kids[i].nodeType === 3) transNode(kids[i]);
      else walk(kids[i]);
    }
  }

  function translateTab(btn) {
    var t = btn.textContent || "";
    var m = t.match(/^(.*?)\s*\((\d+)\)$/);
    var base = m ? m[1].trim() : t.trim();
    var map = TAB_EN[base];
    if (!map && base.charAt(0) === "\u2605") map = "\u2605 Favorites";
    if (map) setIf(btn, m ? map + " (" + m[2] + ")" : map);
  }

  function translateAll() {
    if (lang() !== "en") return;
    for (var kk in STATIC_EN) {
      var el = document.getElementById(kk);
      if (el && el.textContent !== STATIC_EN[kk]) el.textContent = STATIC_EN[kk];
    }
    var p = document.querySelector("header p");
    if (p && p.textContent === RU_SUB) p.textContent = EN_SUB;
    Array.prototype.forEach.call(document.querySelectorAll(".tab-btn"), translateTab);
    var hint = document.querySelector(".tabs-hint");
    if (hint && hint.textContent === RU_HINT) hint.textContent = EN_HINT;
    var desc = document.getElementById("tagDesc");
    if (desc && desc.textContent === RU_DESC) desc.textContent = EN_DESC;
    var mA = document.getElementById("modeAdd");
    if (mA) setIf(mA, mA.classList.contains("mode-on") ? "\uFF0B Add \u2014 active" : "\uFF0B Add");
    var mV = document.getElementById("modeAvoid");
    if (mV) setIf(mV, mV.classList.contains("mode-on-av") ? "\u2212 Avoid \u2014 active" : "\u2212 Avoid");
    var fmb = document.getElementById("foundModalBtn");
    if (fmb && fmb.title && fmb.title.indexOf("Найденные") !== -1)
      fmb.title = fmb.title.replace("Найденные", "Found").replace("в окно", "to window");
    walk(document.body);
  }
  W.TTX.applyLang = translateAll;
  W.TTX.lang = lang;

  var busy = false;
  var mo = new MutationObserver(function () {
    if (busy) return;
    busy = true;
    setTimeout(function () { busy = false; translateAll(); }, 120);
  });

  function init() {
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    translateAll();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();