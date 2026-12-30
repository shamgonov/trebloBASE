/* Treblo Modal: выбранные (синяя), исключения (красная), найденные (синяя) */
(async function () {
  const index = {};
  try {
    const data = await (await fetch('data.json', { cache: 'no-store' })).json();
    for (const br of data.branches || [])
      for (const sub of br.subs || [])
        for (const t of sub.tags || []) {
          const name = typeof t === 'string' ? t : (t.o ?? t.name ?? '');
          if (name) index[String(name)] = {
            br: br.name, sub: sub.name,
            note: typeof t === 'string' ? '' : (t.note || ''),
            t: typeof t === 'string' ? '' : (t.t || '')
          };
        }
  } catch (e) { console.error('TrebloModal: data.json не прочитан', e); }

  const overlay = document.createElement('div');
  overlay.className = 'tm-overlay';
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="tm-modal" role="dialog" aria-modal="true">
      <div class="tm-head">
        <span class="tm-title"></span>
        <button class="tm-btn tm-close" title="Закрыть">×</button>
      </div>
      <div class="tm-body"></div>
      <div class="tm-foot">
        <span class="tm-count"></span>
        <button class="tm-copy"></button>
      </div>
    </div>`;
  document.body.appendChild(overlay);

  let currentText = '';
  const q = s => overlay.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  function open(theme, title, rows, copyLabel, buildCopy) {
    const modal = q('.tm-modal');
    modal.classList.remove('tm-blue', 'tm-red');
    modal.classList.add(theme);
    q('.tm-title').textContent = title;
    q('.tm-count').textContent = rows.length ? 'Тегов: ' + rows.length : '';
    q('.tm-body').innerHTML = rows.length
      ? rows.map(r =>
          `<div class="tm-row">
             <div class="tm-name">${esc(r.name)}</div>
             <div class="tm-path">${esc(r.br)} / ${esc(r.sub)}</div>
             ${r.note ? `<div class="tm-note">${esc(r.note)}</div>` : ''}
           </div>`).join('')
      : '<p class="tm-empty">Список пуст.</p>';
    const cb = q('.tm-copy');
    cb.textContent = copyLabel;
    cb.disabled = rows.length === 0;
    currentText = buildCopy(rows);
    overlay.hidden = false;
  }

  function rowsFrom(names) {
    return names.map(n => {
      const it = index[n] || {};
      return { name: n, br: it.br || '—', sub: it.sub || '—', note: it.note || '' };
    });
  }

  function showSelected() {
    const sel = JSON.parse(localStorage.getItem('trebloSelected') || '[]');
    open('tm-blue', 'Выбранные теги', rowsFrom(sel), 'Копировать выбранные',
      r => r.map(x => x.name).join(', '));
  }

  function showAvoid() {
    const av = JSON.parse(localStorage.getItem('trebloAvoid') || '[]');
    open('tm-red', 'Исключения (avoid)', rowsFrom(av), 'Копировать исключения',
      r => r.map(x => x.name).join(', '));
  }

  function showList(results) {
    const rows = (results || []).map(r => ({
      name: r.name,
      br: r.br || '—',
      sub: r.sub || '—',
      note: r.note || ''
    }));
    open('tm-blue', 'Найденные теги', rows, 'Копировать найденные',
      r => r.map(x => `${x.name} — ${x.br} > ${x.sub}`).join('\n'));
  }

  function close() { overlay.hidden = true; }
  overlay.addEventListener('pointerdown', e => { if (e.target === overlay) close(); });
  q('.tm-close').addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !overlay.hidden) close(); });
  q('.tm-copy').addEventListener('click', () => {
    if (!currentText) return;
    navigator.clipboard.writeText(currentText).then(() => {
      const b = q('.tm-copy');
      const old = b.textContent;
      b.textContent = 'Скопировано!';
      setTimeout(() => { b.textContent = old; }, 1500);
    });
  });

  window.TrebloModal = { showSelected, showAvoid, showList };
})();