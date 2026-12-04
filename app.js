(() => {
'use strict';
const $ = s => document.querySelector(s);
const IDX = HUB.index;
const PAGE = innerWidth < 760 ? 60 : 96;
const PRESETS = ['#FFFFFF','#0F172A','#F5C451','#38BDF8','#818CF8','#34D399','#FB7185','#F97316','#94A3B8','#2563EB'];
const SYN = {
  wedding:['ring','heart','couple','bride','gift','cake','rose'], marriage:['heart','ring','couple','users'],
  proposal:['heart','send','mail'], bride:['heart','ring','rose'], groom:['user','ring','heart'], couple:['heart','users','people'], family:['users','people','home','baby'],
  passport:['id','card','plane'], privacy:['lock','shield','eye'], consent:['shield','check','lock'], verify:['shield','check','badge'],
  rupee:['cash','money','coin'], office:['building','briefcase'],
  meeting:['calendar','video','users','clock'], renewal:['refresh','sync','calendar'], profile:['user','person','account'], love:['heart','rose','kiss'], photo:['camera','image','picture']
};
const STYLE_LABEL = { outline:'Outline', filled:'Filled', duotone:'Duotone', thin:'Thin', light:'Light', bold:'Bold', sharp:'Sharp' };

/* ---------- data model ---------- */
const ITEMS = [];
IDX.packs.forEach((p, pi) => {
  for (let j = 0; j < p.count; j++) {
    const slug = p.n[j], st = IDX.styles[p.s[j]], cat = IDX.cats[p.c[j]];
    ITEMS.push({ pi, j, slug, st, cat, hay: (slug.replace(/-/g, ' ') + ' ' + st + ' ' + cat + ' ' + p.name + ' ' + (p.a ? p.a[j] : '')).toLowerCase() });
  }
});
const TOTAL = ITEMS.length;
const loading = {};
function loadPack(pi) {
  const id = IDX.packs[pi].id;
  if (HUB.data[id]) return Promise.resolve();
  if (loading[id]) return loading[id];
  return loading[id] = new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = 'data/pack-' + id + '.js';
    s.onload = () => res(); s.onerror = () => { delete loading[id]; rej(new Error('load ' + id)); };
    document.head.appendChild(s);
  });
}
function rec(it) {
  const d = HUB.data[IDX.packs[it.pi].id]; if (!d) return null;
  const r = d.i[it.j];
  return { body: r[0], k: r[1], vb: r[2] || d.d.vb, sw: r[3] ? r[3] : d.d.sw, ex: r[4] === undefined || r[4] === '' ? d.d.ex : (r[4] === '-' ? '' : r[4]) };
}

