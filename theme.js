/* Treblo Tag Explorer — тема «Янтарь» (theme.js)
   Тёмная тема по умолчанию, запоминает выбор, красит режимы и зоны тегов. */
(function () {
  "use strict";
  var KEY = "ttx-theme";
  var root = document.documentElement;

  var saved = "dark";
  try { saved = localStorage.getItem(KEY) === "light" ? "light" : "dark"; } catch (e) {}
  root.setAttribute("data-theme", saved);

  function norm(s) { return (s || "").replace(/\s+/g, " ").trim(); }
  function hasClass(el, name) { return el.classList && el.classList.contains(name); }

  function onReady(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  /* ---------- кнопка темы ---------- */
  function makeToggle() {
    if (document.getElementById("ttxThemeBtn")) return;
    var btn = document.createElement("button");
    btn.id = "ttxThemeBtn";
    btn.type = "button";
    btn.title = "Сменить тему";
    btn.setAttribute("aria-label", "Сменить тему");
    btn.textContent = saved === "dark" ? "\u2600\uFE0F" : "\uD83C\uDF19";
    btn.addEventListener("click", function () {
      saved = saved === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", saved);
      try { localStorage.setItem(KEY, saved); } catch (e) {}
      btn.textContent = saved === "dark" ? "\u2600\uFE0F" : "\uD83C\uDF19";
      requestAnimationFrame(fixContrast);
    });
    document.body.appendChild(btn);
  }

  /* ---------- полоска режима сверху ---------- */
  function ensureStrip() {
    if (document.getElementById("ttxModeStrip")) return;
    var s = document.createElement("div");
    s.id = "ttxModeStrip";
    document.body.appendChild(s);
  }

  /* ---------- активный режим: Добавление / Исключение ---------- */
  function isActive(el) {
    if (!el) return false;
    if (el.getAttribute && el.getAttribute("aria-pressed") === "true") return true;
    var c = (typeof el.className === "string" ? el.className : "") + " " + (el.getAttribute("class") || "");
    return /\bactive\b|\bactive[-_]/i.test(c);
  }

  function syncMode() {
    var els = document.querySelectorAll("button, [role=tab], label, span, div");
    var addEl = null, avEl = null;
    for (var i = 0; i < els.length; i++) {
      var t = norm(els[i].textContent);
      if (t.length > 40) continue;
      if (addEl === null && t.indexOf("Добавление") !== -1) addEl = els[i];
      if (avEl === null && t.indexOf("Исключение") !== -1) avEl = els[i];
    }
    var mode = isActive(avEl) ? "avoid" : "add";
    if (root.getAttribute("data-mode") !== mode) root.setAttribute("data-mode", mode);
    if (!addEl) return;
    if (!hasClass(addEl, "ttx-mode-btn")) {
      addEl.classList.add("ttx-mode-btn", "ttx-side-add");
      if (avEl) avEl.classList.add("ttx-mode-btn", "ttx-side-avoid");
    }
    addEl.classList.toggle("ttx-mode-on", mode === "add");
    if (avEl) avEl.classList.toggle("ttx-mode-on", mode === "avoid");
  }

  /* ---------- зоны «Выбрано» и «Исключить» ---------- */
  function markZone(prefix, zoneClass) {
    var heads = document.querySelectorAll("h2,h3,h4,b,strong,label,span,p,div");
    for (var i = 0; i < heads.length; i++) {
      var t = norm(heads[i].textContent);
      if (t.length > 32 || t.indexOf(prefix) !== 0) continue;
      var box = heads[i], guard = 0;
      while (box && box !== document.body && guard++ < 8) {
        if (box.querySelector && box.querySelector("button")) break;
        box = box.parentElement;
      }
      if (box && box !== document.body) box.classList.add(zoneClass);
    }
  }

  var CTRL_RE = /копир|в окно|очист|загруз|сохран|удал|экспорт|импорт|поделит|встав/i;

  function markChips() {
    var zones = document.querySelectorAll(".ttx-zone-add, .ttx-zone-avoid");
    for (var i = 0; i < zones.length; i++) {
      var els = zones[i].querySelectorAll("span, button, a, label, li");
      for (var j = 0; j < els.length; j++) {
        var el = els[j];
        var t = norm(el.textContent);
        if (el.tagName === "BUTTON" && CTRL_RE.test(t)) { el.classList.add("ttx-ctrl"); continue; }
        if (t.length > 0 && t.length <= 40 && (t.indexOf("\u00D7") !== -1 || t.indexOf("\u2715") !== -1)) {
          el.classList.add("ttx-chip");
        }
      }
    }
  }

  /* ---------- цветные точки вкладок ---------- */
  var TAB_COLORS = [
    ["Жанры", "#4f8ef7"],
    ["Вокал", "#4ade80"],
    ["Продакшн", "#a78bfa"],
    ["Инструмент", "#2dd4bf"],
    ["Настроение", "#fb923c"],
    ["Эпохи", "#f59e0b"],
    ["Прочее", "#94a3b8"]
  ];

  function syncTabs() {
    var els = document.querySelectorAll("button, [role=tab], label");
    for (var i = 0; i < els.length; i++) {
      var t = norm(els[i].textContent);
      if (!t || t.length > 24) continue;
      if (hasClass(els[i], "ttx-tab")) continue;
      for (var k = 0; k < TAB_COLORS.length; k++) {
        if (t.indexOf(TAB_COLORS[k][0]) === 0) {
          els[i].classList.add("ttx-tab");
          els[i].style.setProperty("--ttx-dot", TAB_COLORS[k][1]);
          break;
        }
      }
    }
  }

  /* ---------- самовосстанавливающийся контраст ---------- */
  function colorParts(rgbString) {
    var parts = rgbString.replace(/[^0-9.]+/g, " ").trim().split(/\s+/).map(Number);
    return parts;
  }

  function fixContrast() {
    if (root.getAttribute("data-theme") !== "dark") return;
    var els = document.querySelectorAll("body *");
    var limit = Math.min(els.length, 2500);
    for (var i = 0; i < limit; i++) {
      var el = els[i];
      var tag = el.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "LINK") continue;
      var txt = el.textContent ? norm(el.textContent) : "";
      if (!txt) continue;
      var cs;
      try { cs = getComputedStyle(el); } catch (e) { continue; }
      var p = colorParts(cs.color);
      if (p.length < 3) continue;
      var lum = (0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]) / 255;
      var gray = Math.abs(p[0] - p[2]) < 26 && Math.abs(p[0] - p[1]) < 26;
      if (lum < 0.45) {
        el.style.setProperty("color", gray ? "#a8a49c" : "inherit", "important");
      }
    }
  }

  function tick() {
    ensureStrip();
    syncMode();
    markZone("Выбрано", "ttx-zone-add");
    markZone("Исключить", "ttx-zone-avoid");
    markChips();
    syncTabs();
  }

  onReady(function () {
    makeToggle();
    tick();
    fixContrast();
    setInterval(function () {
      tick();
      if (Math.random() < 0.15) fixContrast();
    }, 600);
  });
})();
