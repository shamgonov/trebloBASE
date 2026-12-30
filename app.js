let all = [];
let selected = [];
let avoid = [];
let avoidMode = false;
let activeTab = -1;
let lastMatches = [];
let curQ = '';
let viewMode = localStorage.getItem('trebloView') || 'tree';
let brMap = {};
const $ = function (id) { return document.getElementById(id); };
const STORE = 'trebloSelected';
const STORE_A = 'trebloAvoid';
const PRESETS = 'trebloPresets';

/* Русско-английский словарь для умного фильтра */
const RU_MAP = {
  'рэп': ['rap', 'hip hop', 'hip-hop', 'rapcore'],
  'хип-хоп': ['hip hop', 'hip-hop', 'rap'],
  'рнб': ['r&b', 'rhythm and blues'],
  'ритм-н-блюз': ['r&b', 'rhythm and blues'],
  'рок': ['rock'], 'поп': ['pop'], 'трэп': ['trap'],
  'драм-н-бейс': ['drum and bass', 'dnb', 'drum&bass'],
  'джаз': ['jazz'], 'блюз': ['blues'], 'метал': ['metal'], 'панк': ['punk'],
  'электро': ['electro', 'electronic'], 'электроника': ['electronic'],
  'техно': ['techno'], 'хаус': ['house'], 'транс': ['trance'],
  'эмбиент': ['ambient'], 'даб': ['dub'], 'дабстеп': ['dubstep'],
  'диско': ['disco'], 'фанк': ['funk'], 'соул': ['soul'], 'регги': ['reggae'],
  'ска': ['ska'], 'кантри': ['country'], 'фолк': ['folk'], 'инди': ['indie'],
  'гранж': ['grunge'], 'готика': ['gothic', 'goth'],
  'психоделия': ['psychedelic'], 'психоделик': ['psychedelic'],
  'латино': ['latin'], 'фламенко': ['flamenco'], 'самба': ['samba'], 'босса': ['bossa'],
  'опера': ['opera'], 'классика': ['classical', 'classic'],
  'оркестр': ['orchestra', 'orchestral'],
  'синтезатор': ['synth', 'synthesizer'], 'синт': ['synth'],
  'гитара': ['guitar'], 'бас': ['bass'], 'ударные': ['drums', 'drum', 'percussion'],
  'скрипка': ['violin'], 'флейта': ['flute'], 'саксофон': ['saxophone', 'sax'],
  'труба': ['trumpet'], 'фортепиано': ['piano'], 'пианино': ['piano'],
  'клавишные': ['keys', 'keyboard'], 'хор': ['choir', 'choral'],
  'вокал': ['vocal', 'vocals'], 'акапелла': ['a cappella', 'acapella'],
  'мужской': ['male'], 'женский': ['female'], 'детский': ['child', 'children'],
  'грустный': ['sad', 'melancholic'], 'веселый': ['happy', 'cheerful', 'upbeat'],
  'мрачный': ['dark', 'gloomy'], 'светлый': ['bright'],
  'спокойный': ['calm', 'peaceful', 'chill'], 'агрессивный': ['aggressive', 'angry'],
  'медленный': ['slow'], 'быстрый': ['fast', 'uptempo'],
  'тихий': ['quiet', 'soft'], 'громкий': ['loud'],
  'любовь': ['love', 'romantic'], 'расставание': ['breakup', 'heartbreak'],
  'зима': ['winter'], 'лето': ['summer'], 'весна': ['spring'], 'осень': ['autumn', 'fall'],
  'ночь': ['night'], 'утро': ['morning'], 'дождь': ['rain'],
  'море': ['sea', 'ocean'], 'город': ['city', 'urban'], 'деревня': ['rural', 'countryside'],
  'ретро': ['retro', 'vintage'], 'танцевальный': ['dance', 'danceable'],
  'клубный': ['club'], 'медитация': ['meditation'],
  'колыбельная': ['lullaby'], 'гимн': ['anthem', 'hymn'], 'марш': ['march'],
  'атмосферный': ['atmospheric'], 'эпический': ['epic'],
  'меланхолия': ['melancholy', 'melancholic'],
  'ностальгия': ['nostalgic'], 'энергичный': ['energetic'],
  'мечтательный': ['dreamy'], 'тревожный': ['tense', 'anxious'],
  'романтика': ['romantic'], 'праздник': ['party', 'festive', 'celebration'],
  'свадьба': ['wedding'], 'путешествие': ['travel', 'journey', 'road trip'],
  'космос': ['space', 'cosmic'], 'дружба': ['friendship'],
  'закат': ['sunset', 'dusk'], 'рассвет': ['dawn', 'sunrise']
};

