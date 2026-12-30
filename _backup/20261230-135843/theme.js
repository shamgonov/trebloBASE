/* ============================================================
   ТЕМА «ЯНТАРЬ» — переключатель тёмной/светлой, индикатор
   режима, цветные точки вкладок. Вёрстку app.js не трогает.
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'trebloTheme';

  function apply(t) {
    if (t === 'light') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', 'dark');
  }

  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  /* тёмная по умолчанию; выбор запоминается */
  apply(saved === 'light' ? 'light' : 'dark');

  /* --- кнопка ☀/🌙 --- */
  var btn = document.createElement('button');
  btn.id = 'trebloThemeBtn';
  btn.type = 'button';

  function sync() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    btn.textContent = dark ? '\u2600\uFE0F' : '\uD83C\uDF19';
    btn.title = dark ? 'Светлая тема' : 'Тёмная тема';
    btn.setAttribute('aria-label', btn.title);
  }

  btn.addEventListener('click', function () {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var next = dark ? 'light' : 'dark';
    apply(next);
    try { localStorage.setItem(KEY, next); } catch (e) {}
    sync();
  });

  /* --- индикатор режима (синий/красный) --- */
  var strip = document.createElement('div');
  strip.id = 'trebloModeStrip';

  function mount() {
    if (!document.body) return;
    document.body.appendChild(btn);
    document.body.appendChild(strip);
    sync();
    paintTabs();
  }
  if (document.body) mount();
  else document.addEventListener('DOMContentLoaded', mount);

  setInterval(function () {
    if (!strip.parentNode) return;
    var av = document.querySelector('.mode-seg.mode-on-av');
    strip.classList.toggle('avoid', !!av);
  }, 400);

  /* --- цветные точки вкладок --- */
  var COLORS = [
    ['Жанры', '#4f6ef7'],
    ['Вокал', '#34c07c'],
    ['Продакшн', '#a06ef7'],
    ['Инструменты', '#2fb9a8'],
    ['Настроение', '#f08a3c'],
    ['Эпохи', '#f0a63c'],
    ['Прочее', '#9aa3b5']
  ];

  function paintTabs() {
    var btns = document.querySelectorAll('.tab-btn');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.querySelector('.tab-dot')) continue;
      var txt = (b.textContent || '').trim();
      for (var j = 0; j < COLORS.length; j++) {
        if (txt.indexOf(COLORS[j][0]) !== -1) {
          var d = document.createElement('span');
          d.className = 'tab-dot';
          d.style.background = COLORS[j][1];
          b.insertBefore(d, b.firstChild);
          break;
        }
      }
    }
  }
  setInterval(paintTabs, 800);
})();