/* ---------- colour helpers ---------- */
let _cx; const cx = () => _cx || (_cx = document.createElement('canvas').getContext('2d'));
function parseColor(str) {
  str = (str || '').trim();
  if (!str || /^currentcolor$/i.test(str)) return { cc: true };
  const c = cx(); c.fillStyle = '#010203'; c.fillStyle = str; const a = c.fillStyle;
  c.fillStyle = '#030201'; c.fillStyle = str; const b = c.fillStyle;
  if (a !== b) return null;
  let r, g, bl, al = 1;
  if (a[0] === '#') { r = parseInt(a.slice(1, 3), 16); g = parseInt(a.slice(3, 5), 16); bl = parseInt(a.slice(5, 7), 16); }
  else { const m = a.match(/[\d.]+/g).map(Number); [r, g, bl] = m; al = m[3] === undefined ? 1 : m[3]; }
  const hex = '#' + [r, g, bl].map(v => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  return { hex, r, g, b: bl, a: al };
}
function hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  return `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

/* ---------- SVG builder ---------- */
function buildSvg(it, o) {
  const r = rec(it); if (!r) return null;
  const [vx, vy, vw, vh] = r.vb.split(/\s+/).map(Number);
  const pc = o.color ? parseColor(o.color) : { cc: true };
  const col = !pc || pc.cc ? 'currentColor' : pc.hex;
  const alpha = pc && !pc.cc && pc.a < 1 ? +pc.a.toFixed(3) : 1;
  const swNative = Number(r.sw);
  let attrs;
  if (r.k === 's') { const sw = o.sw && swNative > 0 ? o.sw : r.sw; attrs = ` fill="none" stroke="${col}" stroke-width="${sw}"${r.ex}`; }
  else attrs = /stroke/.test(r.body) ? ` fill="${col}" stroke="${col}" stroke-width="${r.sw}"${r.ex}` : ` fill="${col}"${r.ex}`;
  let body = r.body.split('currentColor').join(col);
  if (alpha < 1) body = `<g opacity="${alpha}">${body}</g>`;
  let box = [vx, vy, vw, vh], bg = '';
  if (o.bg && o.bg !== 'none') {
    const pad = (o.pad || 0.25) * Math.min(vw, vh) * 0.5;
    box = [vx - pad, vy - pad, vw + 2 * pad, vh + 2 * pad];
    const bc = parseColor(o.bgColor); const bcol = bc && !bc.cc ? bc.hex : '#1E293B';
    const [bx, by, bw, bh] = box;
    if (o.bg === 'circle') bg = `<circle cx="${+(bx + bw / 2).toFixed(2)}" cy="${+(by + bh / 2).toFixed(2)}" r="${+(Math.min(bw, bh) / 2).toFixed(2)}" fill="${bcol}" stroke="none"/>`;
    else bg = `<rect x="${+bx.toFixed(2)}" y="${+by.toFixed(2)}" width="${+bw.toFixed(2)}" height="${+bh.toFixed(2)}" rx="${o.bg === 'rounded' ? +(Math.min(bw, bh) * 0.22).toFixed(2) : 0}" fill="${bcol}" stroke="none"/>`;
  }
  const vbs = box.map(n => +n.toFixed(2)).join(' ');
  let size = '';
  if (o.size) { const w = o.size, h = Math.round(o.size * box[3] / box[2] * 100) / 100; size = ` width="${w}" height="${h}"`; }
  const ns = o.preview ? '' : ' xmlns="http://www.w3.org/2000/svg"';
  return `<svg${ns}${size} viewBox="${vbs}"${attrs}>${bg}${body}</svg>`;
}

/* ---------- state ---------- */
const st = { q: '', set: 'all', style: 'all', cat: 'all', color: '', sw: 0, size: 64 };
let results = [], shown = 0;
const selected = new Map(); // key -> item
const key = it => it.pi + ':' + it.j;
const fname = it => it.slug + '-' + it.st + '.svg';

/* ---------- UI setup ---------- */
$('#lead').textContent = TOTAL.toLocaleString() + ' free SVG icons in outline, filled, duotone and more. Pick any colour, then download the SVG or PNG, or copy the code.';
const setSel = $('#set'); setSel.innerHTML = '<option value="all">All sets (' + IDX.packs.length + ')</option>' + IDX.packs.map((p, i) => `<option value="${i}">${p.name} (${p.count.toLocaleString()})</option>`).join('');
const catSel = $('#cat'); catSel.innerHTML = '<option value="all">All categories</option>' + IDX.cats.map(c => `<option>${c}</option>`).join('');
const stylesBox = $('#styles');
stylesBox.innerHTML = ['all'].concat(IDX.styles).map(s => `<button class="chip" type="button" data-v="${s}" aria-pressed="${s === 'all'}">${s === 'all' ? 'All' : STYLE_LABEL[s]}</button>`).join('');

function readHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  st.q = p.get('q') || ''; st.set = p.get('set') || 'all'; st.style = p.get('style') || 'all'; st.cat = p.get('cat') || 'all';
  if (st.set !== 'all' && !IDX.packs[+st.set]) st.set = 'all';
}
function writeHash() {
  const p = new URLSearchParams();
  if (st.q) p.set('q', st.q); if (st.set !== 'all') p.set('set', st.set); if (st.style !== 'all') p.set('style', st.style); if (st.cat !== 'all') p.set('cat', st.cat);
  history.replaceState(null, '', location.pathname + location.search + (p.toString() ? '#' + p : ''));
}
function syncControls() {
  $('#q').value = st.q; setSel.value = st.set; catSel.value = st.cat;
  stylesBox.querySelectorAll('.chip').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === st.style)));
}

/* ---------- search ---------- */
function runSearch() {
  const toks = st.q.toLowerCase().split(/\s+/).filter(Boolean);
  const out = [];
  for (let i = 0; i < ITEMS.length; i++) {
    const it = ITEMS[i];
    if (st.set !== 'all' && it.pi !== +st.set) continue;
    if (st.style !== 'all' && it.st !== st.style) continue;
    if (st.cat !== 'all' && it.cat !== st.cat) continue;
    let score = 0;
    if (toks.length) {
      let ok = true; const nm = it.slug.replace(/-/g, ' ');
      for (const t of toks) if (!it.hay.includes(t)) { ok = false; break; }
      if (!ok) continue;
      const q = toks.join(' ');
      score = nm === q ? 0 : nm.startsWith(q) ? 1 : (' ' + nm + ' ').includes(' ' + q + ' ') ? 2 : nm.includes(q) ? 3 : 4;
    }
    out.push([score, i, it]);
  }
  if (toks.length) out.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let note = '';
  if (!out.length && toks.length === 1 && SYN[toks[0]]) {
    const alts = SYN[toks[0]]; note = 'Showing related icons for "' + toks[0] + '": ' + alts.join(', ');
    for (let i = 0; i < ITEMS.length; i++) {
      const it = ITEMS[i];
      if (st.set !== 'all' && it.pi !== +st.set) continue;
      if (st.style !== 'all' && it.st !== st.style) continue;
      if (st.cat !== 'all' && it.cat !== st.cat) continue;
      const nm = ' ' + it.slug.replace(/-/g, ' ') + ' '; let k = -1;
      for (let a = 0; a < alts.length; a++) if (nm.includes(' ' + alts[a] + ' ')) { k = a; break; }
      if (k >= 0) out.push([k, i, it]);
    }
    out.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  }
  results = out.map(x => x[2]);
  shown = 0; $('#grid').innerHTML = '';
  $('#count').textContent = note ? results.length.toLocaleString() + ' icons. ' + note : (toks.length || st.set !== 'all' || st.style !== 'all' || st.cat !== 'all') ? results.length.toLocaleString() + ' of ' + TOTAL.toLocaleString() + ' icons' : TOTAL.toLocaleString() + ' icons';
  $('#empty').hidden = results.length > 0;
  writeHash(); more();
}

/* ---------- grid ---------- */
const pending = new Map(); // pack index -> Set of cards
function previewOpts() { return { preview: true, color: st.color, sw: st.sw || 0 }; }
function fillCard(card) {
  const it = results[+card.dataset.r]; const svg = buildSvg(it, previewOpts());
  if (svg) { const pv = card.querySelector('.pv'); pv.innerHTML = svg; pv.classList.remove('ph'); }
}
function more() {
  const end = Math.min(shown + PAGE, results.length); const grid = $('#grid'); const frag = document.createDocumentFragment();
  for (let r = shown; r < end; r++) {
    const it = results[r]; const card = document.createElement('div');
    card.className = 'card'; card.tabIndex = 0; card.dataset.r = r;
    card.dataset.sel = selected.has(key(it));
    card.innerHTML = `<div class="qa"><button class="qb qa-cp" type="button" title="Copy SVG code" aria-label="Copy ${it.slug} SVG code">${ICON_COPY}</button><button class="qb qa-dl" type="button" title="Download SVG" aria-label="Download ${it.slug} as SVG">${ICON_DL}</button></div><span class="chk" aria-hidden="true"></span><div class="pv ph"></div><div class="nm"></div><div class="sub"></div>`;
    card.querySelector('.nm').textContent = it.slug;
    card.querySelector('.sub').textContent = IDX.packs[it.pi].name.split(' ')[0] + ' · ' + STYLE_LABEL[it.st];
    frag.appendChild(card);
    if (HUB.data[IDX.packs[it.pi].id]) fillCard(card);
    else { if (!pending.has(it.pi)) pending.set(it.pi, new Set()); pending.get(it.pi).add(card); }
  }
  grid.appendChild(frag); shown = end; prefetch();
  for (const [pi, cards] of [...pending]) {
    if (HUB.data[IDX.packs[pi].id]) { cards.forEach(c => c.isConnected && fillCard(c)); pending.delete(pi); continue; }
    loadPack(pi).then(() => { const cs = pending.get(pi); if (cs) { cs.forEach(c => c.isConnected && fillCard(c)); pending.delete(pi); } }).catch(() => toast('Could not load an icon set. Check your connection.'));
  }
}
const idle = fn => ('requestIdleCallback' in window) ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 250);
function prefetch() { /* quietly load the icon sets the next few pages will need, so scrolling never waits */
  const need = new Set(), lim = Math.min(results.length, shown + PAGE * 3);
  for (let r = shown; r < lim; r++) need.add(results[r].pi);
  need.forEach(pi => { if (!HUB.data[IDX.packs[pi].id]) idle(() => loadPack(pi).catch(() => {})); });
}
new IntersectionObserver(es => { if (es[0].isIntersecting && shown < results.length) more(); }, { rootMargin: '600px' }).observe($('#sentinel'));

const ICON_COPY = '<svg viewBox="0 0 24 24"><rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5"/></svg>';
const ICON_DL = '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10.5l5 5 5-5"/><path d="M5 19.5h14"/></svg>';
let selectMode = false;
const quickSvg = it => buildSvg(it, { color: st.color, sw: st.sw || 0, size: st.size });

$('#grid').addEventListener('click', e => {
  const card = e.target.closest('.card'); if (!card) return;
  const it = results[+card.dataset.r];
  if (e.target.closest('.qa-dl')) { const svg = quickSvg(it); if (svg) { saveBlob(new Blob([svg], { type: 'image/svg+xml' }), fname(it)); toast(fname(it) + ' downloaded'); } return; }
  if (e.target.closest('.qa-cp')) { const svg = quickSvg(it); if (svg) copyText(svg, 'SVG code'); return; }
  if (selectMode) { toggleSel(it, !selected.has(key(it)), card); return; }
  openDlg(it);
});
$('#grid').addEventListener('keydown', e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('card')) {
    e.preventDefault(); const it = results[+e.target.dataset.r];
    if (selectMode) toggleSel(it, !selected.has(key(it)), e.target); else openDlg(it);
  }
});
function toggleSel(it, on, card) {
  if (on) selected.set(key(it), it); else selected.delete(key(it));
  if (card) card.dataset.sel = on;
  updateTray();
}
function updateTray() {
  $('#tray').hidden = !selectMode; $('#trayN').textContent = selected.size + ' selected'; $('#trayZip').disabled = selected.size === 0;
}
function paintCards(on) { document.querySelectorAll('.card').forEach(c => { c.dataset.sel = on ? selected.has(key(results[+c.dataset.r])) : false; }); }
function setSelectMode(on) {
  selectMode = on; $('#grid').classList.toggle('selecting', on);
  const b = $('#selMode'); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Done selecting' : 'Select multiple';
  $('#selAll').hidden = !on;
  if (!on) { selected.clear(); paintCards(false); }
  updateTray();
}
$('#selMode').onclick = () => setSelectMode(!selectMode);
$('#trayDone').onclick = () => setSelectMode(false);
$('#selAll').onclick = () => {
  const lim = Math.min(results.length, 500);
  for (let i = 0; i < lim; i++) selected.set(key(results[i]), results[i]);
  paintCards(true); updateTray(); toast(results.length > 500 ? 'Selected the first 500 results' : 'Selected ' + lim + ' icons');
};
$('#trayClear').onclick = () => { selected.clear(); paintCards(false); updateTray(); };
$('#trayZip').onclick = async () => {
  const items = [...selected.values()]; if (!items.length) return;
  const btn = $('#trayZip'); btn.disabled = true; btn.textContent = 'Preparing…';
  try {
    await Promise.all([...new Set(items.map(i => i.pi))].map(loadPack));
    const files = items.map(it => ({ name: 'svg-hub/' + IDX.packs[it.pi].id + '/' + fname(it), text: quickSvg(it) }));
    saveBlob(makeZip(files), 'svg-hub-icons.zip'); toast('Downloaded ' + files.length + ' icons');
  } catch (e) { toast('Something went wrong, please try again.'); }
  btn.disabled = selected.size === 0; btn.textContent = 'Download ZIP';
};

/* ---------- controls ---------- */
let t0; const debounced = fn => { clearTimeout(t0); t0 = setTimeout(fn, 140); };
$('#q').addEventListener('input', e => { st.q = e.target.value; debounced(runSearch); });
setSel.onchange = () => { st.set = setSel.value; runSearch(); };
catSel.onchange = () => { st.cat = catSel.value; runSearch(); };
stylesBox.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; st.style = b.dataset.v; syncControls(); runSearch(); });
function applyGlobalColor(txt, fromPicker) {
  const pc = parseColor(txt); const inp = $('#colTxt');
  if (!pc) { inp.setAttribute('aria-invalid', 'true'); return; }
  inp.removeAttribute('aria-invalid'); st.color = pc.cc ? '' : (pc.a < 1 ? txt : pc.hex);
  if (!fromPicker) inp.value = txt; if (!pc.cc) $('#colPick').value = pc.hex.toLowerCase();
  document.documentElement.style.setProperty('--icon', pc.cc ? '' : pc.hex); if (pc.cc) document.documentElement.style.removeProperty('--icon');
  updatePv(); document.querySelectorAll('.card').forEach(fillCard);
}
$('#colTxt').addEventListener('input', e => applyGlobalColor(e.target.value, false));
$('#colPick').addEventListener('input', e => { $('#colTxt').value = e.target.value.toUpperCase(); applyGlobalColor(e.target.value, true); });
$('#colReset').onclick = () => { $('#colTxt').value = ''; applyGlobalColor('', false); };
$('#sw').addEventListener('input', e => { st.sw = +e.target.value; $('#swv').textContent = st.sw ? st.sw : 'native'; document.querySelectorAll('.card').forEach(fillCard); });
$('#sz').onchange = e => { st.size = +e.target.value; };
document.addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) && !$('#dlg').open) { e.preventDefault(); $('#q').focus(); } });

/* ---------- helpers ---------- */
function saveBlob(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
let tt;
function toast(msg) {
  const t = $('#toast'); (($('#dlg').open ? $('#dlg') : document.body)).appendChild(t);
  t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1900);
}
async function copyText(txt, what) {
  try { await navigator.clipboard.writeText(txt); }
  catch (e) { const ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = 0; $('#dlg').open ? $('#dlg').appendChild(ta) : document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
  toast(what + ' copied');
}

/* ---------- detail dialog ---------- */
const dlg = $('#dlg');
let cur = null;
$('#swatches').innerHTML = '<button class="sw cc" type="button" data-c="">currentColor</button>' + PRESETS.map(c => `<button class="sw" type="button" data-c="${c}" style="background:${c}" aria-label="Use ${c}"></button>`).join('');
async function openDlg(it) {
  const o = { it, color: st.color, size: st.size, sw: st.sw || 0, bg: 'none', bgColor: '#1E293B', pad: 0.25 };
  cur = o; $('#dTitle').textContent = it.slug;
  const p = IDX.packs[it.pi];
  $('#dMeta').textContent = STYLE_LABEL[it.st] + ' · ' + it.cat + ' · ' + p.name + ' (' + p.lic + ')';
  $('#dColTxt').value = o.color; $('#dSize').value = o.size; $('#dBg').value = 'none'; $('#dBgTxt').value = '#1E293B'; $('#dPad').value = 25;
  setStageBg('light'); dlg.showModal();
  try { await loadPack(it.pi); } catch (e) { toast('Could not load this icon set'); return; }
  const r = rec(it); const stroked = r.k === 's' && Number(r.sw) > 0;
  $('#dSwWrap').hidden = !stroked; o.sw = stroked ? (o.sw || Number(r.sw)) : 0; $('#dSw').value = o.sw || r.sw;
  refresh(true);
}
function refresh(fromOpen) {
  if (!cur) return; const o = cur;
  const svg = buildSvg(o.it, { color: o.color, size: o.size, sw: o.sw, bg: o.bg, bgColor: o.bgColor, pad: o.pad });
  if (!svg) return;
  const pv = buildSvg(o.it, { preview: true, color: o.color, sw: o.sw, bg: o.bg, bgColor: o.bgColor, pad: o.pad });
  $('#dPrev').innerHTML = pv.replace('<svg', '<svg style="color:inherit"');
  $('#dCode').value = svg; o.svg = svg;
  $('#dSwv').textContent = o.sw || ''; $('#dPadv').textContent = Math.round(o.pad * 100) + '%';
  $('#dPadWrap').hidden = o.bg === 'none';
  const pc = parseColor(o.color); const conv = $('#conv');
  if (pc && !pc.cc) {
    const items = [pc.hex, `rgb(${pc.r}, ${pc.g}, ${pc.b})`, hsl(pc.r, pc.g, pc.b)];
    conv.innerHTML = items.map(x => `<button class="chip" type="button" data-c="${x}" title="Copy">${x}</button>`).join('');
    if (document.activeElement !== $('#dColPick')) $('#dColPick').value = pc.hex.toLowerCase();
  } else conv.innerHTML = '<span class="muted">Uses currentColor, so it takes the colour of the text around it.</span>';
}
function setStageBg(v) { $('#stage').dataset.bg = v; $('#stageBg').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v))); }
$('#stageBg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setStageBg(b.dataset.v); });
$('#dClose').onclick = () => dlg.close();
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => { document.body.appendChild($('#toast')); });
$('#dColTxt').addEventListener('input', e => { const v = e.target.value; const pc = parseColor(v); if (!pc) { e.target.setAttribute('aria-invalid', 'true'); return; } e.target.removeAttribute('aria-invalid'); cur.color = pc.cc ? '' : (pc.a < 1 ? v : pc.hex); refresh(); });
$('#dColPick').addEventListener('input', e => { cur.color = e.target.value.toUpperCase(); $('#dColTxt').value = cur.color; $('#dColTxt').removeAttribute('aria-invalid'); refresh(); });
$('#swatches').addEventListener('click', e => { const b = e.target.closest('.sw'); if (!b) return; cur.color = b.dataset.c; $('#dColTxt').value = cur.color; $('#dColTxt').removeAttribute('aria-invalid'); refresh(); });
$('#conv').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) copyText(b.dataset.c, b.dataset.c); });
$('#dSize').addEventListener('input', e => { cur.size = Math.max(8, Math.min(2048, +e.target.value || 64)); refresh(); });
$('#dSw').addEventListener('input', e => { cur.sw = +e.target.value; refresh(); });
$('#dBg').addEventListener('change', e => { cur.bg = e.target.value; refresh(); });
function setBg(v) { const pc = parseColor(v); if (!pc || pc.cc) { $('#dBgTxt').setAttribute('aria-invalid', 'true'); return; } $('#dBgTxt').removeAttribute('aria-invalid'); cur.bgColor = pc.hex; $('#dBgPick').value = pc.hex.toLowerCase(); refresh(); }
$('#dBgTxt').addEventListener('input', e => setBg(e.target.value));
$('#dBgPick').addEventListener('input', e => { $('#dBgTxt').value = e.target.value.toUpperCase(); setBg(e.target.value); });
$('#dPad').addEventListener('input', e => { cur.pad = +e.target.value / 100; refresh(); });

$('#aSvg').onclick = () => { saveBlob(new Blob([cur.svg], { type: 'image/svg+xml' }), fname(cur.it)); toast(fname(cur.it) + ' downloaded'); };
$('#aCopy').onclick = () => copyText(cur.svg, 'SVG code');
$('#aUri').onclick = () => copyText('data:image/svg+xml,' + encodeURIComponent(cur.svg), 'Data URI');
$('#aJsx').onclick = () => copyText(cur.svg.replace(/\sxmlns="[^"]*"/, '').replace(/\s([a-z]+(?:-[a-z]+)+)=/g, (m, n) => ' ' + n.replace(/-([a-z])/g, (_, c) => c.toUpperCase()) + '=').replace(/<svg /, '<svg {...props} '), 'JSX');
$('#aPng').onclick = async () => {
  try {
    const svg = cur.svg.split('currentColor').join('#000000'); const m = svg.match(/width="([\d.]+)" height="([\d.]+)"/);
    const w = Math.round(+m[1]), h = Math.round(+m[2]); const img = new Image(); const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h); URL.revokeObjectURL(url);
    c.toBlob(b => { saveBlob(b, fname(cur.it).replace(/\.svg$/, '.png')); toast('PNG downloaded'); }, 'image/png');
  } catch (e) { toast('PNG export failed in this browser'); }
};

/* ---------- keep icons visible: backdrop when the colour clashes with the theme ---------- */
function updatePv() {
  const pc = parseColor(st.color); let v = '';
  if (pc && !pc.cc) {
    const L = (0.2126 * pc.r + 0.7152 * pc.g + 0.0722 * pc.b) / 255; const dark = document.documentElement.dataset.theme !== 'light';
    if (dark && L < 0.34) v = 'onlight'; else if (!dark && L > 0.72) v = 'ondark';
  }
  document.documentElement.dataset.pv = v;
}
/* ---------- theme + floating bubbles ---------- */
const root = document.documentElement;
function setTheme(v) { root.dataset.theme = v; updatePv(); try { localStorage.setItem('hub-theme', v); } catch (e) {} const b = $('#theme'); if (b) { b.setAttribute('aria-label', 'Switch to ' + (v === 'dark' ? 'light' : 'dark') + ' theme'); b.dataset.mode = v; } }
$('#theme').addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));
setTheme(root.dataset.theme || 'dark');
(function bubbles() {
  const host = $('#bubbles'); if (!host || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const n = innerWidth < 760 ? 3 : 6;
  for (let i = 0; i < n; i++) {
    const b = document.createElement('span'); const s = 12 + Math.random() * 34;
    b.style.cssText = `--s:${s.toFixed(0)}px;--l:${(Math.random() * 100).toFixed(1)}%;--d:${(9 + Math.random() * 8).toFixed(1)}s;--dl:${(-Math.random() * 12).toFixed(1)}s;--x:${(Math.random() * 60 - 30).toFixed(0)}px`;
    host.appendChild(b);
  }
})();

/* ---------- boot ---------- */
readHash(); syncControls(); runSearch();
window.addEventListener('hashchange', () => { const before = JSON.stringify(st); const keep = { color: st.color, sw: st.sw, size: st.size }; readHash(); if (JSON.stringify(st) !== before) { syncControls(); runSearch(); } });
})();
