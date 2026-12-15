/*
 * Compact List Card for Home Assistant
 * A compact shopping list for a todo entity: tick items off, add items with an
 * optional store, edit or delete an item from its down arrow, and a collapsible
 * completed section. The store is kept in each item's description.
 * Single file, no build step, no dependencies.
 */
const CARD_VERSION = '1.0.1';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const ARROW = '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg>';
const F_CREATE = 1; const F_DELETE = 2; const F_UPDATE = 4; const F_DESC = 64;

const STYLE = `
:host{display:block}
ha-card{display:block;overflow:hidden;container-type:inline-size;background:var(--ha-card-background,var(--card-background-color,transparent));color:var(--primary-text-color);line-height:1.4}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}
.card{--c:var(--success-color,#2e9e5b);--chip:var(--secondary-background-color,rgba(127,127,127,.15));--pri:var(--primary-color,#03a9f4)}
.bright .card{--c:#22c55e;--pri:#03a9f4}
.sh{display:flex;align-items:center;justify-content:space-between;padding:8px 12px 2px}
.sh small,.cs small{color:var(--secondary-text-color);font-size:10px;line-height:12px;text-transform:uppercase;letter-spacing:.04em}
.tab{background:var(--chip);color:var(--secondary-text-color);border-radius:999px;padding:2px 10px;font-size:10px;line-height:12px;text-transform:uppercase;letter-spacing:.04em}
.tab.hi{background:color-mix(in srgb,var(--c) 22%,transparent);color:var(--c);cursor:default}
.bright .tab.hi{background:var(--c);color:#111;font-weight:600}
.tab.del{background:color-mix(in srgb,var(--error-color,#ef4444) 18%,transparent);color:var(--error-color,#ef4444)}
.add{display:flex;gap:8px;align-items:center;padding:6px 12px 4px}
.add input{flex:1;min-width:0;height:36px;border:0;border-radius:12px;background:var(--chip);color:var(--primary-text-color);font:inherit;padding:0 12px;outline:none}
.add input::placeholder{color:var(--secondary-text-color)}
.add select{height:36px;width:104px;flex:none;border:0;border-radius:12px;background:var(--chip);color:var(--primary-text-color);font:inherit;font-size:13px;padding:0 8px;outline:none;cursor:pointer;appearance:none;-webkit-appearance:none;text-align:center;text-align-last:center}
select option{background:var(--card-background-color,#fff);color:var(--primary-text-color)}
.plus{width:36px;height:36px;border-radius:50%;background:var(--pri);color:#111;display:grid;place-items:center;flex:none}
.plus svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2.4;stroke-linecap:round}
.list{display:grid;gap:6px;padding:6px 12px 8px}
.l2{grid-template-columns:1fr 1fr}.l1{grid-template-columns:1fr}
.it{display:flex;align-items:center;gap:8px;background:var(--chip);border-radius:12px;padding:4px 4px 4px 8px;min-width:0;cursor:pointer}
.ck{width:26px;height:26px;border-radius:50%;flex:none;border:2px solid var(--divider-color,#e3e4e8);box-sizing:border-box;background:var(--card-background-color,#fff);display:grid;place-items:center;color:#111;transition:background .2s,border-color .2s}
.ck svg{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;opacity:0}
.done .ck{background:var(--c);border-color:var(--c)}.done .ck svg{opacity:1}
.t{min-width:0;flex:1;display:flex;flex-direction:column;align-items:flex-start;gap:2px}
.l1 .t{flex-direction:row;align-items:center;gap:8px}
.name{font-size:12px;font-weight:500;letter-spacing:.04em;text-transform:uppercase;line-height:1.2;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.l1 .name{flex:1}
.done .name{text-decoration:line-through;color:var(--secondary-text-color);font-weight:400}.done{opacity:.75}
.pill{display:inline-block;white-space:nowrap;padding:0 8px;border-radius:999px;font-size:11px;line-height:17px;background:color-mix(in srgb,var(--c) 20%,transparent);color:var(--c);max-width:100%;overflow:hidden;text-overflow:ellipsis}
.bright .pill{background:var(--c);color:#111;font-weight:600}
.pill.pe{position:relative;cursor:pointer}
.psel{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:16px;appearance:none;-webkit-appearance:none;border:0;padding:0;margin:0}
.chev{width:26px;height:26px;flex:none;display:grid;place-items:center}
.chev svg{width:18px;height:18px;stroke:var(--secondary-text-color);fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;transition:transform .25s}
.chev.open svg{transform:rotate(180deg)}
.sp{width:8px;flex:none}
.xp{grid-column:1/-1;background:var(--chip);border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;gap:6px;animation:pop .2s ease}
@keyframes pop{from{opacity:0;transform:translateY(-4px)}}
.xr{display:grid;grid-template-columns:62px 1fr;gap:8px;align-items:center}
.xr small{color:var(--secondary-text-color);font-size:10px;line-height:12px;text-transform:uppercase;letter-spacing:.04em}
.xr input,.xr select{width:100%;height:30px;border:0;border-radius:10px;background:var(--card-background-color,#fff);color:var(--primary-text-color);font:inherit;padding:0 10px;outline:none}
.xr select{appearance:none;-webkit-appearance:none;cursor:pointer}
.xa{display:flex;justify-content:flex-end}
.cs{display:flex;align-items:center;justify-content:space-between;padding:6px 12px;border-top:1px solid var(--divider-color);cursor:pointer}
.cs .l{display:flex;align-items:center;gap:6px}
.cs .chev{width:22px;height:22px}
.empty{padding:14px;text-align:center;color:var(--secondary-text-color)}
@container (max-width:410px){.sh,.add,.list,.cs{padding-left:10px;padding-right:10px}}
`;

class CompactListCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._items = [];
    this._open = null;
    this._newStore = '';
    this._dirty = false;
    this._unsub = null;
    this._subKey = '';
    const r = this.shadowRoot;
    r.addEventListener('click', (e) => this._onClick(e));
    r.addEventListener('change', (e) => this._onChange(e));
    r.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'inp') this._add(); });
    r.addEventListener('focusout', () => setTimeout(() => this._flush(), 150));
  }

  static getStubConfig(_hass, entities) {
    return { entity: (entities || []).find((e) => e.startsWith('todo.')) || '', stores: [] };
  }

  static getConfigForm() {
    return {
      schema: [
        { name: 'entity', required: true, selector: { entity: { domain: 'todo' } } },
        { name: 'title', selector: { text: {} } },
        { name: 'stores', selector: { select: { multiple: true, custom_value: true, mode: 'list', options: [] } } },
        { name: 'layout', selector: { select: { mode: 'dropdown', options: [{ value: 'list', label: 'List (one column)' }, { value: 'tiles', label: 'Tiles (two columns)' }] } } },
        { name: 'show_completed', selector: { boolean: {} } },
        { name: 'pill_style', selector: { select: { mode: 'dropdown', options: [{ value: 'bright', label: 'Bright' }, { value: 'soft', label: 'Soft' }] } } },
      ],
      computeLabel: (s) => s.name.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase()),
    };
  }

  setConfig(config) {
    if (!config || !config.entity) throw new Error('Specify a todo "entity".');
    this._config = { layout: 'list', pill_style: 'bright', show_completed: false, stores: [], ...config };
    this._showDone = !!this._config.show_completed;
    this._open = null;
    this._unsubscribe();
    this._subscribe();
    this._render();
  }

  getCardSize() { return 4 + Math.ceil(this._items.filter((i) => i.status !== 'completed').length / (this._config?.layout === 'tiles' ? 2 : 1)); }

  connectedCallback() { if (this._config && this._hass) this._subscribe(); }

  disconnectedCallback() { this._unsubscribe(); }

  /* ---------- data ---------- */
  _unsubscribe() {
    const u = this._unsub;
    this._unsub = null;
    this._subKey = '';
    if (u) Promise.resolve(u).then((fn) => typeof fn === 'function' && fn()).catch(() => {});
  }

  _subscribe() {
    const h = this._hass;
    if (!h || !this._config || this._unsub) return;
    const entity = this._config.entity;
    this._subKey = entity;
    if (h.connection?.subscribeMessage) {
      const p = h.connection.subscribeMessage((ev) => { this._items = ev?.items || ev?.event?.items || []; this._render(); }, { type: 'todo/item/subscribe', entity_id: entity });
      this._unsub = p;
      Promise.resolve(p).catch(() => { this._unsub = null; this._fetch(); });
    } else {
      this._fetch();
    }
  }

  _scheduleFetch() {
    clearTimeout(this._fetchTimer);
    this._fetchTimer = setTimeout(() => this._fetch(), 200);
  }

  _fetch() {
    if (!this._hass) return;
    this._hass.callWS({ type: 'todo/item/list', entity_id: this._config.entity })
      .then((r) => { this._items = r.items || []; this._render(); }).catch(() => {});
  }

  set hass(hass) {
    const old = this._hass;
    this._hass = hass;
    if (!this._config) return;
    if (!this._unsub && this.isConnected) this._subscribe();
    const a = old?.states[this._config.entity];
    const b = hass.states[this._config.entity];
    if (!old || a !== b) {
      if (old) this._scheduleFetch();
      this._render();
    }
  }

  _features() { return Number(this._hass?.states[this._config.entity]?.attributes?.supported_features || 0); }

  _call(service, data) { return this._hass.callService('todo', service, { entity_id: this._config.entity, ...data }); }

  _key(item) { return item.uid || item.summary; }

  _storeChoices(current) {
    return `<option value="">None</option>${this._storeOptions(current).map((s) => `<option value="${esc(s)}" ${current === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}`;
  }

  _storeOptions(current) {
    const list = [...(this._config.stores || [])];
    if (current && !list.includes(current)) list.push(current);
    return list;
  }

  /* ---------- actions ---------- */
  _add() {
    const inp = this.shadowRoot.getElementById('inp');
    const v = inp?.value.trim();
    if (!v) return;
    const data = { item: v };
    if (this._newStore && this._features() & F_DESC) data.description = this._newStore;
    this._call('add_item', data);
    this._items = [{ uid: `tmp-${Date.now()}`, summary: v, status: 'needs_action', description: data.description || '' }, ...this._items];
    inp.value = '';
    this._render();
    setTimeout(() => this._fetch(), 800);
  }

  _update(item, patch) {
    const data = { item: this._key(item) };
    if (patch.status) data.status = patch.status;
    if (patch.summary !== undefined) data.rename = patch.summary;
    if (patch.description !== undefined) data.description = patch.description;
    this._call('update_item', data);
    Object.assign(item, patch);
    this._render();
  }

  _find(key) { return this._items.find((i) => this._key(i) === key); }

  _onClick(e) {
    if (!this._hass) return;
    const t = e.target;
    if (t.closest('#pl')) { this._add(); return; }
    if (t.closest('#clr')) {
      this._call('remove_completed_items', {});
      this._items = this._items.filter((i) => i.status !== 'completed');
      this._showDone = false;
      this._render();
      return;
    }
    if (t.closest('#cs')) { this._showDone = !this._showDone; this._render(); return; }
    const del = t.closest('[data-del]');
    if (del) {
      const item = this._find(del.dataset.del);
      if (item) { this._call('remove_item', { item: this._key(item) }); this._items = this._items.filter((i) => i !== item); this._open = null; this._render(); }
      return;
    }
    if (t.closest('.xp') || t.closest('.psel')) return;
    const row = t.closest('[data-k]');
    if (!row) return;
    const item = this._find(row.dataset.k);
    if (!item) return;
    if (t.closest('[data-a="x"]')) { this._open = this._open === row.dataset.k ? null : row.dataset.k; this._render(); return; }
    const done = item.status !== 'completed';
    if (this._open === row.dataset.k) this._open = null;
    this._update(item, { status: done ? 'completed' : 'needs_action' });
  }

  _onChange(e) {
    if (!this._hass) return;
    const el = e.target;
    if (el.id === 'stsel') { this._newStore = el.value; return; }
    const key = el.dataset?.id;
    if (!key) return;
    const item = this._find(key);
    if (!item) return;
    if (el.dataset.f === 'n') { const v = el.value.trim(); if (v && v !== item.summary) this._update(item, { summary: v }); }
    else if (el.dataset.f === 'd') {
      el.blur(); // so the card can redraw straight away with the new store
      this._update(item, { description: el.value });
    }
  }

  // Hold off redrawing only while the user is working in an item editor, the add-form store dropdown
  // or a store pill dropdown. The add field is not included: _render() keeps its text and focus,
  // so new items can appear while it is focused.
  _busy() {
    const a = this.shadowRoot.activeElement;
    return !!(a && (a.id === 'stsel' || a.classList?.contains('psel') || (a.closest && a.closest('.xp'))));
  }

  _flush() { if (this._dirty && !this._busy()) { this._dirty = false; this._render(); } }

  /* ---------- rendering ---------- */
  _item(i, withStore, editable) {
    const done = i.status === 'completed';
    const key = esc(this._key(i));
    let store = '';
    if (withStore && i.description) {
      store = !done && editable
        ? `<label class="pill pe">${esc(i.description)}<select class="psel" data-f="d" data-id="${key}" aria-label="Store: ${esc(i.description)}. Change store">${this._storeChoices(i.description)}</select></label>`
        : `<span class="pill">${esc(i.description)}</span>`;
    }
    const arrow = done || !editable ? '<span class="sp"></span>' : `<button class="chev ${this._open === this._key(i) ? 'open' : ''}" data-a="x" aria-label="Edit">${ARROW}</button>`;
    return `<div class="it ${done ? 'done' : ''}" data-k="${key}"><button class="ck" aria-label="${done ? 'Mark as not done' : 'Mark as done'}" ${editable ? '' : 'disabled'}>${CHECK}</button><div class="t"><div class="name">${esc(i.summary)}</div>${store}</div>${arrow}</div>`;
  }

  _panel(i, withStore) {
    const key = esc(this._key(i));
    const store = withStore
      ? `<div class="xr"><small>Store</small><select data-f="d" data-id="${key}">${this._storeChoices(i.description)}</select></div>` : '';
    const del = this._features() & F_DELETE ? `<div class="xa"><button class="tab del" data-del="${key}">Delete</button></div>` : '';
    return `<div class="xp"><div class="xr"><small>Item</small><input value="${esc(i.summary)}" data-f="n" data-id="${key}"></div>${store}${del}</div>`;
  }

  _items_html(list, withStore, tiles, editable) {
    const cols = tiles ? 2 : 1;
    const out = [];
    list.forEach((i, k) => {
      out.push(this._item(i, withStore, this._features() & F_UPDATE));
      if (editable && (k % cols === cols - 1 || k === list.length - 1)) {
        const o = list.slice(k - (k % cols), k + 1).find((x) => this._key(x) === this._open);
        if (o) out.push(this._panel(o, withStore));
      }
    });
    return `<div class="list ${tiles ? 'l2' : 'l1'}">${out.join('')}</div>`;
  }

  _render() {
    const c = this._config;
    if (!c || !this._hass) return;
    if (this._busy()) { this._dirty = true; return; }
    const st = this._hass.states[c.entity];
    if (!st) { this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card><div class="empty">${esc(c.entity)} not found</div></ha-card>`; return; }
    const prev = this.shadowRoot.getElementById('inp');
    const keep = prev ? { v: prev.value, focus: this.shadowRoot.activeElement === prev, s: prev.selectionStart, e: prev.selectionEnd } : null;
    const f = this._features();
    const withStore = !!(f & F_DESC) && ((c.stores || []).length > 0 || this._items.some((i) => i.description));
    const canAdd = !!(f & F_CREATE);
    const tiles = c.layout === 'tiles';
    const todo = this._items.filter((i) => i.status !== 'completed');
    const done = this._items.filter((i) => i.status === 'completed');
    const title = c.title ?? st.attributes.friendly_name ?? 'Todo';
    const editable = !!(f & F_UPDATE);
    const addRow = canAdd ? `<div class="add"><input id="inp" placeholder="Add item" autocomplete="off">${(f & F_DESC) && (c.stores || []).length ? `<select id="stsel" aria-label="Store"><option value="">Store</option>${c.stores.map((s) => `<option value="${esc(s)}" ${this._newStore === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select>` : ''}<button class="plus" id="pl" aria-label="Add">${PLUS}</button></div>` : '';
    const doneHtml = done.length
      ? `<div class="cs" id="cs"><div class="l"><span class="chev ${this._showDone ? 'open' : ''}">${ARROW}</span><small>Completed · ${done.length}</small></div>${f & F_DELETE ? '<button class="tab" id="clr">Clear</button>' : ''}</div>${this._showDone ? `<div style="padding-top:2px">${this._items_html(done, withStore, tiles, false)}</div>` : ''}` : '';
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card class="${c.pill_style === 'soft' ? '' : 'bright'}"><div class="card">
      <div class="sh"><small>${esc(title)}</small><span class="tab hi">${todo.length} item${todo.length === 1 ? '' : 's'}</span></div>
      ${addRow}
      ${todo.length ? this._items_html(todo, withStore, tiles, editable) : '<div class="empty">Nothing left to buy</div>'}
      ${doneHtml}
    </div></ha-card>`;
    if (keep) {
      const n = this.shadowRoot.getElementById('inp');
      if (n) {
        n.value = keep.v;
        if (keep.focus) { n.focus(); try { n.setSelectionRange(keep.s, keep.e); } catch (err) { /* not supported */ } }
      }
    }
  }
}

if (!customElements.get('compact-list-card')) customElements.define('compact-list-card', CompactListCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'compact-list-card',
  name: 'Compact List Card',
  description: 'A compact shopping list for a todo entity, with an optional store for each item.',
  preview: true,
});

console.info(`%c COMPACT-LIST-CARD %c ${CARD_VERSION}`, 'color:white;background:blue;font-weight:700', 'color:blue;background:white;font-weight:700');