function variants(word) {
  const w = word.toLowerCase();
  const v = [w];
  if (RU_MAP[w]) for (const x of RU_MAP[w]) v.push(x);
  return v;
}

function smartMatch(q, tag, ctx) {
  const words = q.split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  return words.every(function (w) {
    const vs = variants(w);
    const t = tag.toLowerCase();
    const c = ctx.toLowerCase();
    return vs.some(function (x) { return t.indexOf(x) !== -1; })
      || w.length > 2 && c.indexOf(w) !== -1;
  });
}

function el(tag, cls, text) {
  const d = document.createElement(tag);
  if (cls) d.className = cls;
  if (text) d.textContent = text;
  return d;
}

const TABS = [
  { name: 'Жанры', branches: ['Pop', 'Rock', 'Hip-Hop/Rap', 'Electronic', 'Metal', 'Punk', 'Reggae/Ska', 'Jazz', 'Blues', 'R&B/Soul/Funk', 'Country/Folk', 'Latin', 'World/Ethnic', 'Classical', 'Gospel/Religious', 'Soundtrack/Game', 'Жанры и стили'] },
  { name: 'Вокал', branches: ['Вокал', 'Темы и лирика'] },
  { name: 'Продакшн', branches: ['Продакшн', 'Темп и ритм', 'Формат и контекст'] },
  { name: 'Инструменты', branches: ['Инструменты'] },
  { name: 'Настроение', branches: ['Настроение/атмосфера'] },
  { name: 'Эпохи', branches: ['Эпохи', 'География и языки'] },
  { name: 'Прочее', branches: ['Прочее'] }
];
const tabOf = {};
TABS.forEach(function (t, i) { t.branches.forEach(function (b) { tabOf[b] = i; }); });

/* ---------- Видимость элемента при текущем фильтре и вкладке ---------- */
function visible(it) {
  if (activeTab !== -1 && TABS[activeTab].branches.indexOf(it.br) === -1) return false;
  if (!curQ) return activeTab !== -1;
  return smartMatch(curQ, it.o, it.br + ' ' + it.sub);
}

function makeCard(it) {
  const c = el('div', 'card', it.o);
  c.setAttribute('data-tag', it.o);
  c.classList.toggle('selected', selected.indexOf(it.o) >= 0);
  c.classList.toggle('avoid', avoid.indexOf(it.o) >= 0);
  it.card = c;
  c.onclick = function () { toggle(it.o, c); };
  return c;
}

function groupsOf() {
  const g = {};
  all.forEach(function (it) {
    if (visible(it)) { if (!g[it.br]) g[it.br] = []; g[it.br].push(it); }
  });
  return g;
}

/* ---------- Режим: дерево ---------- */
function renderTree(tree) {
  brMap = {};
  const g = groupsOf();
  Object.keys(g).forEach(function (brName) {
    const wrap = el('div', 'branch-wrap');
    const bh = el('div', 'node-head', brName);
    const bb = el('div', 'node-body collapsed');
    bh.onclick = function () { bb.classList.toggle('collapsed'); };
    const subs = {};
    g[brName].forEach(function (it) { if (!subs[it.sub]) subs[it.sub] = []; subs[it.sub].push(it); });
    Object.keys(subs).forEach(function (subName) {
      const sw = el('div');
      const sh = el('div', 'node-head sub-head', subName);
      const sb = el('div', 'node-body collapsed');
      sh.onclick = function () { sb.classList.toggle('collapsed'); };
      subs[subName].forEach(function (it) { sb.appendChild(makeCard(it)); });
      sw.appendChild(sh);
      sw.appendChild(sb);
      bb.appendChild(sw);
    });
    wrap.appendChild(bh);
    wrap.appendChild(bb);
    tree.appendChild(wrap);
    brMap[brName] = { wrap: wrap, body: bb };
    if (curQ) bb.classList.remove('collapsed');
  });
}

