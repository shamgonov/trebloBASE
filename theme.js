/* ============================================================
   Treblo Tag Explorer — тема «Янтарь»: переключатель темы
   и индикация режима (Добавление / Исключение).
   Подключать ПОСЛЕ app.js:
   <script src="theme.js" defer></script>
   ============================================================ */
(function () {
  "use strict";

  var KEY = "tte-theme";

  /* ---------- тема ---------- */
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    var btn = document.getElementById("themeToggle");
    if (btn) {
      btn.textContent = t === "light" ? "🌙" : "☀️";
      btn.title = t === "light" ? "Переключить на тёмную тему" : "Переключить на светлую тему";
      btn.setAttribute("aria-label", btn.title);
    }
  }

  function initThemeToggle() {
    var btn = document.getElementById("themeToggle");
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "themeToggle";
      btn.type = "button";
      btn.className = "theme-toggle";
      var h1 = document.querySelector("h1");
      if (h1 && h1.parentElement) {
        h1.parentElement.insertBefore(btn, h1.nextSibling);
      } else {
        document.body.appendChild(btn);
        btn.classList.add("theme-toggle-fixed");
      }
    }
    btn.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
      try { localStorage.setItem(KEY, next); } catch (e) {}
      applyTheme(next);
    });

    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    applyTheme(saved === "light" ? "light" : "dark");
  }

  /* ---------- режим Добавление / Исключение ---------- */
  function isActive(el) {
    if (el.getAttribute && el.getAttribute("aria-pressed") === "true") return true;
    var c = (el.className || "").toString().toLowerCase();
    return c.indexOf("active") > -1 || c.indexOf("selected") > -1 || c.indexOf("current") > -1;
  }

  function detectMode() {
    var mode = "add";
    var btns = Array.prototype.slice.call(document.querySelectorAll("button"))
      .filter(function (b) {
        var t = (b.textContent || "").trim();
        return /Добавление/i.test(t) || /Исключение/i.test(t);
      });
    for (var i = 0; i < btns.length; i++) {
      if (isActive(btns[i])) {
        mode = /Исключение/i.test(btns[i].textContent || "") ? "exclude" : "add";
        break;
      }
    }
    if (document.body.getAttribute("data-mode") !== mode) {
      document.body.setAttribute("data-mode", mode);
    }
  }

  function bindModeWatch() {
    ["click", "touchend", "keyup"].forEach(function (ev) {
      document.addEventListener(ev, function () { setTimeout(detectMode, 30); }, true);
    });
    setInterval(detectMode, 500);
    detectMode();
  }

  function init() {
    initThemeToggle();
    bindModeWatch();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
