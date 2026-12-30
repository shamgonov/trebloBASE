(function () {
  "use strict";
  var W = window;
  W.TTX = W.TTX || {};

  function settings() {
    try { return JSON.parse(localStorage.getItem("tteSettings") || "{}"); } catch (e) { return {}; }
  }
  function lang() { return (settings().lang || "ru") === "en" ? "en" : "ru"; }

  /* названия вкладок: ключ — каноническое русское имя из data.json/TABS */
  var TAB_EN = {
    "Жанры": "Genres", "Вокал": "Vocals", "Продакшн": "Production",
    "Инструменты": "Instruments", "Настроение": "Mood", "Эпохи": "Eras", "Прочее": "Other"
  };
  var EN2RU = {};
  for (var k in TAB_EN) EN2RU[TAB_EN[k]] = k;
  W.TTX.EN2RU = EN2RU;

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
    favClear: "Clear"
  };

  var RU = {
    sub: "Полный каталог тегов Treblo: ветки, подветки, темп и BPM",
    hint: "Выбери вкладку сверху — раскроется её каталог. Поиск — строка над переключателем режима.",
    desc: "Выберите тег, чтобы увидеть описание",
    empty: "Пока пусто. Жми \u2605 на карточках тегов — они соберутся здесь."
  };
  var EN = {
    sub: "Full catalog of Treblo tags: branches, subbranches, tempo and BPM",
    hint: "Pick a tab above \u2014 its catalog opens below. Search \u2014 the bar above the mode switch.",
    desc: "Select a tag to see its description",
    empty: "Nothing here yet. Hit \u2605 on tag cards \u2014 they will gather here."
  };

  function setIf(el, text) { if (el && el.textContent !== text) el.textContent = text; }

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
    for (var k in STATIC_EN) {
      var el = document.getElementById(k);
      if (el && el.textContent !== STATIC_EN[k]) el.textContent = STATIC_EN[k];
    }
    var p = document.querySelector("header p");
    if (p && p.textContent === RU.sub) p.textContent = EN.sub;
    Array.prototype.forEach.call(document.querySelectorAll(".tab-btn"), translateTab);
    var hint = document.querySelector(".tabs-hint");
    if (hint && hint.textContent === RU.hint) hint.textContent = EN.hint;
    var desc = document.getElementById("tagDesc");
    if (desc && desc.textContent === RU.desc) desc.textContent = EN.desc;
    var ft = document.querySelector(".fav-tab");
    if (ft && ft.textContent.indexOf("Избранные") !== -1)
      setIf(ft, ft.textContent.replace("Избранные", "Favorites"));
    var fv = document.querySelector(".fav-title");
    if (fv && fv.textContent.indexOf("Избранные") !== -1)
      setIf(fv, fv.textContent.replace("Избранные", "Favorites"));
    var em = document.querySelector(".fav-empty");
    if (em && em.textContent === RU.empty) em.textContent = EN.empty;
    var mA = document.getElementById("modeAdd");
    if (mA) setIf(mA, mA.classList.contains("mode-on") ? "\uFF0B Add \u2014 active" : "\uFF0B Add");
    var mV = document.getElementById("modeAvoid");
    if (mV) setIf(mV, mV.classList.contains("mode-on-av") ? "\u2212 Avoid \u2014 active" : "\u2212 Avoid");
    var tray = document.getElementById("mobTrayBtn");
    if (tray && tray.textContent.indexOf("Панели") !== -1)
      setIf(tray, tray.textContent.replace("Панели", "Panels").replace(/выбр\./g, "sel.").replace(/искл\./g, "av."));
    var ns = document.getElementById("drNavSel");
    if (ns && ns.textContent.indexOf("Выбрано:") === 0)
      setIf(ns, ns.textContent.replace("Выбрано:", "Selected:"));
    var na = document.getElementById("drNavAvoid");
    if (na && na.textContent.indexOf("Исключить:") === 0)
      setIf(na, na.textContent.replace("Исключить:", "Avoid:"));
    var fmb = document.getElementById("foundModalBtn");
    if (fmb && fmb.title && fmb.title.indexOf("Найденные") !== -1)
      fmb.title = fmb.title.replace("Найденные", "Found").replace("в окно", "to window");
  }
  W.TTX.applyLang = translateAll;
  W.TTX.lang = lang;

  var busy = false;
  var mo = new MutationObserver(function () {
    if (busy) return;
    busy = true;
    setTimeout(function () { busy = false; translateAll(); }, 60);
  });

  function init() {
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    translateAll();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();