/* ---------- Режим: список ---------- */
function renderList(tree) {
  const g = groupsOf();
  Object.keys(g).forEach(function (brName) {
    tree.appendChild(el('div', 'list-group-head', brName));
    g[brName].forEach(function (it) {
      const row = el('div', 'list-row');
      row.setAttribute('data-tag', it.o);
      row.appendChild(el('span', null, it.o));
      row.appendChild(el('span', 'list-path', it.br + ' > ' + it.sub));
      row.classList.toggle('selected', selected.indexOf(it.o) >= 0);
      row.classList.toggle('avoid', avoid.indexOf(it.o) >= 0);
      it.card = row;
      row.onclick = function () { toggle(it.o, row); };
      tree.appendChild(row);
    });
  });
}

/* ---------- Режим: плитки ---------- */
function renderTiles(tree) {
  const g = groupsOf();
  Object.keys(g).forEach(function (brName) {
    tree.appendChild(el('div', 'list-group-head', brName));
    const grid = el('div', 'tiles-grid');
    g[brName].forEach(function (it) {
      const t = el('div', 'tile');
      t.setAttribute('data-tag', it.o);
      t.appendChild(el('div', 'tile-name', it.o));
      t.appendChild(el('div', 'tile-path', it.br + ' > ' + it.sub));
      t.classList.toggle('selected', selected.indexOf(it.o) >= 0);
      t.classList.toggle('avoid', avoid.indexOf(it.o) >= 0);
      it.card = t;
      t.onclick = function () { toggle(it.o, t); };
      grid.appendChild(t);
    });
    tree.appendChild(grid);
  });
}

/* ---------- Общий рендер ---------- */
function render() {
  const tree = $('tagTree');
  tree.textContent = '';
  lastMatches = [];
  all.forEach(function (it) { it.card = null; });
  if (curQ) all.forEach(function (it) {
    if (smartMatch(curQ, it.o, it.br + ' ' + it.sub))
      lastMatches.push({ name: it.o, br: it.br, sub: it.sub, note: it.note });
  });
  if (!curQ && activeTab === -1) {
    tree.appendChild(el('div', 'tabs-hint', 'Выбери вкладку сверху — раскроется её каталог. Поиск — строка над переключателем режима.'));
  } else if (viewMode === 'tree') renderTree(tree);
  else if (viewMode === 'list') renderList(tree);
  else renderTiles(tree);
  updateFoundBtn();
}

function updateFoundBtn() {
  const b = $('foundModalBtn');
  const c = $('foundCount');
  if (curQ) {
    b.disabled = lastMatches.length === 0;
    c.textContent = lastMatches.length ? String(lastMatches.length) : '';
    b.title = 'Найденные (' + lastMatches.length + ') — в окно';
  } else {
    b.disabled = true;
    c.textContent = '';
    b.title = 'Найденные — в окно';
  }
}

function applyFilter(raw) { curQ = (raw || '').trim(); render(); }

function activateTab(i) {
  const btns = document.querySelectorAll('.tab-btn');
  if (activeTab === i) {
    btns[i].classList.remove('active');
    activeTab = -1;
    render();
    return;
  }
  btns.forEach(function (b) { b.classList.remove('active'); });
  btns[i].classList.add('active');
  activeTab = i;
  render();
}

function setView(m) {
  viewMode = m;
  localStorage.setItem('trebloView', m);
  const ids = { tree: 'viewTree', list: 'viewList', tiles: 'viewTiles' };
  Object.keys(ids).forEach(function (k) { $(ids[k]).classList.toggle('active', k === m); });
  $('expandAll').disabled = m !== 'tree';
  $('collapseAll').disabled = m !== 'tree';
  render();
}

function toggle(o, card) {
  if (avoidMode) {
    const i = avoid.indexOf(o);
    if (i >= 0) { avoid.splice(i, 1); card.classList.remove('avoid'); }
    else { avoid.push(o); card.classList.add('avoid'); }
  } else {
    const i = selected.indexOf(o);
    if (i >= 0) { selected.splice(i, 1); card.classList.remove('selected'); }
    else { selected.push(o); card.classList.add('selected'); }
  }
  persistAndRefresh();
}

function persistAndRefresh() {
  localStorage.setItem(STORE, JSON.stringify(selected));
  localStorage.setItem(STORE_A, JSON.stringify(avoid));
  document.dispatchEvent(new CustomEvent('treblo:selection', { detail: selected.slice() }));
  paint();
  refreshPanel();
}

function applyExternal(list) {
  selected = (list || []).slice();
  paint();
  refreshPanel();
}

function applyAvoid(list) {
  avoid = (list || []).slice();
  paint();
  refreshPanel();
}

