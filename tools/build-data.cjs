/* Builds data/*.js from react-icons (+ the custom originals set).
   Usage:  npm i react-icons react react-dom   then   node tools/build-data.cjs        */
const fs = require('fs'), path = require('path');
const R = require('react'), S = require('react-dom/server');
const OUT = path.join(__dirname, '..', 'data');
fs.mkdirSync(OUT, { recursive: true });

const PACKS = [
  { id:'lu', mod:'lu',  name:'Lucide',            lic:'ISC',         url:'https://lucide.dev',                          licUrl:'https://github.com/lucide-icons/lucide/blob/main/LICENSE' },
  { id:'tb', mod:'tb',  name:'Tabler Icons',      lic:'MIT',         url:'https://tabler.io/icons',                     licUrl:'https://github.com/tabler/tabler-icons/blob/main/LICENSE' },
  { id:'hi', mod:'hi2', name:'Heroicons',         lic:'MIT',         url:'https://heroicons.com',                       licUrl:'https://github.com/tailwindlabs/heroicons/blob/master/LICENSE' },
  { id:'pi', mod:'pi',  name:'Phosphor',          lic:'MIT',         url:'https://phosphoricons.com',                   licUrl:'https://github.com/phosphor-icons/core/blob/main/LICENSE' },
  { id:'fi', mod:'fi',  name:'Feather',           lic:'MIT',         url:'https://feathericons.com',                    licUrl:'https://github.com/feathericons/feather/blob/main/LICENSE' },
  { id:'bs', mod:'bs',  name:'Bootstrap Icons',   lic:'MIT',         url:'https://icons.getbootstrap.com',              licUrl:'https://github.com/twbs/icons/blob/main/LICENSE' },
  { id:'md', mod:'md',  name:'Material Design',   lic:'Apache-2.0',  url:'https://fonts.google.com/icons',              licUrl:'https://github.com/google/material-design-icons/blob/master/LICENSE' },
  { id:'ri', mod:'ri',  name:'Remix Icon',        lic:'Apache-2.0',  url:'https://remixicon.com',                       licUrl:'https://github.com/Remix-Design/RemixIcon/blob/master/License' },
  { id:'io', mod:'io5', name:'Ionicons',          lic:'MIT',         url:'https://ionic.io/ionicons',                   licUrl:'https://github.com/ionic-team/ionicons/blob/main/LICENSE' },
  { id:'ai', mod:'ai',  name:'Ant Design Icons',  lic:'MIT',         url:'https://ant.design/components/icon',          licUrl:'https://github.com/ant-design/ant-design-icons/blob/master/LICENSE' },
  { id:'bi', mod:'bi',  name:'Boxicons',          lic:'MIT',         url:'https://boxicons.com',                        licUrl:'https://github.com/atisawd/boxicons/blob/master/LICENSE' },
  { id:'rx', mod:'rx',  name:'Radix Icons',       lic:'MIT',         url:'https://icons.radix-ui.com',                  licUrl:'https://github.com/radix-ui/icons/blob/master/LICENSE' },
  { id:'go', mod:'go',  name:'Octicons',          lic:'MIT',         url:'https://primer.style/foundations/icons',      licUrl:'https://github.com/primer/octicons/blob/main/LICENSE' },
  { id:'sl', mod:'sl',  name:'Simple Line Icons', lic:'MIT',         url:'https://simplelineicons.github.io',           licUrl:'https://github.com/thesabbir/simple-line-icons/blob/master/LICENSE.md' },
  { id:'cg', mod:'cg',  name:'css.gg',            lic:'MIT',         url:'https://css.gg',                              licUrl:'https://github.com/astrit/css.gg/blob/master/LICENSE' },
  { id:'tf', mod:'tfi', name:'Themify Icons',     lic:'MIT',         url:'https://themify.me/themify-icons',            licUrl:'https://github.com/lykmapipo/themify-icons/blob/master/LICENSE' },
  { id:'gr', mod:'gr',  name:'Grommet Icons',     lic:'Apache-2.0',  url:'https://icons.grommet.io',                    licUrl:'https://github.com/grommet/grommet-icons/blob/master/LICENSE' },
  { id:'im', mod:'im',  name:'IcoMoon Free',      lic:'CC BY 4.0',   url:'https://icomoon.io/#preview-free',            licUrl:'https://github.com/Keyamoon/IcoMoon-Free/blob/master/License.txt' },
  { id:'wi', mod:'wi',  name:'Weather Icons',     lic:'SIL OFL 1.1', url:'https://erikflowers.github.io/weather-icons', licUrl:'https://scripts.sil.org/OFL' },
];

