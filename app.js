/* 共用介面＋平面課程地圖。3D 不夜城在 island.js，切換時才載入。 */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const S = {P: DATA[0], mode: 'map', car: null, ab: null, sem: null, play: false, sel: null, stars: new Set()};
let timer = 0, hover = null, geo = null;
try { JSON.parse(localStorage.getItem('cyut-course-stars') || '[]').forEach(x => S.stars.add(x)); } catch (e) {}
const byId = id => { const [k, i] = id.split(':'); return DATA.find(p => p.key === k)?.courses[+i]; };

/* ---- 哪些課要亮 ---- */
const pass = c => (S.car === null || c.req || c.d.includes(S.car)) && (!S.ab || c.tags.some(t => t.k === S.ab.kind && t.v.includes(S.ab.lv)));
const lit = c => pass(c) && (S.sem === null || (S.play ? c.s <= S.sem : c.s === S.sem));
const filtering = () => S.car !== null || !!S.ab || S.sem !== null;
function chain(i) { const cs = S.P.courses, out = [i]; let k = i; while (cs[k].prev >= 0) out.unshift(k = cs[k].prev); k = i; while (cs[k].next >= 0) out.push(k = cs[k].next); return out; }

/* ---- 控制列 ---- */
$('#progs').innerHTML = DATA.map((p, i) => `<button class="prog" id="prog-${p.key}" data-i="${i}" style="--c:${p.dark}" aria-pressed="false"><b>${p.nm}</b><small>${p.courses.length} 門課</small></button>`).join('');
$('#progs').onclick = e => { const b = e.target.closest('.prog'); if (b) { load(DATA[b.dataset.i]); island('goProgram'); } };

function load(p) {
  stop(); Object.assign(S, {P: p, car: null, ab: null, sem: null, sel: null});
  const r = document.documentElement.style; r.setProperty('--p', p.dark); r.setProperty('--p2', p.mid);
  $$('.prog').forEach(b => b.setAttribute('aria-pressed', DATA[b.dataset.i] === p));
  $('#cars').innerHTML = `<button class="car" data-k="" style="--c:${p.dark}"><em>全</em>全部</button>` + p.careers.map((k, i) => `<button class="car" id="car-${i}" data-k="${i}" style="--c:${k.color}" title="${esc(k.lines[0])}"><em>${k.code}</em>${esc(k.name)}</button>`).join('');
  $('#abPop').innerHTML = ['AC', 'BC'].map(K => `<div><h3>${ABILITY[K].label}</h3><div class="cps">` + ABILITY[K].items.map(it => { const n = p.courses.filter(c => c.tags.some(t => t.k === K && t.v.includes(it.lv))).length; return n ? `<button class="cp" data-c="${it.code}" style="--f:${it.f};--t:${it.c}"><em>${it.code}</em>${it.name}<small>${n} 門</small></button>` : ''; }).join('') + '</div></div>').join('');
  $('#steps').innerHTML = `<button class="play" id="play"></button><button class="st" data-s="">全部</button>` + p.sems.map((s, i) => `<button class="st" data-s="${i}" aria-label="${s.full}">${s.short}</button>`).join('');
  geo = null; hover = null; renderMap(); renderDeck(); hash(); update(); measure();
}
$('#cars').onclick = e => { const b = e.target.closest('.car'); if (b) setCar(b.dataset.k === '' ? null : +b.dataset.k); };
function setCar(k) { S.car = k === S.car ? null : k; update('career'); }
$('#abBtn').onclick = () => popAb($('#abPop').hidden);
function popAb(on) { $('#abPop').hidden = !on; $('#abBtn').setAttribute('aria-expanded', on); }
$('#abPop').onclick = e => { const b = e.target.closest('.cp'); if (b) { setAb(b.dataset.c); popAb(false); } };
function setAb(code) { S.ab = S.ab?.code === code ? null : ABILITY[code.slice(0, 2)].items[code[2] - 1]; update('ability'); }
$('#steps').onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'play') return S.play ? (stop(), update()) : play();
  stop(); const k = b.dataset.s === '' ? null : +b.dataset.s; setSem(k === S.sem ? null : k);
};
function setSem(k) { S.sem = k; S.sel = null; update('sem'); toSheet(k); }
function play() {
  stop(); S.play = true; S.sel = null; let k = 0;
  const tick = () => {
    if (k >= S.P.sems.length) { const n = S.P.courses.filter(lit).length; stop(); S.sem = null; update('done'); $('#status').innerHTML = `走完 <b>${S.P.sems.length}</b> 個學期，一共點亮 <b>${n}</b> 門課。`; return; }
    S.sem = k; update('sem'); toSheet(k); k++; timer = setTimeout(tick, S.mode === 'island' ? 3000 : 1700);
  }; tick();
}
function stop() { clearTimeout(timer); S.play = false; }
function select(i, from) { S.sel = i; if (S.play) { stop(); S.sem = null; } if (S.mode === 'island' && i !== null && S.sem !== null) S.sem = S.P.courses[i].s; update('select', from); if (i !== null && S.mode === 'map' && from !== 'map') { const el = [...$$('.cc')].find(b => +b.dataset.i === i && b.offsetParent); el?.scrollIntoView({block: 'center', inline: 'center', behavior: calm ? 'auto' : 'smooth'}); } }
function star(id) { S.stars.has(id) ? S.stars.delete(id) : S.stars.add(id); try { localStorage.setItem('cyut-course-stars', JSON.stringify([...S.stars])); } catch (e) {} update('star'); }

