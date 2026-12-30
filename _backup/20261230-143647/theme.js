(function () {
  "use strict";
  var THEME_KEY = "tte-theme";
  var HINT_KEY = "tte-hint-done";
  var DOTS = ["#4f83ff", "#34d399", "#a78bfa", "#2dd4bf", "#f59e0b", "#fbbf24"];

  function getTabsBar() {
    return document.getElementById("tabsBar") || document.querySelector(".tabs-bar");
  }

  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    var b = document.querySelector(".ttx-theme-btn");
    if (b) b.textContent = t === "light" ? "\u263E" : "\u2600";
  }

  function initTheme() {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ttx-theme-btn";
    btn.title = "Сменить тему";
    btn.addEventListener("click", function () {
      var next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      applyTheme(next);
    });
    document.body.appendChild(btn);
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    applyTheme(saved === "light" ? "light" : "dark");
  }

  function updateModeStrip() {
    var av = document.querySelector("#modeAvoid.mode-on-av") !== null;
    document.documentElement.setAttribute("data-mode", av ? "avoid" : "add");
  }

  function initStrip() {
    var d = document.createElement("div");
    d.id = "ttxModeStrip";
    document.body.appendChild(d);
    var sw = document.getElementById("modeSwitch");
    if (sw && window.MutationObserver) {
      new MutationObserver(updateModeStrip).observe(sw, { subtree: true, attributes: true, attributeFilter: ["class"] });
    }
    document.addEventListener("click", function () { setTimeout(updateModeStrip, 30); }, true);
    updateModeStrip();
  }

  function paintDots() {
    var bar = getTabsBar();
    if (!bar) return;
    var tabs = bar.querySelectorAll(".tab-btn");
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].classList.add("ttx-tab");
      tabs[i].style.setProperty("--ttx-dot", DOTS[i % DOTS.length]);
    }
  }

  function initDots() {
    paintDots();
    var bar = getTabsBar();
    if (bar && window.MutationObserver) {
      new MutationObserver(paintDots).observe(bar, { childList: true, subtree: true });
    }
  }

  function initHint() {
    var done = null;
    try { done = localStorage.getItem(HINT_KEY); } catch (e) {}
    if (done) return;
    var bar = getTabsBar();
    if (!bar) return;
    bar.classList.add("ttx-hint");
    var bubble = document.createElement("div");
    bubble.className = "ttx-hint-bubble";
    bubble.textContent = "Выбери категорию — раскроется каталог тегов";
    document.body.appendChild(bubble);

    function place() {
      var r = bar.getBoundingClientRect();
      bubble.style.top = (window.scrollY + r.top - 46) + "px";
      var x = window.scrollX + r.left + r.width / 2 - bubble.offsetWidth / 2;
      x = Math.max(8, Math.min(x, window.scrollX + window.innerWidth - bubble.offsetWidth - 8));
      bubble.style.left = x + "px";
    }
    place();
    window.addEventListener("resize", place);

    function finish() {
      bar.classList.remove("ttx-hint");
      if (bubble.parentNode) bubble.parentNode.removeChild(bubble);
      try { localStorage.setItem(HINT_KEY, "1"); } catch (e) {}
    }
    bar.addEventListener("click", finish);
    var s = document.getElementById("tsSearch") || document.getElementById("search");
    if (s) s.addEventListener("focus", finish, { once: true });
    setTimeout(function () {
      if (bar.classList.contains("ttx-hint")) finish();
    }, 25000);
  }

  function init() { initTheme(); initStrip(); initDots(); initHint(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
/* ---- header-cleanup (script) ---- */
(function () {
  var t = document.getElementById("mobPresetsToggle");
  if (t) t.textContent = "Подборки / загрузить / сохранить";
})();