const BRAND = new Set(('brand logo facebook twitter instagram youtube github gitlab bitbucket google apple microsoft windows android whatsapp telegram tiktok snapchat pinterest reddit spotify amazon paypal stripe visa mastercard skype slack discord dropbox twitch vimeo wordpress chrome firefox safari yahoo tumblr behance dribbble figma npm docker linkedin codepen zhihu yuque weibo wechat alipay taobao dingtalk aliwangwang flickr lastfm soundcloud xbox playstation ubuntu linux codesandbox sketch framer bluesky mastodon threads xing qq social icomoon evernote trello atlassian jira notion shopify').split(' '));

const CATS = [
 ['Love & Family','heart love wedding ring marriage couple family baby bride groom cake gift rose kiss hug child children kid parent mother father romance valentine engagement dating'],
 ['Security & Privacy','lock unlock locked shield key password fingerprint eye privacy security secure safe protect verified verify passkey incognito hidden visibility spy'],
 ['Finance & Payments','money cash dollar euro rupee pound yen coin coins wallet bank credit card payment receipt invoice bill finance currency piggy savings atm bitcoin'],
 ['Communication','mail email envelope message chat comment phone call sms inbox send bell notification voicemail speech megaphone forum talk telephone bubble'],
 ['Time & Calendar','calendar clock time watch timer alarm hourglass schedule history date event stopwatch'],
 ['Maps & Places','map pin location marker place navigation compass globe world earth building home house city hotel office flag route road directions gps address street'],
 ['People & Profile','user users person people profile account avatar man woman male female group team contact identity id badge face smile emoji mood'],
 ['Files & Documents','file files folder document doc page clipboard note notebook paper pdf archive attachment paperclip report text sheet copy paste'],
 ['Commerce & Shopping','cart shopping bag store shop basket tag price sale discount purchase order delivery package box truck'],
 ['Data & Charts','chart graph bar pie analytics statistics trending dashboard table database data percent activity'],
 ['Media & Audio','play pause stop music video camera image photo picture film movie audio volume mic microphone speaker headphones record gallery tv radio'],
 ['Editing & Text','edit pencil pen bold italic underline align font paragraph type format quote heading link brush paint eraser crop scissors cut highlighter list indent'],
 ['Devices & Tech','mobile laptop computer desktop tablet monitor keyboard mouse printer wifi bluetooth battery server cpu chip usb cloud network router plug power signal code terminal bug git api screen smartphone'],
 ['Health & Medical','health medical hospital pulse pill medicine syringe stethoscope doctor bandage virus dna thermometer wheelchair ambulance'],
 ['Education & Work','book books school graduation education study learn briefcase work job business certificate award medal trophy library teacher student university'],
 ['Food & Drink','food restaurant coffee tea cup pizza burger fruit wine beer cooking chef utensils fork spoon drink bottle meal egg'],
 ['Travel & Transport','car bus train plane flight airplane bike bicycle ship boat taxi subway rocket travel luggage suitcase passport ticket fuel parking'],
 ['Weather & Nature','sun moon cloud rain snow storm wind thunder lightning weather temperature fire leaf tree plant flower water drop mountain wave umbrella'],
 ['Status & Alerts','check tick success error warning alert info help question exclamation ban block cancel close'],
 ['Arrows','arrow arrows chevron caret corner move undo redo rotate expand collapse back forward swap sort up down left right'],
 ['Interface & Actions','plus minus add remove delete trash search filter menu settings cog gear sliders toggle switch more dots ellipsis share download upload save refresh reload sync'],
 ['Shapes & Symbols','circle square triangle star hexagon diamond polygon shape rectangle octagon pentagon dot bookmark'],
 ['Tools & Objects','tool tools wrench hammer screwdriver light bulb lamp magnet scale lightbulb ruler'],
];
const CAT_NAMES = CATS.map(c => c[0]).concat(['Other']);
const CAT_SETS = CATS.map(c => new Set(c[1].split(' ')));
function categorise(tokens) {
  const all = tokens.concat(tokens.map(x => x.replace(/s$/, '')));
  for (let i = 0; i < CAT_SETS.length; i++) for (const w of all) if (CAT_SETS[i].has(w)) return i;
  return CAT_NAMES.length - 1;
}