/* ---- 搜尋：課名、類組、職位 ---- */
$('#q').oninput = () => {
  const q = $('#q').value.trim().toLowerCase(), box = $('#hits'); if (!q) { box.hidden = true; return; }
  const out = [];
  [S.P, ...DATA.filter(p => p !== S.P)].forEach(p => {
    p.careers.forEach((k, i) => { if ((k.name + k.lines.slice(0, 2).join(' ')).toLowerCase().includes(q)) out.push(`<button class="hit" data-p="${p.key}" data-k="${i}"><b>${k.code} ${esc(k.name)}</b><small>${p.nm}・${esc(k.lines[1])}</small></button>`); });
    p.courses.forEach(c => { if (c.name.toLowerCase().includes(q)) out.push(`<button class="hit" data-p="${p.key}" data-i="${c.i}"><b>${esc(c.name)}</b><small>${p.nm}・${p.sems[c.s].full}・${c.req ? '必修' : '選修'}</small></button>`); });
  });
  box.innerHTML = out.slice(0, 24).join('') || '<p class="none">沒有符合的課程或職位，換個關鍵字試試。</p>'; box.hidden = false;
};
$('#q').onfocus = $('#q').oninput;
$('#q').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) $('#hits .hit')?.click(); };
$('#hits').onclick = e => {
  const b = e.target.closest('.hit'); if (!b) return; $('#hits').hidden = true; $('#q').value = '';
  const p = DATA.find(x => x.key === b.dataset.p); if (p !== S.P) load(p); else { stop(); S.sem = null; S.ab = null; S.car = null; S.sel = null; }
  if (b.dataset.k) { update(); setCar(+b.dataset.k); } else select(+b.dataset.i, 'search');
};
addEventListener('pointerdown', e => { if (!e.target.closest('.find')) $('#hits').hidden = true; if (!e.target.closest('.abil')) popAb(false); });
addEventListener('keydown', e => { if (e.key !== 'Escape' || $('#mine').open) return; if (!$('#hits').hidden) $('#hits').hidden = true; else if (!$('#abPop').hidden) popAb(false); else if (S.sel !== null) select(null); });

