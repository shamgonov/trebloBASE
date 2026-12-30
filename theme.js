/* ============================================================
   ТЕМА «ЯНТАРЬ» — логика (theme.js)
   Тёмная по умолчанию, выбор запоминается.
   Сканер красит всё, что осталось светлым на тёмном фоне:
   карточки тегов, кнопки, панели — независимо от классов.
   ============================================================ */
(function () {
    "use strict";
    var KEY = "treblo-theme";
    var DARK = "#14151b", PANEL = "#1e212b", PANEL2 = "#262a37",
        TEXT = "#e8e6e3", SUB = "#9aa0a6", ACCENT = "#f59e0b";

    /* ---------- Кнопка переключения темы ---------- */
    var btn = document.createElement("button");
    btn.id = "theme-toggle-btn";
    btn.type = "button";
    btn.title = "Переключить тему";
    btn.setAttribute("aria-label", "Переключить тему");
    btn.addEventListener("click", function () {
        setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    });

    /* ---------- Полоска-индикатор режима ---------- */
    var bar = document.createElement("div");
    bar.id = "mode-indicator-bar";
    bar.className = "mode-add";

    /* ---------- Утилиты цвета ---------- */
    function parseColor(str) {
        var m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        if (!m) return null;
        return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
    }
    function lum(c) {
        if (!c || c.a < 0.05) return -1; // прозрачный
        return (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255;
    }
    function saturation(c) {
        var mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b);
        return mx === 0 ? 0 : (mx - mn) / mx;
    }

    /* ---------- Сканер: тёмная тема ---------- */
    function darkenAll() {
        var all = document.querySelectorAll("body *");
        var limit = Math.min(all.length, 5000);
        for (var i = 0; i < limit; i++) {
            var el = all[i];
            var tag = el.tagName;
            if (tag === "SCRIPT" || tag === "STYLE" || tag === "LINK" ||
                tag === "META" || tag === "SVG" || tag === "IMG" ||
                tag === "CANVAS" || tag === "VIDEO" || tag === "AUDIO" ||
                el === btn || el === bar) continue;

            var cs = getComputedStyle(el);
            var bg = parseColor(cs.backgroundColor);

            /* Светлая подложка -> тёмная панель */
            var L = lum(bg);
            if (L >= 0.5) {
                var isAccentBtn = el.tagName === "BUTTON" &&
                    (/(найти|копировать|сохранить|загрузить|в окно)/i.test(el.textContent || ""));
                el.style.setProperty("background", isAccentBtn ? ACCENT : PANEL, "important");
                el.dataset.trec = "1";
            }

            /* Тёмный текст на тёмном -> светлый.
               Акцентные цвета (синие/красные/янтарные насыщенные) не трогаем. */
            var col = parseColor(cs.color);
            if (col && col.a > 0.1) {
                var CL = lum(col);
                var sat = saturation(col);
                var isAccent = sat > 0.45 && CL < 0.75; // яркий цвет — оставляем
                if (!isAccent && CL < 0.35) {
                    el.style.setProperty("color", TEXT, "important");
                    el.dataset.trec = "1";
                } else if (!isAccent && CL > 0.9) {
                    /* почти белый на белом (невидимый) -> светлый текст */
                    el.style.setProperty("color", TEXT, "important");
                    el.dataset.trec = "1";
                }
            }

            /* Светлые рамки -> тёмные */
            var bc = parseColor(cs.borderColor);
            if (bc && lum(bc) > 0.7) {
                el.style.setProperty("border-color", "#3a4053", "important");
                el.dataset.trec = "1";
            }
        }

        /* Подписи внутри перекрашенных панелей — приглушённые */
        var subs = document.querySelectorAll(
            "small, .muted, .hint, .subtitle, [class*='sub' i], [class*='path' i], [class*='desc' i]"
        );
        for (var j = 0; j < subs.length; j++) {
            if (subs[j].dataset.trec) continue;
            var c = parseColor(getComputedStyle(subs[j]).color);
            if (c && c.a > 0.1 && saturation(c) < 0.3 && lum(c) < 0.4) {
                subs[j].style.setProperty("color", SUB, "important");
                subs[j].dataset.trec = "1";
            }
        }
    }

    /* ---------- Сброс к светлой ---------- */
    function resetAll() {
        var marked = document.querySelectorAll("[data-trec]");
        for (var i = 0; i < marked.length; i++) {
            marked[i].style.removeProperty("background");
            marked[i].style.removeProperty("color");
            marked[i].style.removeProperty("border-color");
            delete marked[i].dataset.trec;
        }
    }

    /* ---------- Режимы: подсветка выбранных тегов ---------- */
    function detectMode() {
        var btns = document.querySelectorAll("button, [role='button'], label");
        for (var i = 0; i < btns.length; i++) {
            var t = (btns[i].textContent || "").trim();
            var cl = (btns[i].className || "");
            if (/активен/i.test(t) && /исключ/i.test(t)) return "avoid";
            if (/активен/i.test(t) && /добав/i.test(t)) return "add";
            if (/исключ/i.test(t) && /active|selected/i.test(cl)) return "avoid";
            if (/добав/i.test(t) && /active|selected/i.test(cl)) return "add";
        }
        return "add";
    }
    function paintMode() {
        var mode = detectMode();
        bar.className = mode === "avoid" ? "mode-avoid" : "mode-add";
        /* чипы в панелях */
        var panels = document.querySelectorAll("[class*='selected'], [id*='selected'], [id*='avoid'], [class*='avoid']");
        for (var i = 0; i < panels.length; i++) {
            var p = panels[i];
            var isAvoid = /avoid/i.test(p.id) || /avoid/i.test(p.className) ||
                          /исключ/i.test((p.querySelector("b, strong, h1, h2, h3, h4, .title") || {}).textContent || "");
            var chips = p.querySelectorAll("[class*='chip' i], [class*='tag' i][class*='pill' i], .selected-tag");
            for (var k = 0; k < chips.length; k++) {
                chips[k].classList.toggle("chip-avoid", isAvoid);
                chips[k].classList.toggle("chip-selected", !isAvoid);
            }
        }
    }

    /* ---------- Наблюдатель: перекраска при обновлении DOM ---------- */
    var pending = null;
    function queueRecolor() {
        if (pending) return;
        pending = requestAnimationFrame(function () {
            pending = null;
            if (document.documentElement.dataset.theme === "dark") darkenAll();
            paintMode();
        });
    }
    var obs = new MutationObserver(queueRecolor);
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });

    /* ---------- Применение темы ---------- */
    function setTheme(t) {
        document.documentElement.dataset.theme = t;
        try { localStorage.setItem(KEY, t); } catch (e) {}
        btn.textContent = t === "dark" ? "☀️" : "🌙";
        if (t === "dark") darkenAll(); else resetAll();
    }

    /* ---------- Старт ---------- */
    function init() {
        document.head.appendChild(document.createElement("style"));
        document.body.appendChild(bar);
        document.body.appendChild(btn);
        var saved = "dark";
        try { saved = localStorage.getItem(KEY) || "dark"; } catch (e) {}
        setTheme(saved);
        paintMode();
    }
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