const STYLES = ['outline','filled','duotone','thin','light','bold','sharp'];
const sIdx = s => STYLES.indexOf(s);
const tokenize = (name, pre) => (name.slice(pre).match(/[A-Z]+(?![a-z])|[A-Z]?[a-z]+|\d+/g) || []).map(x => x.toLowerCase());

function classify(pack, toks) {
  const first = toks[0], last = toks[toks.length - 1];
  switch (pack) {
    case 'lu': case 'fi': case 'sl': case 'cg': case 'tf': case 'gr': case 'rx': return ['outline', toks];
    case 'tb': return last === 'filled' ? ['filled', toks.slice(0, -1)] : ['outline', toks];
    case 'hi': return first === 'outline' ? ['outline', toks.slice(1)] : first === 'mini' ? ['filled', toks.slice(1)] : ['filled', toks];
    case 'pi': { const m = { thin:'thin', light:'light', fill:'filled', duotone:'duotone', bold:'bold' }; return m[last] ? [m[last], toks.slice(0, -1)] : ['outline', toks]; }
    case 'bs': return [toks.includes('fill') ? 'filled' : 'outline', toks.filter(x => x !== 'fill')];
    case 'md': return first === 'outline' ? ['outline', toks.slice(1)] : ['filled', toks];
    case 'ri': return last === 'line' ? ['outline', toks.slice(0, -1)] : last === 'fill' ? ['filled', toks.slice(0, -1)] : ['outline', toks];
    case 'io': return last === 'outline' ? ['outline', toks.slice(0, -1)] : last === 'sharp' ? ['sharp', toks.slice(0, -1)] : ['filled', toks];
    case 'ai': return first === 'outline' ? ['outline', toks.slice(1)] : first === 'fill' ? ['filled', toks.slice(1)] : first === 'twotone' ? ['duotone', toks.slice(1)] : ['outline', toks];
    case 'bi': return first === 'solid' ? ['filled', toks.slice(1)] : ['outline', toks];
    default: return ['filled', toks];
  }
}

function cleanBody(inner) {
  inner = inner.replace(/<path[^>]*d="M0 0h24v24H0z"[^>]*><\/path>/g, '');
  inner = inner.replace(/<(\w+)([^>]*)><\/\1>/g, '<$1$2/>');
  return inner.replace(/<g\/>/g, '');
}
const DROP = new Set(['stroke','fill','stroke-width','viewBox','height','width','xmlns','aria-hidden','version','id','x','y','xml:space','style','focusable','xmlns:xlink','enable-background']);
function parseRoot(tag) {
  const o = { extra: '' };
  for (const m of tag.matchAll(/([\w:-]+)="([^"]*)"/g)) {
    const [, k, v] = m;
    if (k === 'fill') o.fill = v; else if (k === 'stroke-width') o.sw = v; else if (k === 'viewBox') o.vb = v;
    else if (!DROP.has(k)) o.extra += ` ${k}="${v}"`;
  }
  return o;
}
const mostCommon = arr => { const c = new Map(); let best = '', n = 0; for (const x of arr) { const k = String(x); const v = (c.get(k) || 0) + 1; c.set(k, v); if (v > n) { n = v; best = k; } } return best; };