function paint() {
  const s = new Set(selected);
  const a = new Set(avoid);
  all.forEach(function (it) {
    if (!it.card) return;
    it.card.classList.toggle('selected', s.has(it.o));
    it.card.classList.toggle('avoid', a.has(it.o));
  });
}

document.addEventListener('treblo:selection', function (e) { applyExternal(e.detail); });

function removeFrom(name) {
  let i = selected.indexOf(name);
  if (i >= 0) { selected.splice(i, 1); persistAndRefresh(); return; }
  i = avoid.indexOf(name);
  if (i >= 0) { avoid.splice(i, 1); persistAndRefresh(); }
}

function renderChips(box, list, cls) {
  box.textContent = '';
  if (!list.length) { box.textContent = 'Нет тегов'; return; }
  list.forEach(function (name) {
    const chip = el('span', 'tag-chip' + (cls ? ' ' + cls : ''));
    chip.setAttribute('data-tag', name);
    chip.appendChild(el('span', null, name));
    const x = el('button', 'chip-x', '×');
    x.title = 'Убрать тег';
    x.onclick = function () { removeFrom(name); };
    chip.appendChild(x);
    box.appendChild(chip);
  });
}

function refreshPanel() {
  renderChips($('selectedList'), selected);
  renderChips($('avoidList'), avoid, 'avoid-chip');
  $('selCount').textContent = selected.length;
  $('avCount').textContent = avoid.length;
  $('copyBtn').disabled = selected.length === 0;
  $('selWinBtn').disabled = selected.length === 0;
  $('clearSelBtn').disabled = selected.length === 0;
  $('copyAvoidBtn').disabled = avoid.length === 0;
  $('avWinBtn').disabled = avoid.length === 0;
  $('clearAvBtn').disabled = avoid.length === 0;
  if (window.TrebloTray) window.TrebloTray.update(selected.length, avoid.length);
  const last = selected[selected.length - 1];
  const item = all.find(function (x) { return x.o === last; });
  if (item) {
    $('tagDesc').textContent = (item.t ? item.t + ' | ' : '') + item.br + ' > ' + item.sub;
    $('tagNote').textContent = (window.TAG_DESCRIPTIONS && TAG_DESCRIPTIONS[item.o]) || item.note || 'Описание пока не заполнено.';
  } else {
    $('tagDesc').textContent = 'Выберите тег, чтобы увидеть описание';
    $('tagNote').textContent = '';
  }
}

/* ---------- Переключатель режима ---------- */
$('modeAdd').onclick = function () { setMode(false); };
$('modeAvoid').onclick = function () { setMode(true); };

function setMode(av) {
  avoidMode = av;
  $('modeAdd').classList.toggle('mode-on', !av);
  $('modeAdd').textContent = av ? '＋ Добавление' : '＋ Добавление — активен';
  $('modeAvoid').classList.toggle('mode-on-av', av);
  $('modeAvoid').textContent = av ? '− Исключение — активен' : '− Исключение';
}

/* ---------- Избранные подборки ---------- */
function readPresets() {
  try { return JSON.parse(localStorage.getItem(PRESETS) || '{}'); }
  catch (e) { return {}; }
}
function writePresets(p) { localStorage.setItem(PRESETS, JSON.stringify(p)); }

function refreshPresetsSelect() {
  const sel = $('presetSelect');
  const cur = sel.value;
  sel.textContent = '';
  const p = readPresets();
  const names = Object.keys(p).sort();
  const opt0 = el('option', null, names.length ? '— выбери подборку —' : 'Пока нет сохранённых');
  opt0.value = '';
  sel.appendChild(opt0);
  names.forEach(function (n) {
    const o = el('option', null, n + ' (+' + p[n].sel.length + ' / −' + p[n].av.length + ')');
    o.value = n;
    sel.appendChild(o);
  });
  if (cur && p[cur]) sel.value = cur;
}

