(function () {
  "use strict";
  var W = window;
  var KEY = "tteSettings";
  var TABKEY = "tte-lastTab";
  var DEFAULTS = { order: [], hidden: [], session: true, theme: "dark", lang: "ru" };
  var EN2RU = (W.TTX && W.TTX.EN2RU) || {
    "Genres": "Жанры", "Vocals": "Вокал", "Production": "Продакшн",
    "Instruments": "Инструменты", "Mood": "Настроение", "Eras": "Эпохи", "Other": "Прочее"
  };

  function get() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || "{}");
      for (var k in DEFAULTS) if (!(k in s)) s[k] = DEFAULTS[k];
      return s;
    } catch (e) { return JSON.parse(JSON.stringify(DEFAULTS)); }
  }
  function set(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    W.TTX.applyTabs();
  }

  function baseName(btn) {
    var t = (btn.textContent || "").replace(/\s*\(\d+\)\s*$/, "").trim();
    if (t.charAt(0) === "\u2605") return "favorites";
    return EN2RU[t] || t;
  }

  /* порядок и видимость вкладок — на уровне DOM */
  W.TTX.applyTabs = function () {
    var bar = document.getElementById("tabsBar");
    if (!bar) return;
    var s = get();
    var btns = Array.prototype.slice.call(bar.querySelectorAll(".tab-btn"));
    var byKey = {};
    btns.forEach(function (b) { byKey[baseName(b)] = b; });
    if (s.order.length) s.order.forEach(function (n) { var b = byKey[n]; if (b) bar.appendChild(b); });
    var fav = byKey["favorites"];
    if (fav && s.order.indexOf("favorites") !== -1) bar.appendChild(fav);
    var activeHidden = false;
    btns.forEach(function (b) {
      var k = baseName(b);
      var hide = s.hidden.indexOf(k) !== -1;
      b.style.display = hide ? "none" : "";
      if (hide && b.classList.contains("active")) activeHidden = true;
    });
    if (activeHidden) {
      for (var i = 0; i < btns.length; i++) {
        if (btns[i].style.display !== "none") { btns[i].click(); break; }
      }
    }
  };

  /* тема: light / dark / system */
  function applyTheme() {
    var s = get();
    var t = s.theme;
    if (t === "system") t = window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", t);
    try { localStorage.setItem("tte-theme", t); } catch (e) {}
    var b = document.querySelector(".ttx-theme-btn");
    if (b) b.textContent = t === "light" ? "\u263E" : "\u2600";
  }
  W.TTX.applyTheme = applyTheme;
  if (window.matchMedia) {
    var mq = matchMedia("(prefers-color-scheme: light)");
    if (mq.addEventListener) mq.addEventListener("change", function () {
      if (get().theme === "system") applyTheme();
    });
  }

  /* запоминание активной вкладки */
  function watchActive() {
    var bar = document.getElementById("tabsBar");
    if (!bar) return;
    bar.addEventListener("click", function (e) {
      var b = e.target.closest(".tab-btn");
      if (!b) return;
      setTimeout(function () {
        if (b.classList.contains("active")) {
          try { localStorage.setItem(TABKEY, baseName(b)); } catch (er) {}
        }
      }, 50);
    }, true);
  }

  /* восстановление сессии: одна попытка после первого рендера вкладок */
  var restored = false;
  function tryRestore() {
    if (restored) return;
    var bar = document.getElementById("tabsBar");
    if (!bar || bar.querySelectorAll(".tab-btn").length < 2) return;
    restored = true;
    W.TTX.applyTabs();
    applyTheme();
    var s = get();
    if (!s.session) return;
    var last = null;
    try { last = localStorage.getItem(TABKEY); } catch (e) {}
    if (!last) return;
    var btns = Array.prototype.slice.call(bar.querySelectorAll(".tab-btn"));
    for (var i = 0; i < btns.length; i++) {
      if (baseName(btns[i]) === last && btns[i].style.display !== "none") { btns[i].click(); break; }
    }
  }

  /* ---------- панель настроек ---------- */
  var isEn = (W.TTX && W.TTX.lang && W.TTX.lang() === "en");
  var L = {
    title: isEn ? "Settings" : "Настройки",
    langLbl: isEn ? "Language" : "Язык",
    themeLbl: isEn ? "Theme" : "Тема",
    light: isEn ? "Light" : "Светлая",
    dark: isEn ? "Dark" : "Тёмная",
    system: isEn ? "System" : "Системная",
    session: isEn ? "Continue previous session" : "Продолжать предыдущую сессию",
    tabsLbl: isEn ? "Tabs (order and visibility)" : "Вкладки (порядок и видимость)",
    show: isEn ? "Show" : "Показывать",
    reset: isEn ? "Reset settings" : "Сбросить настройки",
    done: isEn ? "Done" : "Готово",
    resetQ: isEn ? "Reset all settings to defaults?" : "Сбросить все настройки к значениям по умолчанию?"
  };

  function disp(n) {
    if (n === "favorites") return "\u2605 Избранные";
    return n;
  }

  function openPanel() {
    var s = get();
    var ex = document.getElementById("ttxSettings");
    if (ex) ex.remove();
    var wrap = document.createElement("div");
    wrap.id = "ttxSettings";
    wrap.className = "stt-modal";

    var rows = "";
    rows += '<div class="stt-head"><strong>' + L.title + '</strong><button type="button" class="stt-close" id="sttClose">×</button></div>';
    rows += '<div class="stt-sec"><div class="stt-lbl">' + L.langLbl + '</div><div class="stt-seg" id="sttLang">' +
      '<button type="button" data-lang="ru" class="' + (s.lang !== "en" ? "on" : "") + '">RU</button>' +
      '<button type="button" data-lang="en" class="' + (s.lang === "en" ? "on" : "") + '">EN</button></div></div>';
    rows += '<div class="stt-sec"><div class="stt-lbl">' + L.themeLbl + '</div><div class="stt-seg" id="sttTheme">' +
      '<button type="button" data-th="light" class="' + (s.theme === "light" ? "on" : "") + '">' + L.light + '</button>' +
      '<button type="button" data-th="dark" class="' + (s.theme === "dark" ? "on" : "") + '">' + L.dark + '</button>' +
      '<button type="button" data-th="system" class="' + (s.theme === "system" ? "on" : "") + '">' + L.system + '</button></div></div>';
    rows += '<label class="stt-check"><input type="checkbox" id="sttSession"' + (s.session ? " checked" : "") + '> ' + L.session + '</label>';

    var bar = document.getElementById("tabsBar");
    var names = [], hiddenNow = s.hidden.slice();
    if (bar) {
      Array.prototype.forEach.call(bar.querySelectorAll(".tab-btn"), function (b) {
        var k = baseName(b);
        if (names.indexOf(k) === -1) names.push(k);
      });
      var full = s.order.filter(function (n) { return names.indexOf(n) !== -1; });
      names.forEach(function (n) { if (full.indexOf(n) === -1) full.push(n); });
      names = full;
    }
    rows += '<div class="stt-sec"><div class="stt-lbl stt-tabs-toggle" id="sttTabsToggle" role="button" tabindex="0"><span class="stt-chev" id="sttChev"></span>' + L.tabsLbl + '</div><div id="sttTabs">';
    names.forEach(function (n) {
      var shown = hiddenNow.indexOf(n) === -1;
      rows += '<div class="stt-tab" data-name="' + n + '">' +
        '<label><input type="checkbox" class="stt-vis"' + (shown ? " checked" : "") + '> ' + L.show + '</label>' +
        '<span class="stt-tabname">' + disp(n) + '</span>' +
        '<button type="button" class="stt-up" title="up">↑</button>' +
        '<button type="button" class="stt-dn" title="down">↓</button></div>';
    });
    rows += '</div></div>';
    rows += '<div class="stt-foot"><button type="button" id="sttReset" class="stt-reset">' + L.reset + '</button>' +
      '<button type="button" id="sttDone" class="stt-done">' + L.done + '</button></div>';

    var box = document.createElement("div");
    box.className = "stt-box";
    box.innerHTML = rows;
    wrap.appendChild(box);
    document.body.appendChild(wrap);

    function collect() {
      var cur = get();
      var order = [], hidden = [];
        var tog = document.getElementById("sttTabsToggle");
  var tabsEl = document.getElementById("sttTabs");
  var chev = document.getElementById("sttChev");
  if (tog && tabsEl && chev) {
    var tOpen = localStorage.getItem("tteTabsOpen") === "1";
    var applyOpen = function () {
      tabsEl.style.display = tOpen ? "" : "none";
      chev.textContent = tOpen ? "\u25BE" : "\u25B8";
    };
    applyOpen();
    tog.addEventListener("click", function () {
      tOpen = !tOpen;
      localStorage.setItem("tteTabsOpen", tOpen ? "1" : "0");
      applyOpen();
    });
  }
  Array.prototype.forEach.call(wrap.querySelectorAll(".stt-tab"), function (r) {
  Array.prototype.forEach.call(wrap.querySelectorAll(".stt-tab"), function (r) {
        var n = r.getAttribute("data-name");
        order.push(n);
        if (!r.querySelector(".stt-vis").checked) hidden.push(n);
      });
      cur.order = order; cur.hidden = hidden;
      cur.session = wrap.querySelector("#sttSession").checked;
      return cur;
    }
    function reapply() { set(collect()); }

    wrap.addEventListener("click", function (e) {
      var t = e.target;
      if (t === wrap) { wrap.remove(); return; }
      if (t.id === "sttClose" || t.id === "sttDone") { wrap.remove(); return; }
      if (t.id === "sttReset") {
        if (confirm(L.resetQ)) { set(JSON.parse(JSON.stringify(DEFAULTS))); wrap.remove(); applyTheme(); }
        return;
      }
      var seg = t.closest("[data-lang]");
      if (seg) {
        var l = seg.getAttribute("data-lang");
        try { var cur = get(); cur.lang = l; localStorage.setItem(KEY, JSON.stringify(cur)); } catch (er) {}
        location.reload(); return;
      }
      var th = t.closest("[data-th]");
      if (th) {
        Array.prototype.forEach.call(wrap.querySelectorAll("[data-th]"), function (b) { b.classList.remove("on"); });
        th.classList.add("on");
        var c2 = collect(); c2.theme = th.getAttribute("data-th");
        set(c2); applyTheme(); return;
      }
      var up = t.closest(".stt-up"), dn = t.closest(".stt-dn");
      if (up || dn) {
        var row = (up || dn).closest(".stt-tab");
        if (up && row.previousElementSibling) row.parentNode.insertBefore(row, row.previousElementSibling);
        if (dn && row.nextElementSibling) row.parentNode.insertBefore(row.nextElementSibling, row);
        reapply(); return;
      }
      if (t.classList && t.classList.contains("stt-vis")) { reapply(); return; }
    });
    wrap.querySelector("#sttSession").addEventListener("change", reapply);
  }

  function init() {
    var head = document.querySelector(".header-top");
    if (head) {
      var gear = document.createElement("button");
      gear.type = "button";
      gear.className = "stt-gear";
      gear.id = "sttGear";
      gear.title = "Настройки";
      gear.textContent = "\u2699";
      gear.addEventListener("click", openPanel);
      head.appendChild(gear);
    }
    var mo = new MutationObserver(function () {
      tryRestore();
      if (restored) mo.disconnect();
    });
    mo.observe(document.body, { childList: true, subtree: true });
    watchActive();
    setTimeout(function () { tryRestore(); }, 1500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();