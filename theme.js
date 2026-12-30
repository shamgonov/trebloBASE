/* theme.js — тема "Янтарь" для Treblo Tag Explorer.
   Главный инструмент — СКАНЕР ЦВЕТА: он проверяет фактический (computed)
   цвет каждого элемента и перекрашивает светлые подложки в тёмные,
   а тёмный текст осветляет. Имена классов не важны — конфликтов нет. */
(function () {
  "use strict";

  var KEY = "tt-theme";
  var PANEL = "#1e212b";     // тёмная панель
  var PAGE  = "#14151b";     // фон страницы
  var PANEL2 = "#262a36";    // поля/неактивные кнопки
  var BORDER = "#3a3f4d";
  var TEXT  = "#e8e9ee";
  var BLUE  = "#5865f2";
  var RED   = "#e5484d";

  var dark = true; // тёмная по умолчанию
  try {
    var saved = localStorage.getItem(KEY);
    if (saved !== null) dark = (saved === "dark");
  } catch (e) {}

  /* ---------- утилиты ---------- */

  function lum(cssColor) {
    if (!cssColor || cssColor === "transparent") return null;
    var m = cssColor.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    var p = m[1].trim().split(/[\s,\/]+/).map(Number);
    if (p.length < 3 || isNaN(p[0]) || isNaN(p[1]) || isNaN(p[2])) return null;
    var a = (p.length > 3 && !isNaN(p[3])) ? p[3] : 1;
    if (a < 0.08) return null;
    return (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255;
  }

  function hasOwnText(el) {
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3 && n.textContent.trim()) return true;
    }
    return false;
  }

  function isUiEl(el) {
    return !!el.closest("[data-tt-ui]");
  }

  /* ---------- сканер цвета ---------- */

  function scanElement(el) {
    if (el.dataset.ttScan) return; // уже обработан
    var cs;
    try { cs = getComputedStyle(el); } catch (e) { return; }

    // фон: светлая подложка -> тёмная панель
    var bl = lum(cs.backgroundColor);
    if (bl !== null && bl > 0.55 && cs.backgroundImage === "none") {
      el.style.setProperty("background-color", PANEL, "important");
      ["top", "right", "bottom", "left"].forEach(function (side) {
        var bc = cs["border" + side.charAt(0).toUpperCase() + side.slice(1) + "Color"];
        var l = lum(bc);
        if (l !== null && l > 0.55) {
          el.style.setProperty("border-" + side + "-color", BORDER, "important");
        }
      });
      bl = lum(PANEL);
      el.dataset.ttScan = "1";
    }

    // текст: тёмный текст на тёмном фоне -> светлый
    if (hasOwnText(el)) {
      var cl = lum(cs.color);
      if (cl !== null && cl < 0.35) {
        var bgNow = (bl !== null && bl > 0.03) ? bl : lum(PAGE);
        if (bgNow !== null && bgNow < 0.45) {
          el.style.setProperty("color", TEXT, "important");
          el.dataset.ttScan = "1";
        }
      }
    }
  }

  function scanAll() {
    if (!dark) return;
    var all = document.querySelectorAll("body *");
    for (var i = 0; i < all.length; i++) {
      if (isUiEl(all[i])) continue;
      scanElement(all[i]);
    }
    fixSwitcher();
  }

  /* ---------- режимы: переключатель, индикатор, окраска ---------- */

  function modeButtons() {
    var out = [];
    var btns = document.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      var t = btns[i].textContent || "";
      if (/Добавление|Исключение/.test(t)) out.push(btns[i]);
    }
    return out;
  }

  // переключатель режимов не должен вылезать за экран
  function fixSwitcher() {
    modeButtons().forEach(function (b) {
      b.style.setProperty("max-width", "100%", "important");
      b.style.setProperty("min-width", "0", "important");
      b.style.setProperty("white-space", "normal", "important");
      var p = b.parentElement;
      while (p && p !== document.body) {
        p.style.setProperty("max-width", "100%", "important");
        var d = getComputedStyle(p).display;
        if (d.indexOf("flex") !== -1) p.style.setProperty("flex-wrap", "wrap", "important");
        p = p.parentElement;
      }
    });
  }

  function colorSwitcher() {
    modeButtons().forEach(function (b) {
      var t = b.textContent || "";
      if (/активен/.test(t)) {
        var c = /Исключение/.test(t) ? RED : BLUE;
        b.style.setProperty("background-color", c, "important");
        b.style.setProperty("color", "#ffffff", "important");
      } else {
        b.style.setProperty("background-color", PANEL2, "important");
        b.style.setProperty("color", TEXT, "important");
      }
    });
  }

  function updateModeBar() {
    var bar = document.getElementById("tt-modebar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "tt-modebar";
      bar.setAttribute("data-tt-ui", "1");
      document.body.appendChild(bar);
    }
    var mode = null;
    modeButtons().forEach(function (b) {
      var t = b.textContent || "";
      if (/активен/.test(t)) mode = /Исключение/.test(t) ? "avoid" : "add";
    });
    bar.style.background = mode === "avoid" ? RED : BLUE;
  }

  /* ---------- кнопка темы ---------- */

  var btn = null;
  function ensureBtn() {
    btn = document.getElementById("tt-theme-btn");
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "tt-theme-btn";
      btn.setAttribute("data-tt-ui", "1");
      btn.style.cssText =
        "position:fixed;top:14px;right:14px;z-index:99999;" +
        "width:40px;height:40px;border-radius:50%;" +
        "border:1px solid " + BORDER + ";background:" + PANEL2 + ";" +
        "color:#fff;font-size:18px;line-height:1;padding:0;cursor:pointer;";
      btn.addEventListener("click", function () { setMode(!dark); });
      document.body.appendChild(btn);
    }
    btn.textContent = dark ? "\u2600\uFE0F" : "\uD83C\uDF19"; // ☀️ / 🌙
    btn.title = dark ? "Светлая тема" : "Тёмная тема";
  }

  /* ---------- вкл/выкл ---------- */

  function cleanupLight() {
    document.querySelectorAll("[data-tt-scan]").forEach(function (el) {
      el.style.removeProperty("background-color");
      el.style.removeProperty("color");
      ["top", "right", "bottom", "left"].forEach(function (s) {
        el.style.removeProperty("border-" + s + "-color");
      });
      delete el.dataset.ttScan;
    });
    colorSwitcher();
    updateModeBar();
  }

  function setMode(d) {
    dark = d;
    document.documentElement.classList.toggle("theme-dark", d);
    if (d) { scanAll(); } else { cleanupLight(); }
    updateModeBar();
    colorSwitcher();
    ensureBtn();
    try { localStorage.setItem(KEY, d ? "dark" : "light"); } catch (e) {}
  }

  /* ---------- наблюдатель: перекрашивать новые элементы ---------- */

  var timer = null;
  function schedule() {
    if (!dark) return;
    clearTimeout(timer);
    timer = setTimeout(function () {
      scanAll(); updateModeBar(); colorSwitcher();
    }, 200);
  }

  function init() {
    document.documentElement.classList.toggle("theme-dark", dark);
    ensureBtn();
    scanAll(); updateModeBar(); colorSwitcher();
    // страховочные повторы после рендера каталога и шторки
    setTimeout(schedule, 500);
    setTimeout(schedule, 1500);
    var mo = new MutationObserver(schedule);
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
