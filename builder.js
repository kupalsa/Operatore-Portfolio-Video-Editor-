/* Proposal builder — all state lives in the browser. */

const STORAGE_KEY = 'operatore.proposals.v1';
const $ = (id) => document.getElementById(id);

let state = defaultProposal();
let statusTimer = null;
let previewTimer = null;

/* ---------- Small helpers ---------- */

function setStatus(message, isError = false) {
  const status = $('status');
  status.textContent = message;
  status.classList.toggle('is-error', isError);
  clearTimeout(statusTimer);
  if (message) statusTimer = setTimeout(() => { status.textContent = ''; }, 4000);
}

function el(tag, options = {}) {
  const node = document.createElement(tag);
  if (options.text !== undefined) node.textContent = options.text;
  if (options.className) node.className = options.className;
  if (options.attrs) Object.entries(options.attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
}

function field(labelText, value, onInput, { area = false, placeholder = '', hint = '' } = {}) {
  const label = el('label');
  label.append(document.createTextNode(labelText));
  if (hint) label.append(el('span', { className: 'b-hint', text: ` ${hint}` }));
  const input = area ? el('textarea', { attrs: { rows: '3' } }) : el('input', { attrs: { type: 'text' } });
  input.value = value || '';
  if (placeholder) input.placeholder = placeholder;
  input.addEventListener('input', () => { onInput(input.value); schedulePreview(); });
  label.append(input);
  return label;
}

/* ---------- Preview ---------- */

function schedulePreview() {
  clearTimeout(previewTimer);
  previewTimer = setTimeout(updatePreview, 400);
}

function currentUrl() {
  return proposalUrl(state);
}

function updatePreview() {
  try {
    $('preview').src = currentUrl();
  } catch (err) {
    console.error('preview failed', err);
    setStatus('לא הצלחתי לבנות תצוגה מקדימה', true);
  }
}

/* ---------- Top-level fields ---------- */

function bindField(id, key) {
  const input = $(id);
  input.value = state[key] || '';
  input.addEventListener('input', () => {
    state[key] = input.value;
    schedulePreview();
  });
}

function fillTopFields() {
  $('f-client').value = state.client || '';
  $('f-date').value = state.date || '';
  $('f-title').value = state.title || '';
  $('f-subtitle').value = state.subtitle || '';
  $('f-intro').value = state.intro || '';
  $('f-closing').value = state.closing || '';
  $('f-whatsapp').value = state.whatsapp || '';
  $('f-client-page').value = state.clientPage || '';
  $('f-summary').checked = Boolean(state.summary);
}

/* ---------- Blocks ---------- */

function blockKindLabel(block) {
  if (block.k === 'item') return 'שירות ומחיר';
  if (block.k === 'text') return 'טקסט חופשי';
  const std = STD_BLOCKS[block.id];
  return std ? `בלוק מוכן · ${std.label}` : 'בלוק';
}

function renderBlocks() {
  const container = $('blocks');
  container.replaceChildren();

  if (!state.blocks.length) {
    container.append(el('p', { className: 'b-empty', text: 'אין עדיין בלוקים — אפשר להוסיף שירות, טקסט חופשי או בלוק מוכן.' }));
  }

  state.blocks.forEach((block, index) => {
    const card = el('div', { className: 'b-block' });

    const head = el('div', { className: 'b-block-head' });
    const kind = el('p', { className: 'b-block-kind' });
    kind.append(document.createTextNode(blockKindLabel(block)));
    if (block.k === 'item' && block.t) kind.append(el('span', { text: ` · ${block.t}` }));
    head.append(kind);

    const tools = el('div', { className: 'b-block-tools' });
    const up = el('button', { className: 'b-icon-btn', text: '↑', attrs: { type: 'button', 'aria-label': 'העברה למעלה' } });
    const down = el('button', { className: 'b-icon-btn', text: '↓', attrs: { type: 'button', 'aria-label': 'העברה למטה' } });
    const copy = el('button', { className: 'b-icon-btn', text: '⧉', attrs: { type: 'button', 'aria-label': 'שכפול' } });
    const remove = el('button', { className: 'b-icon-btn is-danger', text: '×', attrs: { type: 'button', 'aria-label': 'מחיקה' } });

    up.disabled = index === 0;
    down.disabled = index === state.blocks.length - 1;

    up.addEventListener('click', () => moveBlock(index, -1));
    down.addEventListener('click', () => moveBlock(index, 1));
    copy.addEventListener('click', () => {
      state.blocks.splice(index + 1, 0, JSON.parse(JSON.stringify(block)));
      renderBlocks();
      schedulePreview();
    });
    remove.addEventListener('click', () => {
      state.blocks.splice(index, 1);
      renderBlocks();
      schedulePreview();
    });

    tools.append(up, down, copy, remove);
    head.append(tools);
    card.append(head);

    if (block.k === 'std') {
      card.append(el('p', { className: 'b-block-fixed', text: 'תוכן קבוע — מוצג בהצעה כמו שהוא. אפשר להזיז או להסיר אותו.' }));
    } else {
      const body = el('div', { className: 'b-block-body' });

      if (block.k === 'item') {
        body.append(
          field('שם השירות', block.t, (v) => { block.t = v; updateBlockTitle(kind, block); }, { placeholder: 'ריל בודד' }),
          field('מחיר', block.p, (v) => { block.p = v; }, { placeholder: '150 ₪' }),
          field('יחידה', block.u, (v) => { block.u = v; }, { placeholder: 'לריל' }),
          field('תיאור קצר', block.d, (v) => { block.d = v; }, { area: true, placeholder: 'מה זה כולל בגדול...' }),
          field('מה כלול', (block.f || []).join('\n'), (v) => { block.f = linesToList(v); }, { area: true, hint: '(שורה לכל פריט)' }),
          field('הערה', block.n, (v) => { block.n = v; }, { placeholder: 'הערה קטנה מתחת למחיר' })
        );

        const highlight = el('label', { className: 'b-checkbox' });
        const checkbox = el('input', { attrs: { type: 'checkbox' } });
        checkbox.checked = Boolean(block.hl);
        checkbox.addEventListener('change', () => { block.hl = checkbox.checked; schedulePreview(); });
        highlight.append(checkbox, document.createTextNode('להדגיש כמומלץ'));
        body.append(highlight);
      } else {
        body.append(
          field('כותרת', block.t, (v) => { block.t = v; updateBlockTitle(kind, block); }, { placeholder: 'כותרת הסעיף' }),
          field('תוכן', block.body, (v) => { block.body = v; }, { area: true, hint: '(כל שורה = פסקה)' }),
          field('הערה מודגשת', block.n, (v) => { block.n = v; }, { placeholder: 'אופציונלי' })
        );
      }

      card.append(body);
    }

    container.append(card);
  });

  $('blocks-count').textContent = state.blocks.length ? `${state.blocks.length} בלוקים` : '';
}

function updateBlockTitle(kindNode, block) {
  const extra = kindNode.querySelector('span');
  const suffix = block.t ? ` · ${block.t}` : '';
  if (extra) extra.textContent = suffix;
  else if (suffix) kindNode.append(el('span', { text: suffix }));
}

function moveBlock(index, delta) {
  const target = index + delta;
  if (target < 0 || target >= state.blocks.length) return;
  const [block] = state.blocks.splice(index, 1);
  state.blocks.splice(target, 0, block);
  renderBlocks();
  schedulePreview();
}

/* ---------- Drafts ---------- */

function loadDrafts() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (err) {
    console.error('could not read drafts', err);
    return [];
  }
}

