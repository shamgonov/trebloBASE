/* Избранные теги: звёздочки на карточках + панель быстрого доступа (favorites) */
(function () {
  var KEY = 'trebloFavorites';
  var favs = [];
  try { favs = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { favs = []; }

  function save() { localStorage.setItem(KEY, JSON.stringify(favs)); }
  function isFav(n) { return favs.indexOf(n) >= 0; }
  function isSelected(n) {
    try { return typeof selected !== 'undefined' && selected.indexOf(n) >= 0; } catch (e) { return false; }
  }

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
    /* не даём тултипу всплывать при наведении на звезду */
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
    renderPanel();
  }

  /* панель избранных перед каталогом */
  var panel = document.createElement('div');
  panel.className = 'fav-panel';
  panel.hidden = true;
  panel.innerHTML =
    '<div class="fav-head"><span class="fav-title">\u2605 Избранные <span class="fav-count" id="favCount">0</span></span>' +
    '<button type="button" class="fav-clear" id="favClear" title="Убрать все избранные">Очистить</button></div>' +
    '<div class="fav-chips" id="favChips"></div>';

  function renderPanel() {
    var box = panel.querySelector('#favChips');
    box.textContent = '';
    panel.querySelector('#favCount').textContent = favs.length;
    panel.querySelector('#favClear').disabled = favs.length === 0;
    panel.hidden = favs.length === 0;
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
        renderPanel();
      });
      chip.appendChild(x);
      box.appendChild(chip);
    });
  }

  /* быстрое добавление: через родной toggle(),paint() сам перекрасит карточки */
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
    renderPanel();
  });

  var tree = document.getElementById('tagTree');
  if (tree && tree.parentNode) tree.parentNode.insertBefore(panel, tree);
  renderPanel();

  /* звёздочки на всех карточках, включая будущие перерендеры */
  function decorateAll() {
    document.querySelectorAll('#tagTree [data-tag]').forEach(addStar);
  }
  decorateAll();
  if (tree) {
    var mo = new MutationObserver(decorateAll);
    mo.observe(tree, { childList: true, subtree: true });
  }
})();