/* ---- 平面地圖 ---- */
/* 課名只在詞與詞之間換行，(一)、※ 不落單拆開 */
const seg = window.Intl?.Segmenter ? new Intl.Segmenter('zh-Hant', {granularity: 'word'}) : null;
const nameHTML = x => { const m = x.match(/^(.*?)([(（][一二三四五六七八][)）]|※)?$/); return (seg ? [...seg.segment(m[1])].map(w => esc(w.segment)).join('<wbr>') : esc(m[1])) + (m[2] ? (m[2] === '※' ? '\u2060※' : `<wbr><i>${m[2]}</i>`) : ''); };
const cardHTML = (c, st) => `<button class="cc${c.req ? ' req' : ''}" data-i="${c.i}" style="${st};--cf:${c.req ? S.P.soft : '#fff'};--cb:${c.req ? S.P.mid : S.P.line}" aria-label="${esc(c.name)}"><span class="nm"><span>${c.lines.map(nameHTML).join('<br>')}</span></span><span class="tg">${c.tags.map(t => `<span style="--f:${t.f};--t:${t.c}">${esc(t.x)}</span>`).join('')}</span>${c.d.length ? `<span class="dots">${c.d.map(n => `<span style="--c:${S.P.careers[n].color}">${n + 1}</span>`).join('')}</span>` : `<span class="dots">${c.req ? '<em>必修</em>' : ''}</span>`}</button>`;
function renderMap() {
  const P = S.P, N = P.sems.length, map = $('#map'), cols = ['60px'], zc = [], lw = P.courses.some(c => c.tags.some(t => t.x.length > 4)) ? 128 : 78; let col = 2;
  P.zones.forEach((z, i) => { if (i) { cols.push('3px'); col++; } zc.push(col); for (let l = 0; l < z.lanes; l++) cols.push(`minmax(${lw}px,1fr)`); col += z.lanes; });
  const nl = P.zones.reduce((a, z) => a + z.lanes, 0);
  map.style.cssText = `grid-template-columns:${cols.join(' ')};grid-template-rows:auto repeat(${N},minmax(88px,auto)) 28px auto;min-width:${60 + nl * lw + cols.length * 5 + 8}px`;
  let h = P.sems.map((s, i) => `<button class="sh${i % 2 ? ' alt' : ''}" data-s="${i}" title="只看這個學期" style="grid-column:1;grid-row:${i + 2}">${s.y}\n${s.t}${s.x ? '\n' + s.x : ''}</button>`).join('') + `<div class="ch" style="grid-column:1;grid-row:${N + 3}">${esc(P.careerHead)}</div>`;
  P.zones.forEach((z, i) => { const c = `${zc[i]}/${zc[i] + z.lanes}`; h += `<div class="zb" style="grid-column:${c};grid-row:1/${N + 3};--zf:${z.fill}"></div><div class="zl" style="grid-column:${c};grid-row:1"><b>${esc(z.name)}</b><small>${esc(z.sub)}</small></div><div class="zt" style="grid-column:${c};grid-row:${N + 3}">${z.to.map(k => `<button class="tc" data-k="${k}" style="--c:${P.careers[k].color}" aria-label="${esc(P.careers[k].code + ' ' + P.careers[k].name)}">${P.careers[k].code}</button>`).join('')}</div>`; });
  h += P.courses.map(c => cardHTML(c, `grid-column:${zc[c.z] + c.l};grid-row:${c.s + 2}`)).join('') + '<svg id="lines" aria-hidden="true"></svg>';
  map.innerHTML = h;
  const e = P.courses.find(c => !c.req);
  $('#legend').innerHTML = `<span><i style="background:${P.soft};border:2px solid ${P.mid}"></i>必修</span>${e ? `<span><i style="background:#fff;border:1.5px solid ${P.line}"></i>選修</span>` : ''}<span>圓點數字＝建議修習之${P.term}</span><span>底部色塊＝課群通往的${P.term}，可點選</span>`;
}
function renderDeck() {
  $('#deck').innerHTML = S.P.sems.map((s, i) => { const cs = S.P.courses.filter(c => c.s === i); return `<section class="sheet" data-s="${i}"><h2>${s.full}<small>${cs.length} 門課</small></h2>${cs.map(c => cardHTML(c, '')).join('')}</section>`; }).join('');
}
function toSheet(k) { if (k !== null && S.mode === 'map' && $('#deck').offsetParent) { const d = $('#deck'), s = d.children[k]; d.scrollTo({left: s.offsetLeft - (d.clientWidth - s.clientWidth) / 2, behavior: calm ? 'auto' : 'smooth'}); } }
$('#mapview').onclick = e => {
  const c = e.target.closest('.cc'); if (c) return select(+c.dataset.i === S.sel ? null : +c.dataset.i, 'map');
  const t = e.target.closest('.tc'); if (t) return setCar(+t.dataset.k);
  const s = e.target.closest('.sh'); if (s) { stop(); setSem(+s.dataset.s === S.sem ? null : +s.dataset.s); }
};
$('#map').addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const c = e.target.closest('.cc'), i = c ? +c.dataset.i : null; if (i !== hover) { hover = i; paint(); } });
$('#map').addEventListener('pointerleave', () => { if (hover !== null) { hover = null; paint(); } });

