/* ============================================================
   Treblo Tag Explorer — тема «Янтарь»: логика
   - тёмная тема по умолчанию, выбор запоминается
   - кнопка ☀️/🌙 в правом верхнем углу
   - индикатор режима (синий/красный) и подсветка чипов
   Скрипт находит элементы по тексту, поэтому не зависит от классов.
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'treblo-theme';
  var doc = document;
  var root = doc.documentElement;

  /* ---------- тема ---------- */
  var theme = null;
  try { theme = localStorage.getItem(KEY); } catch (e) {}
  if (theme !== 'light' && theme !== 'dark') theme = 'dark';

  function applyTheme() {
    root.setAttribute('data-theme', theme);
    try { root.style.colorScheme = theme; } catch (e) {}
  }
  applyTheme();

  /* ---------- кнопка переключения ---------- */
  var themeBtn = null;
  function paintThemeBtn() {
    if (!themeBtn) return;
    themeBtn.textContent = (theme === 'dark') ? '\u2600\uFE0F' : '\uD83C\uDF19';
    themeBtn.title = (theme === 'dark') ? 'Включить светлую тему' : 'Включить тёмную тему';
  }
  function ensureThemeBtn() {
    if (themeBtn || !doc.body) return;
    themeBtn = doc.createElement('button');
    themeBtn.type = 'button';
    themeBtn.className = 'tg-theme-btn';
    themeBtn.id = 'tgThemeBtn';
    themeBtn.setAttribute('aria-label', 'Переключить тему');
    themeBtn.addEventListener('click', function () {
      theme = (theme === 'dark') ? 'light' : 'dark';
      try { localStorage.setItem(KEY, theme); } catch (e) {}
      applyTheme();
      paintThemeBtn();
      scan();
    });
    doc.body.appendChild(themeBtn);
    paintThemeBtn();
  }

  /* ---------- индикатор режима ---------- */
  var modeBar = null;
  function ensureModeBar() {
    if (modeBar || !doc.body) return;
    modeBar = doc.createElement('div');
    modeBar.id = 'tgModeBar';
    doc.body.appendChild(modeBar);
  }

  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }

  /* ---------- поиск панели по заголовку + маркеру ---------- */
  var markedPanels = [];
  function findPanel(word, marker) {
    var heads = doc.querySelectorAll('h1,h2,h3,h4,h5,h6,strong,b,label,div,span');
    var w = word.toLowerCase();
    for (var i = 0; i < heads.length; i++) {
      var t = norm(heads[i].textContent).toLowerCase();
      if (!t || t.length > 60) continue;
      if (t.indexOf(w) === 0) {
        var p = heads[i];
        while (p && p !== doc.body) {
          if ((p.textContent || '').indexOf(marker) > -1) return p;
          p = p.parentElement;
        }
      }
    }
    return null;
  }

  var markedChips = [];
  function clearChips() {
    for (var i = 0; i < markedChips.length; i++) {
      markedChips[i].classList.remove('tg-chip-add', 'tg-chip-avoid');
    }
    markedChips = [];
  }
  function markChips(panel, cls) {
    if (!panel) return;
    var cands = panel.querySelectorAll('button,span,[class*="chip"],[class*="tag"],[class*="pill"],[class*="badge"]');
    for (var i = 0; i < cands.length; i++) {
      var el = cands[i];
      if (el.closest('[data-tg-panel]') !== panel) continue;
      var t = norm(el.textContent);
      if (!t || t.length > 40) continue;
      if (/копир|в окно|очист|удалит|выбрано|исключ|нет тег/i.test(t)) continue;
      el.classList.add(cls);
      markedChips.push(el);
    }
  }

  var markedBtns = [];
  function clearMarks(list, cls) {
    for (var i = 0; i < list.length; i++) list[i].classList.remove(cls);
    return [];
  }

  /* ---------- основной проход ---------- */
  function scan() {
    if (!doc.body) return;
    ensureThemeBtn();
    ensureModeBar();

    /* 1. режим: активен тот сегмент, в тексте которого есть «активен» */
    var mode = 'add';
    var segs = doc.querySelectorAll('button,[role="button"],label,span,div');
    for (var i = 0; i < segs.length; i++) {
      var t = norm(segs[i].textContent);
      if (/активен/i.test(t)) {
        mode = /исключ/i.test(t) ? 'avoid' : 'add';
        break;
      }
    }
    doc.body.setAttribute('data-tg-mode', mode);

    /* 2. панели Выбрано / Исключить */
    for (var j = 0; j < markedPanels.length; j++) markedPanels[j].removeAttribute('data-tg-panel');
    markedPanels = [];
    var addPanel = findPanel('выбрано', 'Копировать');
    var avPanel = findPanel('исключ', 'Копировать');
    if (addPanel) { addPanel.setAttribute('data-tg-panel', 'add'); markedPanels.push(addPanel); }
    if (avPanel)  { avPanel.setAttribute('data-tg-panel', 'avoid'); markedPanels.push(avPanel); }

    /* 3. чипы внутри панелей */
    clearChips();
    markChips(addPanel, 'tg-chip-add');
    markChips(avPanel, 'tg-chip-avoid');

    /* 4. кнопки: акценты и режимы */
    markedBtns = clearMarks(markedBtns, 'tg-accent');
    markedBtns = clearMarks(markedBtns, 'tg-primary');
    markedBtns = clearMarks(markedBtns, 'tg-danger');
    markedBtns = clearMarks(markedBtns, 'tg-mode-btn');
    markedBtns = clearMarks(markedBtns, 'tg-mode-on-add');
    markedBtns = clearMarks(markedBtns, 'tg-mode-on-avoid');

    var btns = doc.querySelectorAll('button,[role="button"]');
    for (var k = 0; k < btns.length; k++) {
      var b = btns[k];
      var bt = norm(b.textContent);
      if (!bt || bt.length > 60) continue;
      var low = bt.toLowerCase();
      if (/^найти$/.test(low)) { b.classList.add('tg-accent'); markedBtns.push(b); continue; }
      if (/добавлени|исключени/.test(low)) {
        b.classList.add('tg-mode-btn');
        markedBtns.push(b);
        var isAdd = /добавлени/.test(low);
        if ((mode === 'add' && isAdd) || (mode === 'avoid' && !isAdd) || /активен/i.test(bt)) {
          b.classList.add(mode === 'avoid' && !isAdd ? 'tg-mode-on-avoid' : 'tg-mode-on-add');
        }
        continue;
      }
      if (/копировать/.test(low)) {
        var owner = b.closest('[data-tg-panel="add"]');
        if (owner) { b.classList.add('tg-primary'); markedBtns.push(b); }
        owner = b.closest('[data-tg-panel="avoid"]');
        if (owner) { b.classList.add('tg-danger'); markedBtns.push(b); }
      }
    }

    /* 5. вкладки категорий: цветные точки */
    var cats = ['Жанры', 'Вокал', 'Продакшн', 'Инструменты', 'Настроение', 'Эпохи', 'Прочее'];
    var tabEls = doc.querySelectorAll('button,[role="tab"],[role="button"],span,div,label');
    for (var m = 0; m < tabEls.length; m++) {
      var te = tabEls[m];
      var tt = norm(te.textContent);
      if (!tt || tt.length > 20) continue;
      if (cats.indexOf(tt) > -1) te.setAttribute('data-tg-cat', tt);
    }
  }

  /* ---------- перезапуск при изменениях DOM ---------- */
  var timer = null;
  function schedule() {
    if (timer) return;
    timer = setTimeout(function () { timer = null; scan(); }, 150);
  }

  function init() {
    scan();
    if (window.MutationObserver) {
      var mo = new MutationObserver(schedule);
      mo.observe(doc.body || root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    }
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