$('presetLoad').onclick = function () {
  const n = $('presetSelect').value;
  if (!n) return;
  const p = readPresets()[n];
  if (!p) return;
  const known = all.map(function (x) { return x.o; });
  const keep = function (arr) { return (arr || []).filter(function (n) { return known.indexOf(n) >= 0; }); };
  const skipped = ((p.sel || []).length - keep(p.sel).length) + ((p.av || []).length - keep(p.av).length);
  selected = keep(p.sel);
  avoid = keep(p.av);
  persistAndRefresh();
  if (skipped > 0) alert('Пропущено тегов, которых нет в каталоге: ' + skipped + '.');
};
$('presetSave').onclick = function () {
  if (!selected.length && !avoid.length) { alert('Сначала набери теги.'); return; }
  const name = prompt('Имя подборки:');
  if (!name) return;
  const p = readPresets();
  p[name] = { sel: selected.slice(), av: avoid.slice(), ts: Date.now() };
  writePresets(p);
  refreshPresetsSelect();
  $('presetSelect').value = name;
};
$('presetDelete').onclick = function () {
  const n = $('presetSelect').value;
  if (!n) return;
  if (!confirm('Удалить подборку "' + n + '"?')) return;
  const p = readPresets();
  delete p[n];
  writePresets(p);
  refreshPresetsSelect();
};

/* ---------- Экспорт и импорт подборок ---------- */
$('presetExport').onclick = function () {
  const p = readPresets();
  if (!Object.keys(p).length) { alert('Подборок пока нет — нечего экспортировать.'); return; }
  const payload = { app: 'treblo-presets', version: 1, saved: new Date().toISOString(), presets: p };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'treblo-presets-' + new Date().toISOString().slice(0, 10) + '.json';
  a.click();
  URL.revokeObjectURL(a.href);
};

$('presetImport').onclick = function () { $('presetFile').click(); };

$('presetFile').addEventListener('change', function () {
  const file = this.files[0];
  this.value = '';
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function () {
    let data;
    try { data = JSON.parse(reader.result); }
    catch (e) { alert('Это не JSON-файл.'); return; }
    const inc = data && data.presets;
    if (!inc || typeof inc !== 'object') { alert('В файле нет поля presets — это не файл подборок Treblo.'); return; }
    const names = Object.keys(inc).filter(function (k) {
      return inc[k] && Array.isArray(inc[k].sel) && Array.isArray(inc[k].av);
    });
    if (!names.length) { alert('Подходящих подборок в файле не найдено.'); return; }
    if (!confirm('Файл: ' + file.name + '\nПодборок: ' + names.length + '. Добавить? Одноимённые будут заменены.')) return;
    const p = readPresets();
    names.forEach(function (n) { p[n] = inc[n]; });
    writePresets(p);
    refreshPresetsSelect();
    alert('Добавлено подборок: ' + names.length + '.');
  };
  reader.readAsText(file, 'utf-8');
});

/* ---------- Поделиться текстом подборки ---------- */
function buildShare() {
  const lines = ['TREBLO-SHARE v1'];
  if (selected.length) lines.push('Style: ' + selected.join(', '));
  if (avoid.length) lines.push('Avoid: ' + avoid.join(', '));
  return lines.join('\n');
}

function applyShare(sel, av) {
  const known = all.map(function (x) { return x.o; });
  const keep = function (arr) { return arr.filter(function (n) { return known.indexOf(n) >= 0; }); };
  const kSel = keep(sel), kAv = keep(av);
  const skip = (sel.length - kSel.length) + (av.length - kAv.length);
  const msg = 'Добавить: ' + kSel.length + ', исключить: ' + kAv.length
    + (skip ? ', неизвестных тегов будет пропущено: ' + skip : '')
    + '. Заменить текущие панели?';
  if (!confirm(msg)) return;
  selected = kSel;
  avoid = kAv;
  persistAndRefresh();
}

function shareToArr(s) {
  return s ? s.split(/[|,]/).map(function (x) { return x.trim(); }).filter(Boolean) : [];
}

function parseShare(text) {
  if (!text) return null;
  const mP = text.match(/^(?:\+\s*:|style\s*:)\s*(.*)$/im);
  const mM = text.match(/^(?:-\s*:|avoid\s*:)\s*(.*)$/im);
  if (!mP && !mM) return null;
  return { sel: shareToArr(mP && mP[1]), av: shareToArr(mM && mM[1]) };
}