const index = { styles: STYLES, cats: CAT_NAMES, packs: [] };
const BODY_BAD = /(mask|clipPath|<defs|url\(#| id=)/;

function addPack(meta, records) {
  const seen = new Set(), recs = [];
  for (const r of records) { const key = r.slug + '|' + r.style; if (seen.has(key)) continue; seen.add(key); recs.push(r); }
  recs.sort((a, b) => a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : sIdx(a.style) - sIdx(b.style));
  const dvb = mostCommon(recs.map(r => r.vb)), dsw = mostCommon(recs.map(r => r.sw)), dex = mostCommon(recs.map(r => r.extra));
  const rows = recs.map(r => {
    const row = [r.body, r.k, r.vb === dvb ? '' : r.vb, r.sw === dsw ? '' : r.sw, r.extra === dex ? '' : (r.extra === '' ? '-' : r.extra)];
    while (row.length > 2 && row[row.length - 1] === '') row.pop();
    return row;
  });
  const entry = { id: meta.id, name: meta.name, lic: meta.lic, url: meta.url, licUrl: meta.licUrl, count: recs.length, n: recs.map(r => r.slug), s: recs.map(r => sIdx(r.style)), c: recs.map(r => r.cat) };
  if (recs.some(r => r.alias)) entry.a = recs.map(r => r.alias || '');
  index.packs.push(entry);
  const file = path.join(OUT, `pack-${meta.id}.js`);
  fs.writeFileSync(file, `HUB.reg(${JSON.stringify(meta.id)},${JSON.stringify({ d: { vb: dvb, sw: dsw, ex: dex }, i: rows })});\n`);
  console.log(meta.id.padEnd(3), String(recs.length).padStart(5), 'icons', (fs.statSync(file).size / 1e6).toFixed(2) + ' MB');
}

// 1. original set
{
  const ICONS = (new Function(fs.readFileSync(path.join(__dirname, 'hub-originals.src.js'), 'utf8') + ';return ICONS;'))();
  const recs = ICONS.map(([name, , alias, body]) => ({ slug: name, style: 'outline', k: 's', body, vb: '0 0 24 24', sw: '1.75', extra: ' stroke-linecap="round" stroke-linejoin="round"', cat: categorise(name.split('-').concat(alias.split(' '))), alias }));
  addPack({ id: 'am', name: 'Hub Originals', lic: 'Original work, free to use', url: '', licUrl: '' }, recs);
}

// 2. open-source sets via react-icons
let skipped = 0;
for (const meta of PACKS) {
  const mod = require('react-icons/' + meta.mod);
  const pre = meta.mod === 'tfi' ? 3 : 2;
  const recs = [];
  for (const name of Object.keys(mod)) {
    if (typeof mod[name] !== 'function') continue;
    const toks0 = tokenize(name, pre);
    if (toks0.some(t => BRAND.has(t))) { skipped++; continue; }
    const [style, toks] = classify(meta.id, toks0);
    if (!toks.length) continue;
    const html = S.renderToStaticMarkup(R.createElement(mod[name]));
    const m = html.match(/^<svg([^>]*)>([\s\S]*)<\/svg>$/);
    if (!m) continue;
    const root = parseRoot(m[1]); const body = cleanBody(m[2]);
    if (!body || BODY_BAD.test(body)) { skipped++; continue; }
    recs.push({ slug: toks.join('-'), style, k: root.fill === 'none' ? 's' : 'f', body, vb: root.vb || '0 0 24 24', sw: root.sw || '0', extra: root.extra, cat: categorise(toks) });
  }
  addPack(meta, recs);
}
console.log('skipped (brands / masked):', skipped);
fs.writeFileSync(path.join(OUT, 'index.js'), 'window.HUB=window.HUB||{};HUB.index=' + JSON.stringify(index) + ';\n');
const total = index.packs.reduce((a, p) => a + p.count, 0);
console.log('TOTAL icons:', total);
fs.writeFileSync(path.join(OUT, 'total.txt'), String(total));
