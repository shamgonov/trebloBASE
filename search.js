/* Treblo Search — поисковые окна поверх каталога */
(async function () {
  const data = await (await fetch('data.json', { cache: 'no-store' })).json();

  /* --- индекс тегов --- */
  const index = [];
  for (const br of data.branches || [])
    for (const sub of br.subs || [])
      for (const t of sub.tags || []) {
        const name = typeof t === 'string' ? t : (t.o ?? t.name ?? '');
        const desc = typeof t === 'string' ? '' : (t.desc ?? sub.desc ?? '');
        index.push({ name: String(name), branch: br.name, sub: sub.name, desc: String(desc) });
      }

  /* --- поиск: транслит + словарь частых соответствий --- */
  const CYR = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya' };
  const SYN = {
    'рэп':['rap','hip-hop','hiphop'], 'хип-хоп':['rap','hip-hop','hiphop'],
    'рок':['rock'], 'метал':['metal'], 'панк':['punk'], 'поп':['pop'],
    'джаз':['jazz'], 'блюз':['blues'], 'соул':['soul'], 'фанк':['funk'],
    'диско':['disco'], 'регги':['reggae'], 'техно':['techno'], 'хаус':['house'],
    'днб':['drum and bass','dnb','jungle'], 'драм-н-бейс':['drum and bass','dnb','jungle'],
    'эмбиент':['ambient'], 'инди':['indie'], 'фолк':['folk'], 'трэп':['trap'],
    'дрилл':['drill'], 'гранж':['grunge'], 'дабстеп':['dubstep'],
    'лоу-фай':['lo-fi','lofi'], 'кантри':['country'], 'оркестр':['orchestra','orchestral'],
    'хор':['choir','choral'], 'гитара':['guitar'], 'барабаны':['drums'],
    'бас':['bass'], 'синтезатор':['synth','synthesizer'], 'пианино':['piano'], 'скрипка':['violin']
  };
  const norm = s => String(s).toLowerCase().trim();
  const translit = s => s.split('').map(c => CYR[c] ?? c).join('');
  function variants(q) {
    const set = new Set(), n = norm(q);
    if (n.length >= 2) { set.add(n); set.add(translit(n)); }
    for (const [ru, en] of Object.entries(SYN))
      if (n.includes(ru)) en.forEach(e => set.add(e));
    return [...set].filter(v => v.length >= 2);
  }
  let ALIAS_NORM = null;
  function getAliases() {
    if (ALIAS_NORM || !window.TAG_ALIASES) return ALIAS_NORM;
    const m = {};
    for (const k of Object.keys(window.TAG_ALIASES)) {
      const arr = window.TAG_ALIASES[k] || [];
      m[norm(k)] = arr.map(norm);
    }
    ALIAS_NORM = m;
    return m;
  }
  function search(q) {
    const vs = variants(q);
    if (!vs.length) return [];
    const out = [];
    const AL = getAliases() || {};
    for (const it of index) {
      const name = norm(it.name);
      const alRaw = (AL && AL[name]) || [];
      const hay = norm(it.name + ' ' + it.desc + ' ' + it.branch + ' ' + it.sub);
      let score = 0;
      for (const v of vs) {
        if (name === v) score = Math.max(score, 100);
        else if (name.startsWith(v)) score = Math.max(score, 80);
        else if (name.includes(v)) score = Math.max(score, 60);
        else if (hay.includes(v)) score = Math.max(score, 30);
        for (const al of alRaw) {
          if (al === v) score = Math.max(score, 95);
          else if (al.startsWith(v)) score = Math.max(score, 75);
          else if (al.includes(v)) score = Math.max(score, 55);
        }
      }
      if (score) out.push({ ...it, score });
    }
    return out.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name)).slice(0, 300);
  }

  /* --- выделение, общее для всех окон --- */
  const KEY = 'trebloSelected';
  let selected = new Set(JSON.parse(localStorage.getItem(KEY) || '[]'));
  const chips = [];
  function saveSel() {
    localStorage.setItem(KEY, JSON.stringify([...selected]));
    document.dispatchEvent(new CustomEvent('treblo:selection', { detail: [...selected] }));
    for (const c of chips) c.classList.toggle('ts-sel', selected.has(c._name));
    for (const w of wins.values()) w.count.textContent = `Найдено: ${w.n} · Выбрано: ${selected.size}`;
  }

  /* --- тултип: только там, где есть мышь --- */
  const hasMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const tip = document.createElement('div');
  tip.className = 'ts-tip'; tip.hidden = true;
  document.body.appendChild(tip);
  const moveTip = e => {
    let x = e.clientX + 14, y = e.clientY + 14;
    if (x + tip.offsetWidth > innerWidth - 8) x = e.clientX - tip.offsetWidth - 14;
    if (y + tip.offsetHeight > innerHeight - 8) y = e.clientY - tip.offsetHeight - 14;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  };
  const showTip = (e, it) => {
    tip.innerHTML = `<b>${esc(it.name)}</b><span class="ts-tip-path">${esc(it.branch)} / ${esc(it.sub)}</span>` +
      (it.desc ? `<p>${esc(it.desc)}</p>` : '');
    tip.hidden = false; moveTip(e);
  };
  const hideTip = () => { tip.hidden = true; };

  /* --- окна --- */
  const wins = new Map();
  let topZ = 1000;
  const topWindow = () => {
    let best = null;
    for (const w of wins.values())
      if (!w.minimized && (!best || +w.el.style.zIndex > +best.el.style.zIndex)) best = w;
    return best;
  };
  const bring = w => { w.el.style.zIndex = ++topZ; };
  const closeWindow = w => {
    w.el.remove();
    for (const [q, x] of wins) if (x === w) wins.delete(q);
  };
  function toggleMin(w) {
    w.minimized = !w.minimized;
    w.el.classList.toggle('ts-minimized', w.minimized);
    w.el.querySelector('.ts-body').hidden = w.minimized;
    w.el.querySelector('.ts-foot').hidden = w.minimized;
    w.minBtn.textContent = w.minimized ? '▣' : '—';
  }
  function makeChip(item) {
    const chip = document.createElement('div');
    chip.className = 'ts-chip' + (selected.has(item.name) ? ' ts-sel' : '');
    chip.innerHTML = `<span>${esc(item.name)}</span><span class="ts-path">${esc(item.branch)} / ${esc(item.sub)}</span>`;
    chip._name = item.name;
    if (hasMouse) {
      chip.addEventListener('mouseenter', e => showTip(e, item));
      chip.addEventListener('mousemove', moveTip);
      chip.addEventListener('mouseleave', hideTip);
    }
    chip.addEventListener('click', () => {
      selected.has(item.name) ? selected.delete(item.name) : selected.add(item.name);
      saveSel();
    });
    chips.push(chip);
    return chip;
  }
  function openWindow(query, results) {
    if (wins.has(query)) { const w = wins.get(query); if (w.minimized) toggleMin(w); bring(w); return; }
    const el = document.createElement('div');
    el.className = 'ts-win';
    el.innerHTML = `
      <div class="ts-head">
        <span class="ts-title">«${esc(query)}»</span>
        <button class="ts-btn ts-min" title="Свернуть">—</button>
        <button class="ts-btn ts-close" title="Закрыть">×</button>
      </div>
      <div class="ts-body"></div>
      <div class="ts-foot">
        <span>Найдено: ${results.length} · Выбрано: ${selected.size}</span>
        <button class="ts-btn ts-copy">Копировать выбранные</button>
      </div>`;
    const body = el.querySelector('.ts-body');
    if (!results.length) body.innerHTML = '<p class="ts-empty">Ничего не нашлось — попробуй другое слово.</p>';
    else for (const item of results) body.appendChild(makeChip(item));
    document.body.appendChild(el);
    const i = wins.size;
    if (window.matchMedia('(max-width: 900px)').matches) {
      el.style.left = '8px';
      el.style.top = '64px';
    } else {
      el.style.left = (80 + i * 36) + 'px';
      el.style.top = (90 + i * 28) + 'px';
    }
    const w = { el, minimized: false, n: results.length, count: el.querySelector('.ts-foot span') };
    wins.set(query, w);
    bring(w);
    w.minBtn = el.querySelector('.ts-min');
    el.querySelector('.ts-close').addEventListener('click', () => closeWindow(w));
    w.minBtn.addEventListener('click', () => toggleMin(w));
    el.querySelector('.ts-copy').addEventListener('click', () =>
      navigator.clipboard.writeText([...selected].join(', ')));
    const head = el.querySelector('.ts-head');
    head.addEventListener('pointerdown', e => {
      if (e.target.closest('.ts-btn')) return;
      bring(w);
      const dx = e.clientX - el.offsetLeft, dy = e.clientY - el.offsetTop;
      const mv = ev => { el.style.left = ev.clientX - dx + 'px'; el.style.top = ev.clientY - dy + 'px'; };
      const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    });
    el.addEventListener('pointerdown', () => bring(w));
  }

  /* --- закрытие по фону и ESC --- */
  document.addEventListener('pointerdown', e => {
    if (e.target.closest('.ts-win') || e.target.closest('.ts-bar') || e.target.closest('.smart-search')) return;
    const w = topWindow();
    if (w) closeWindow(w);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { const w = topWindow(); if (w) closeWindow(w); }
  });

  /* --- поисковая строка --- */
  const bar = document.createElement('div');
  bar.className = 'ts-bar';
  bar.innerHTML = `<input id="tsSearch" type="text" placeholder="Поиск тегов: рэп, rap, ambient…"><button>Найти</button>`;
  const tp = document.getElementById('treePanel');
const ms = document.getElementById('modeSwitch');
if (tp && ms) tp.insertBefore(bar, ms); else document.body.appendChild(bar);
  const input = bar.querySelector('input');
  const run = () => { const q = input.value.trim(); if (q) openWindow(q, search(q)); };
  bar.querySelector('button').addEventListener('click', run);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') run(); });

  window.TrebloSearch = {
    open: q => openWindow(q, search(q)),
    getSelected: () => [...selected],
    clearSelected: () => { selected.clear(); saveSel(); }
  };
})();