function pasteDialog(prefill, cb) {
  const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;z-index:9999;';
  const box = document.createElement('div');
  box.style.cssText = 'background:#fff;border-radius:12px;padding:16px;width:540px;max-width:92vw;box-shadow:0 8px 30px rgba(0,0,0,.25);';
  const h = document.createElement('div');
  h.textContent = 'Вставь текст подборки (TREBLO-SHARE)';
  h.style.cssText = 'font-weight:700;margin-bottom:8px;';
  const ta = document.createElement('textarea');
  ta.value = prefill || '';
  ta.placeholder = 'Style: тег1, тег2\nAvoid: тег3';
  ta.style.cssText = 'width:100%;height:150px;font-family:monospace;font-size:13px;border:1px solid #d1d5db;border-radius:8px;padding:8px;box-sizing:border-box;';
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;margin-top:10px;';
  const ok = document.createElement('button');
  ok.textContent = 'Применить';
  ok.className = 'btn small';
  const cx = document.createElement('button');
  cx.textContent = 'Отмена';
  cx.className = 'btn small ghost';
  ok.onclick = function () { const v = ta.value; ov.remove(); cb(v); };
  cx.onclick = function () { ov.remove(); };
  row.appendChild(cx);
  row.appendChild(ok);
  box.appendChild(h);
  box.appendChild(ta);
  box.appendChild(row);
  ov.appendChild(box);
  document.body.appendChild(ov);
  ta.focus();
}

function copyToClipboard(text, btn) {
  const okMsg = function () {
    if (!btn) return;
    const old = btn.textContent;
    btn.textContent = 'Скопировано!';
    setTimeout(function () { btn.textContent = old; }, 1500);
  };
  const fallback = function () {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    okMsg();
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(okMsg).catch(fallback);
  } else fallback();
}

function shareDialog() {
  const ov = document.createElement('div');
  ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;z-index:9999;';
  const box = document.createElement('div');
  box.style.cssText = 'background:#fff;border-radius:12px;padding:16px;width:540px;max-width:92vw;box-shadow:0 8px 30px rgba(0,0,0,.25);';
  const h = document.createElement('div');
  h.textContent = 'Поделиться подборкой';
  h.style.cssText = 'font-weight:700;margin-bottom:10px;';
  box.appendChild(h);

  function makeSection(label, list) {
    if (!list.length) return;
    const row = document.createElement('div');
    row.style.cssText = 'margin-bottom:12px;';
    const lab = document.createElement('div');
    lab.textContent = label;
    lab.style.cssText = 'font-weight:600;margin-bottom:4px;font-size:13px;';
    const ta = document.createElement('textarea');
    ta.value = list.join(', ');
    ta.readOnly = true;
    ta.style.cssText = 'width:100%;height:56px;font-family:monospace;font-size:13px;border:1px solid #d1d5db;border-radius:8px;padding:8px;box-sizing:border-box;resize:vertical;';
    const cp = document.createElement('button');
    cp.className = 'btn small';
    cp.textContent = 'Копировать';
    cp.onclick = function () { copyToClipboard(ta.value, cp); };
    const right = document.createElement('div');
    right.style.cssText = 'display:flex;justify-content:flex-end;margin-top:6px;';
    right.appendChild(cp);
    row.appendChild(lab);
    row.appendChild(ta);
    row.appendChild(right);
    box.appendChild(row);
  }

  makeSection('Style (добавление)', selected);
  makeSection('Avoid (исключение)', avoid);

  const allBtn = document.createElement('button');
  allBtn.className = 'btn small';
  allBtn.textContent = 'Копировать всё (Style + Avoid)';
  allBtn.onclick = function () { copyToClipboard(buildShare(), allBtn); };

  const closeBtn = document.createElement('button');
  closeBtn.className = 'btn small ghost';
  closeBtn.textContent = 'Закрыть';
  closeBtn.onclick = function () { ov.remove(); };

  const foot = document.createElement('div');
  foot.style.cssText = 'display:flex;gap:8px;justify-content:space-between;margin-top:6px;';
  foot.appendChild(allBtn);
  foot.appendChild(closeBtn);
  box.appendChild(foot);

  ov.appendChild(box);
  document.body.appendChild(ov);
}

$('shareCopyBtn').onclick = function () {
  if (!selected.length && !avoid.length) { alert('Панели пустые — делиться нечем.'); return; }
  shareDialog();
};

$('sharePasteBtn').onclick = function () {
  const handle = function (txt) {
    const parsed = parseShare(txt);
    if (!parsed) {
      if (txt && txt.indexOf(',') !== -1) { applyShare(shareToArr(txt), []); return; }
      pasteDialog(txt, function (v) { const p = parseShare(v); if (p) applyShare(p.sel, p.av); });
      return;
    }
    applyShare(parsed.sel, parsed.av);
  };
  if (navigator.clipboard && navigator.clipboard.readText) {
    navigator.clipboard.readText().then(handle).catch(function () { pasteDialog('', handle); });
  } else {
    pasteDialog('', handle);
  }
};