function saveDrafts(drafts) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts));
    return true;
  } catch (err) {
    console.error('could not save drafts', err);
    setStatus('הדפדפן לא מאפשר לשמור טיוטות', true);
    return false;
  }
}

function saveCurrent() {
  const suggested = state.client || 'הצעה ללא שם';
  const name = window.prompt('שם הטיוטה:', suggested);
  if (name === null) return;

  const drafts = loadDrafts();
  drafts.unshift({
    id: `d${Date.now()}`,
    name: name.trim() || suggested,
    updatedAt: new Date().toISOString(),
    data: JSON.parse(JSON.stringify(state)),
  });
  if (saveDrafts(drafts)) setStatus('הטיוטה נשמרה');
}

function renderDrafts() {
  const list = $('drafts-list');
  const drafts = loadDrafts();
  list.replaceChildren();

  if (!drafts.length) {
    list.append(el('p', { className: 'b-empty', text: 'אין טיוטות שמורות עדיין.' }));
    return;
  }

  drafts.forEach((draft) => {
    const row = el('div', { className: 'b-draft' });
    const info = el('div');
    const when = new Date(draft.updatedAt);
    info.append(
      el('p', { className: 'b-draft-name', text: draft.name }),
      el('p', { className: 'b-draft-meta', text: Number.isNaN(when.getTime()) ? '' : when.toLocaleString('he-IL') })
    );

    const tools = el('div', { className: 'b-draft-tools' });
    const open = el('button', { className: 'btn btn-ghost', text: 'פתיחה', attrs: { type: 'button' } });
    const remove = el('button', { className: 'b-icon-btn is-danger', text: '×', attrs: { type: 'button', 'aria-label': 'מחיקה' } });

    open.addEventListener('click', () => {
      state = { ...defaultProposal(), ...draft.data };
      fillTopFields();
      renderBlocks();
      updatePreview();
      $('drafts-drawer').hidden = true;
      setStatus(`נטענה הטיוטה "${draft.name}"`);
    });

    remove.addEventListener('click', () => {
      if (!window.confirm(`למחוק את "${draft.name}"?`)) return;
      saveDrafts(loadDrafts().filter((item) => item.id !== draft.id));
      renderDrafts();
    });

    tools.append(open, remove);
    row.append(info, tools);
    list.append(row);
  });
}

