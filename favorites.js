/* Избранные теги: звёзды на карточках + вкладка «★ Избранные» (favorites) */
(function () {
  var KEY = 'trebloFavorites';
  var favs = [];
  try { favs = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { favs = []; }

  function save() { localStorage.setItem(KEY, JSON.stringify(favs)); }
  function isFav(n) { return favs.indexOf(n) >= 0; }
  function isSelected(n) {
    try { return typeof selected !== 'undefined' && selected.indexOf(n) >= 0; } catch (e) { return false; }
  }

  var panel = document.createElement('div');
  panel.className = 'fav-panel';
  panel.hidden = true;
  panel.innerHTML =
    '<div class="fav-head"><span class="fav-title">\u2605 Избранные <span class="fav-count" id="favCount">0</span></span>' +
    '<button type="button" class="fav-clear" id="favClear" title="Убрать все избранные">Очистить</button></div>' +
    '<div class="fav-chips" id="favChips"></div>';

  var tree = document.getElementById('tagTree');
  if (tree && tree.parentNode) tree.parentNode.insertBefore(panel, tree);

  var favTab = null;

  function ensureTab() {
    var bar = document.getElementById('tabsBar');
    if (!bar) return;
    if (bar.querySelector('.fav-tab')) { favTab = bar.querySelector('.fav-tab'); return; }
    favTab = document.createElement('button');
    favTab.type = 'button';
    favTab.className = 'tab-btn fav-tab';
    updateTabLabel();
    favTab.addEventListener('click', function (e) {
      e.stopPropagation();
      showFav(true);
    });
    bar.appendChild(favTab);
  }

  function updateTabLabel() {
    if (favTab) favTab.textContent = '\u2605 Избранные' + (favs.length ? ' (' + favs.length + ')' : '');
  }

  function showFav(on) {
    if (favTab) favTab.classList.toggle('active', on);
    panel.hidden = !on;
    if (tree) tree.hidden = on;
    if (on) renderPanel();
  }

  /* клик по обычной вкладке категории закрывает избранное */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.tab-btn');
    if (!b || b === favTab) return;
    showFav(false);
  });

  function renderPanel() {
    var box = panel.querySelector('#favChips');
    box.textContent = '';
    panel.querySelector('#favCount').textContent = favs.length;
    panel.querySelector('#favClear').disabled = favs.length === 0;
    if (!favs.length) {
      var empty = document.createElement('div');
      empty.className = 'fav-empty';
      empty.textContent = 'Пока пусто. Жми \u2605 на карточках тегов — они соберутся здесь.';
      box.appendChild(empty);
      return;
    }
    favs.forEach(function (name) {
      var chip = document.createElement('span');
      chip.className = 'fav-chip' + (isSelected(name) ? ' fav-on' : '');
      var label = document.createElement('span');
      label.className = 'fav-chip-name';
      label.textContent = name;
      chip.appendChild(label);
      chip.addEventListener('click', function () { quickToggle(name, chip); });
      var x = document.createElement('button');
      x.type = 'button';
      x.className = 'chip-x';
      x.textContent = '\u00d7';
      x.title = 'Убрать из избранных';
      x.addEventListener('click', function (e) {
        e.stopPropagation();
        var i = favs.indexOf(name);
        if (i >= 0) favs.splice(i, 1);
        save();
        syncStars(name);
        updateTabLabel();
        renderPanel();
      });
      chip.appendChild(x);
      box.appendChild(chip);
    });
  }

  function quickToggle(name, chip) {
    if (typeof toggle === 'function') {
      var tmp = document.createElement('div');
      toggle(name, tmp);
    }
    if (chip) chip.classList.toggle('fav-on', isSelected(name));
  }

  panel.querySelector('#favClear').addEventListener('click', function () {
    favs = [];
    save();
    document.querySelectorAll('#tagTree .fav-star').forEach(function (s) { s.classList.remove('faved'); });
    updateTabLabel();
    renderPanel();
  });

  function addStar(card) {
    if (card.querySelector('.fav-star')) return;
    var name = card.getAttribute('data-tag');
    if (!name) return;
    var s = document.createElement('button');
    s.type = 'button';
    s.className = 'fav-star' + (isFav(name) ? ' faved' : '');
    s.textContent = '\u2605';
    s.title = 'В избранное';
    s.setAttribute('aria-label', 'В избранное: ' + name);
    s.addEventListener('click', function (e) {
      e.stopPropagation();
      e.preventDefault();
      flipFav(name, s);
    });
    s.addEventListener('mouseover', function (e) { e.stopPropagation(); });
    card.appendChild(s);
  }

  function syncStars(name) {
    var st = isFav(name);
    document.querySelectorAll('#tagTree [data-tag]').forEach(function (c) {
      if (c.getAttribute('data-tag') !== name) return;
      var s = c.querySelector('.fav-star');
      if (s) s.classList.toggle('faved', st);
    });
  }

  function flipFav(name, star) {
    var i = favs.indexOf(name);
    if (i >= 0) favs.splice(i, 1); else favs.push(name);
    save();
    if (star) star.classList.toggle('faved', isFav(name));
    syncStars(name);
    updateTabLabel();
    if (!panel.hidden) renderPanel();
  }

  function decorateAll() {
    document.querySelectorAll('#tagTree [data-tag]').forEach(addStar);
  }

  decorateAll();
  ensureTab();

  if (tree) {
    var mo = new MutationObserver(decorateAll);
    mo.observe(tree, { childList: true, subtree: true });
  }
  var tbar = document.getElementById('tabsBar');
  if (tbar) {
    var tmo = new MutationObserver(ensureTab);
    tmo.observe(tbar, { childList: true });
  }
})();