/* ---------- Кнопки панелей ---------- */
$('copyBtn').onclick = function () {
  navigator.clipboard.writeText(selected.join(', ')).then(function () {
    const b = $('copyBtn');
    const old = b.textContent;
    b.textContent = 'Скопировано!';
    setTimeout(function () { b.textContent = old; }, 1500);
  });
};
$('copyAvoidBtn').onclick = function () {
  navigator.clipboard.writeText(avoid.join(', ')).then(function () {
    const b = $('copyAvoidBtn');
    const old = b.textContent;
    b.textContent = 'Скопировано!';
    setTimeout(function () { b.textContent = old; }, 1500);
  });
};
$('selWinBtn').onclick = function () {
  if (window.TrebloModal) window.TrebloModal.showSelected();
  else alert('Модалка не загрузилась — Ctrl+F5.');
};
$('avWinBtn').onclick = function () {
  if (window.TrebloModal) window.TrebloModal.showAvoid();
  else alert('Модалка не загрузилась — Ctrl+F5.');
};
$('clearSelBtn').onclick = function () { selected = []; persistAndRefresh(); };
$('clearAvBtn').onclick = function () { avoid = []; persistAndRefresh(); };
$('foundModalBtn').onclick = function () {
  if (window.TrebloModal) window.TrebloModal.showList(lastMatches);
  else alert('Модалка не загрузилась — Ctrl+F5.');
};

/* ---------- Тулбар: иконки и режимы просмотра ---------- */
$('viewTree').onclick = function () { setView('tree'); };
$('viewList').onclick = function () { setView('list'); };
$('viewTiles').onclick = function () { setView('tiles'); };

$('expandAll').onclick = function () {
  Object.keys(brMap).forEach(function (n) {
    brMap[n].wrap.style.display = '';
    brMap[n].body.classList.remove('collapsed');
  });
};
$('collapseAll').onclick = function () {
  document.querySelectorAll('#tagTree .node-body').forEach(function (x) { x.classList.add('collapsed'); });
};

document.addEventListener('input', function (e) {
  if (e.target && e.target.id === 'tsSearch') applyFilter(e.target.value);
});

/* ---------- Мобильное меню подборок ---------- */
(function () {
  const mq = window.matchMedia('(max-width: 900px)');
  const bar = document.querySelector('.presets-bar');
  if (!bar || document.getElementById('presetsMenuBtn')) return;
  const btn = document.createElement('button');
  btn.id = 'presetsMenuBtn';
  btn.type = 'button';
  btn.className = 'btn small ghost presets-menu-btn';
  btn.textContent = 'Подборки ▾';
  bar.parentNode.insertBefore(btn, bar);
  function closeMenu() { bar.classList.remove('open'); btn.textContent = 'Подборки ▾'; }
  btn.addEventListener('click', function () {
    const willOpen = !bar.classList.contains('open');
    bar.classList.toggle('open', willOpen);
    btn.textContent = willOpen ? 'Подборки ▴' : 'Подборки ▾';
  });
  bar.addEventListener('click', function (e) {
    if (mq.matches && e.target.closest('button')) closeMenu();
  });
  if (mq.addEventListener) mq.addEventListener('change', function (ev) { if (!ev.matches) closeMenu(); });
})();