/* ---------- Link actions ---------- */

async function copyLink() {
  const url = currentUrl();
  try {
    await navigator.clipboard.writeText(url);
    setStatus('הקישור הועתק — אפשר לשלוח ללקוח');
  } catch (err) {
    console.error('clipboard failed', err);
    window.prompt('העתיקו את הקישור:', url);
  }
}

/* ---------- Wiring ---------- */

function init() {
  fillTopFields();
  bindField('f-client', 'client');
  bindField('f-date', 'date');
  bindField('f-title', 'title');
  bindField('f-subtitle', 'subtitle');
  bindField('f-intro', 'intro');
  bindField('f-closing', 'closing');
  bindField('f-whatsapp', 'whatsapp');
  bindField('f-client-page', 'clientPage');

  $('f-summary').addEventListener('change', (event) => {
    state.summary = event.target.checked;
    schedulePreview();
  });

  document.querySelectorAll('[data-add]').forEach((button) => {
    button.addEventListener('click', () => {
      state.blocks.push(emptyBlock(button.dataset.add));
      renderBlocks();
      schedulePreview();
      $('blocks').lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });

  $('new-btn').addEventListener('click', () => {
    if (!window.confirm('לפתוח הצעה חדשה? שינויים שלא נשמרו יאבדו.')) return;
    state = defaultProposal();
    fillTopFields();
    renderBlocks();
    updatePreview();
    setStatus('הצעה חדשה');
  });

  $('link-btn').addEventListener('click', copyLink);
  $('open-btn').addEventListener('click', () => window.open(currentUrl(), '_blank', 'noopener'));

  $('wa-btn').addEventListener('click', () => {
    const phone = digitsOnly(state.whatsapp);
    const text = encodeURIComponent(`${state.client ? state.client + ', ' : ''}הנה ההצעה: ${currentUrl()}`);
    window.open(phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`, '_blank', 'noopener');
  });

  $('save-btn').addEventListener('click', saveCurrent);

  $('drafts-btn').addEventListener('click', () => {
    renderDrafts();
    $('drafts-drawer').hidden = false;
  });
  $('drafts-close').addEventListener('click', () => { $('drafts-drawer').hidden = true; });
  $('drafts-drawer').addEventListener('click', (event) => {
    if (event.target === $('drafts-drawer')) $('drafts-drawer').hidden = true;
  });

  $('export-btn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const link = el('a', { attrs: { href: URL.createObjectURL(blob), download: `${state.client || 'proposal'}.json` } });
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(link.href);
  });

  $('import-input').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      state = { ...defaultProposal(), ...JSON.parse(await file.text()) };
      state.blocks = Array.isArray(state.blocks) ? state.blocks : [];
      fillTopFields();
      renderBlocks();
      updatePreview();
      setStatus('הקובץ נטען');
    } catch (err) {
      console.error('import failed', err);
      setStatus('הקובץ לא תקין', true);
    }
    event.target.value = '';
  });

  renderBlocks();
  updatePreview();
}

init();