function measure() {
  const map = $('#map'); if (!map.offsetParent) return;
  map.style.setProperty('--ch', 'auto'); map.style.setProperty('--ch', Math.max(...$$('#map .cc').map(el => el.offsetHeight)) + 'px');   // 全圖課程卡同高
  const r = el => ({x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight});
  geo = {c: $$('#map .cc').map(r), z: $$('#map .zb').map(r), t: $$('#map .zt').map(r), w: $('#map').scrollWidth, h: $('#map').scrollHeight}; draw();
}
function draw() {
  const svg = $('#lines'); if (!geo || !svg) return; svg.setAttribute('width', geo.w); svg.setAttribute('height', geo.h);
  const P = S.P, A = filtering(), on = P.courses.map(lit), kc = S.car !== null ? P.careers[S.car].color : null, path = chainNow(); let s = '';
  const line = (d, x, y, col, w, op, dash) => s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" opacity="${op}"${dash ? ' stroke-dasharray="4 3"' : ''}/><path d="M${x} ${y}l-4.5 -8h9z" fill="${col}" opacity="${op}"/>`;
  P.links.forEach(([a, b]) => {
    const g = geo.c[a], x = g.x + g.w / 2, y1 = b < 0 ? geo.z[P.courses[a].z].y + geo.z[P.courses[a].z].h - 14 : geo.c[b].y - 2;
    const ok = on[a] && (b < 0 || on[b]), hot = path.includes(a) && (b < 0 || path.includes(b));
    line(`M${x} ${g.y + g.h + 2}V${y1 - 6}`, x, y1, hot ? P.mid : A && ok && kc ? kc : 'var(--muted)', hot ? 4 : A && ok ? 2.4 : 1.4, hot ? 1 : A || path.length ? (ok && !path.length ? 1 : .15) : .7);
  });
  P.zones.forEach((z, i) => {
    const g = geo.z[i], t = geo.t[i], x = t.x + t.w / 2, y = g.y + g.h - 11, ok = S.car === null || z.to.includes(S.car), col = kc && ok ? kc : i ? 'var(--muted)' : 'var(--p2)', op = ok ? .9 : .15;
    s += `<path d="M${g.x + 10} ${y}H${g.x + g.w - 10}" stroke="${col}" stroke-width="${i ? 3 : 5}" opacity="${op}"/>`; line(`M${x} ${y + 2}V${t.y - 7}`, x, t.y - 1, col, 2, op, i > 0);
  });
  svg.innerHTML = s;
}
const chainNow = () => { const i = hover ?? S.sel; return i === null ? [] : chain(i); };
function paint() {
  const A = filtering(), path = chainNow();
  $('#map').classList.toggle('hov', hover !== null);
  $$('.cc').forEach(el => { const c = S.P.courses[el.dataset.i]; el.classList.toggle('dim', A && !lit(c)); el.classList.toggle('sel', c.i === S.sel); el.classList.toggle('path', path.length > 1 && path.includes(c.i)); el.classList.toggle('star', S.stars.has(c.id)); });
  $$('.tc').forEach(el => el.classList.toggle('dim', S.car !== null && +el.dataset.k !== S.car));
  $$('.sh').forEach(el => el.setAttribute('aria-pressed', +el.dataset.s === S.sem));
  draw();
}