/* ---------- Мобильный трей панелей ---------- */
(function () {
  const mq = window.matchMedia('(max-width: 900px)');
  if (document.getElementById('trayDock')) return;
  const dock = document.createElement('div');
  dock.id = 'trayDock';
  dock.hidden = !mq.matches;
  dock.innerHTML =
    '<div id="traySheet" hidden>' +
      '<div class="tray-nav">' +
        '<button type="button" data-go="cat">↑ Каталог</button>' +
        '<button type="button" data-go="det">Детали тега</button>' +
        '<button type="button" data-go="sel">Выбрано: 0</button>' +
        '<button type="button" data-go="av">Исключить: 0</button>' +
      '</div>' +
      '<div class="tray-actions">' +
        '<button type="button" id="trayCopyAll" class="btn small">Копировать всё</button>' +
      '</div>' +
    '</div>' +
    '<button id="trayHandle" type="button">☰ Панели</button>';
  document.body.appendChild(dock);

  const sheet = dock.querySelector('#traySheet');
  const handle = dock.querySelector('#trayHandle');
  let open = false;
  let nSel = 0, nAv = 0;

  function handleBase() {
    let t = '☰ Панели';
    if (nSel) t += ' · выбр. ' + nSel;
    if (nAv) t += ' · искл. ' + nAv;
    return t;
  }
  function setOpen(v) {
    open = v;
    sheet.hidden = !v;
    handle.textContent = v ? '× Свернуть' : handleBase();
  }
  function update(s, a) {
    nSel = s; nAv = a;
    if (!open) handle.textContent = handleBase();
    sheet.querySelector('[data-go="sel"]').textContent = 'Выбрано: ' + nSel;
    sheet.querySelector('[data-go="av"]').textContent = 'Исключить: ' + nAv;
  }
  function go(key) {
    const map = {
      cat: document.getElementById('treePanel'),
      det: document.getElementById('tagDetails'),
      sel: document.getElementById('selPanel'),
      av: document.getElementById('avoidPanel')
    };
    const t = map[key];
    if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setOpen(false);
  }
  handle.addEventListener('click', function () { setOpen(!open); });
  sheet.addEventListener('click', function (e) {
    const b = e.target.closest('[data-go]');
    if (b) go(b.getAttribute('data-go'));
  });
  const copyAll = dock.querySelector('#trayCopyAll');
  copyAll.addEventListener('click', function () {
    copyToClipboard(buildShare(), copyAll);
    setOpen(false);
  });
  document.addEventListener('pointerdown', function (e) {
    if (open && !e.target.closest('#trayDock')) setOpen(false);
  });
  if (mq.addEventListener) mq.addEventListener('change', function (ev) {
    dock.hidden = !ev.matches;
    if (!ev.matches) setOpen(false);
  });
  window.TrebloTray = { update: update };
})();

load();

async function load() {
  try {
    const data = await (await fetch('data.json', { cache: 'no-store' })).json();

    TABS.forEach(function (tab, i) {
      const b = el('button', 'tab-btn', tab.name);
      b.onclick = function () { activateTab(i); };
      $('tabsBar').appendChild(b);
    });

    data.branches.forEach(function (br) {
      br.subs.forEach(function (sub) {
        sub.tags.forEach(function (t) {
          all.push({ o: t.o, t: t.t, br: br.name, sub: sub.name, note: t.note, card: null });
        });
      });
    });

    applyAvoid(JSON.parse(localStorage.getItem(STORE_A) || '[]'));
    applyExternal(JSON.parse(localStorage.getItem(STORE) || '[]'));
    setView(viewMode);
    refreshPresetsSelect();
  } catch (e) {
    console.error(e);
    $('tagDesc').textContent = 'Ошибка загрузки data.json: ' + e.message;
  }
}

/* ---------- Подсказка: наведение на компе, тап на телефоне ---------- */
(function () {
  const tip = document.createElement('div');
  tip.className = 'tag-tooltip';
  tip.hidden = true;
  document.body.appendChild(tip);

  const coarse = window.matchMedia('(hover: none)').matches;
  let tipFor = null;

  function hide() { tip.hidden = true; tipFor = null; }

  function showFor(node) {
    const desc = window.TAG_DESCRIPTIONS && TAG_DESCRIPTIONS[node.getAttribute('data-tag')];
    if (!desc) { hide(); return; }
    tip.textContent = desc;
    tip.hidden = false;
    const r = node.getBoundingClientRect();
    const top = r.top > tip.offsetHeight + 12 ? r.top + window.scrollY - tip.offsetHeight - 8 : r.bottom + window.scrollY + 8;
    tip.style.top = top + 'px';
    tip.style.left = Math.max(8, Math.min(r.left + window.scrollX, window.innerWidth - tip.offsetWidth - 8)) + 'px';
  }

  if (coarse) {
    document.addEventListener('click', function (e) {
      if (e.target.closest('.chip-x')) { hide(); return; }
      const elx = e.target.closest('[data-tag]');
      if (!elx) { hide(); return; }
      if (tipFor === elx) { hide(); return; }
      tipFor = elx;
      showFor(elx);
    });
  } else {
    document.addEventListener('mouseover', function (e) {
      if (e.target.closest('.chip-x')) { hide(); return; }
      const elx = e.target.closest('[data-tag]');
      if (!elx) { return; }
      showFor(elx);
    });
    document.addEventListener('mouseout', function (e) {
      if (e.target.closest('[data-tag]')) hide();
    });
  }
  window.addEventListener('scroll', hide, true);
})();