/* ---- 課程卡 ---- */
function renderCard() {
  const P = S.P, box = $('#card'), c = S.sel === null ? null : P.courses[S.sel]; box.classList.toggle('open', !!c);
  if (!c) {
    box.innerHTML = `<h2>怎麼看這張圖</h2><ol class="how"><li>選一個${P.term}，適合的課會亮起。</li><li>點一門課，看它的前一門與下一門。</li><li>按「從頭走一遍」，逐學期看課程累積。</li><li>喜歡的課按 ★，收進我的課表。</li></ol>${P.chips.length ? `<h3>畢業學分結構</h3><div class="chips">${P.chips.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}<div class="foot">${P.note.map((x, i) => i ? `<p>${esc(x)}</p>` : `<b>${esc(x)}</b>`).join('')}<p>${esc(P.foot)}</p></div>`; return;
  }
  const near = (i, t) => i < 0 ? '' : `<button class="nx" data-go="${i}"><small>${t}</small><b>${esc(P.courses[i].name)}</b></button>`, on = S.stars.has(c.id);
  box.innerHTML = `<button class="x" data-x aria-label="關閉">✕</button><h2>${c.lines.map(esc).join('<br>')}</h2><p class="meta"><span class="kind${c.req ? '' : ' el'}">${c.req ? '必修' : '選修'}</span>${P.sems[c.s].full}・${esc(P.zones[c.z].name)}</p>
   <h3>${c.req ? '適用' : '建議修習之' + P.term}</h3>${c.req ? `<span class="pill" style="--f:${P.dark};--t:#fff;display:inline-block">全體${P.term}共同必修</span>` : c.d.map(k => `<button class="pill" data-car="${k}" style="--f:${P.careers[k].color};--t:#fff">${P.careers[k].code} ${esc(P.careers[k].name)}</button>`).join('')}
   <h3>AI 核心能力</h3>${c.tags.flatMap(t => t.v.map(v => ABILITY[t.k].items[v - 1])).map(a => `<button class="ab" data-ab="${a.code}" style="--f:${a.f};--t:${a.c}"><em>${a.code}</em>${a.name}</button>`).join('')}
   ${c.prev >= 0 || c.next >= 0 ? `<h3>同一條課程路線</h3>${near(c.prev, '前一門')}${near(c.next, '下一門')}` : ''}
   <button class="fav" data-star="${c.id}" aria-pressed="${on}">${on ? '★ 已在我的課表，點一下移除' : '★ 加入我的課表'}</button>`;
  box.scrollTop = 0;
}
$('#card').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if ('x' in d) select(null); else if (d.go) select(+d.go, 'card'); else if (d.car) { S.car = null; setCar(+d.car); } else if (d.ab) { S.ab = null; setAb(d.ab); } else if (d.star) star(d.star); };

/* ---- 我的課表 ---- */
function renderMine(msg) {
  const cs = [...S.stars].map(byId).filter(Boolean); let h = `<h2 id="mineH">我的課表</h2><p class="meta">${msg || (cs.length ? `收藏了 ${cs.length} 門課，只存在這台裝置的瀏覽器裡。` : '還沒有收藏。點一門課，再按「★ 加入我的課表」。')}</p>`;
  DATA.forEach(p => p.sems.forEach((s, i) => { const r = cs.filter(c => c.prog === p.key && c.s === i); if (r.length) h += `<div class="mrow"><b>${p.nm}<br>${s.full}</b><div>${r.map(c => `<span class="mitem"><button data-open="${c.id}">${esc(c.name)}</button><button class="rm" data-rm="${c.id}" aria-label="移除 ${esc(c.name)}">✕</button></span>`).join('')}</div></div>`; }));
  $('#mine').innerHTML = h + `<div class="acts"><button class="main" data-close>關閉</button>${cs.length ? '<button data-copy>複製清單</button>' : ''}</div>`;
}
$('#mineBtn').onclick = () => { renderMine(); $('#mine').showModal(); };
$('#mine').onclick = e => {
  const d = e.target.closest('button')?.dataset; if (e.target === $('#mine')) return $('#mine').close(); if (!d) return;
  if ('close' in d) $('#mine').close(); else if (d.rm) { star(d.rm); renderMine(); }
  else if (d.open) { const c = byId(d.open); $('#mine').close(); load(DATA.find(p => p.key === c.prog)); select(c.i, 'mine'); }
  else if ('copy' in d) {
    const cs = [...S.stars].map(byId).filter(Boolean), t = DATA.flatMap(p => p.sems.map((s, i) => { const r = cs.filter(c => c.prog === p.key && c.s === i); return r.length ? `${p.nm} ${s.full}：${r.map(c => c.name).join('、')}` : ''; })).filter(Boolean).join('\n');
    navigator.clipboard.writeText(t).then(() => renderMine('清單已複製，可以直接貼到訊息或文件。'), () => renderMine('瀏覽器不允許複製，請手動選取文字。'));
  }
};

/* ---- 島上場所（作品、空間、師資、系所） ---- */
let placeReady = null;
async function place(id) {
  placeReady ||= (async () => { for (const f of ['honors-data', 'honors-images', 'faculty', 'faculty-avatars', 'places']) await script(f + '.js'); window.Places.init($('#place'), (what, v) => {
    if (what === 'close') island('placeEnd'); else if (what === 'move') island('place', v);
    else if (what === 'prog') { load(DATA.find(p => p.key === v)); island('goProgram'); } else { const [k, n] = v.split('|'), P = DATA.find(p => p.key === k); load(P); select(P.courses.find(c => c.name === n).i, 'place'); }
  }); })();
  stop(); if (S.sel !== null) select(null, 'all'); const on = S.mode === 'island' && window.Island?.ready; island('place', id); const t = new Promise(r => setTimeout(r, on && !calm ? 950 : 0));
  try { await placeReady; } catch (e) { placeReady = null; throw e; } await t; window.Places.open(id);
}
$('#placeBtn').onclick = () => place('pier');

/* ---- 更新畫面 ---- */
function update(why = '', from = '') {
  const P = S.P, n = P.courses.filter(lit), r = n.filter(c => c.req).length;
  $$('.car').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === '' ? S.car === null : +b.dataset.k === S.car));
  $$('.cp').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.ab?.code)); $('#abNow').textContent = S.ab ? S.ab.code : ''; $('#abBtn').classList.toggle('on', !!S.ab);
  $$('.st').forEach(b => { b.setAttribute('aria-pressed', b.dataset.s === '' ? S.sem === null : +b.dataset.s === S.sem); b.classList.toggle('done', S.play && b.dataset.s !== '' && +b.dataset.s < S.sem); });
  $('#play').textContent = S.play ? '❚❚ 停止' : '▶ 從頭走一遍';
  const parts = [S.car !== null && `${P.careers[S.car].code} ${P.careers[S.car].name}`, S.ab && `${S.ab.code} ${S.ab.name}`, S.sem !== null && (S.play ? '走到' : '') + P.sems[S.sem].full].filter(Boolean);
  $('#status').innerHTML = parts.length ? `<b>${parts.map(esc).join('＋')}</b>：${S.car !== null || S.ab || S.play || S.mode === 'map' ? '亮起' : ''}必修 ${r} 門、選修 ${n.length - r} 門。${S.car !== null ? esc(P.careers[S.car].lines.slice(0, 2).join('｜')) : ''}<button id="clear">清除</button>` : `${P.nm}共 <b>${P.courses.length}</b> 門課。畢業後想做什麼？選一個${P.term}，看看要修哪些課。`;
  $('#mineN').textContent = S.stars.size;
  if (why !== 'star' || S.sel !== null) renderCard(); paint(); island('sync', why, from);
}
$('#status').onclick = e => { if (e.target.id === 'clear') { stop(); Object.assign(S, {car: null, ab: null, sem: null}); update('clear'); } };

/* ---- 模式切換 ---- */
function island(fn, ...a) { if (S.mode === 'island' && window.Island?.ready) window.Island[fn](...a); }
const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
let loading = null;
async function setMode(m) {
  if (m === S.mode) return; stop(); S.sem = null; S.mode = m; document.body.dataset.mode = m; $('#isle').hidden = m !== 'island'; scrollTo(0, 0);
  $$('.modes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m)); hash(); update();
  if (m === 'map') { window.Island?.pause(); requestAnimationFrame(measure); return; }
  if (window.Island?.ready) return window.Island.resume();
  if (loading) return;
  const box = $('#isle'); box.innerHTML = '<p class="wait">正在點亮朝陽不夜城…</p>';
  try {
    loading = (async () => { if (!window.THREE) await script('lib/three.min.js'); await script('classroom.js'); await script('island.js'); await window.Island.start(box, {S, pass, chain, select, setCar, setSem: k => { stop(); setSem(k); }, setAb, star, load, calm, place}); })(); await loading;
    if (S.mode !== 'island') window.Island.pause();
  } catch (e) { console.error(e); box.innerHTML = '<p class="wait">這台裝置無法顯示 3D 畫面，請按上方「課程地圖」繼續使用。</p>'; }
}
document.querySelector('.modes').onclick = e => { const b = e.target.closest('button'); if (b) setMode(b.dataset.mode); };

/* 網址 #arch、#arch-3d 可直接分享某個學籍與模式 */
function hash() { const h = '#' + S.P.key + (S.mode === 'island' ? '-3d' : ''); if (location.hash !== h) history.replaceState(null, '', h); }
function route() { const [k, m] = location.hash.slice(1).split('-'), p = DATA.find(x => x.key === k) || DATA[0]; if (p !== S.P || !$('#map').firstChild) load(p); setMode(m === '3d' ? 'island' : 'map'); }
addEventListener('hashchange', route);
const ro = new ResizeObserver(measure); ro.observe($('#mapview'));
document.fonts?.ready.then(measure);
route();
}
