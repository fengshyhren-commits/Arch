/* 島上四個場所的內容：作品展演碼頭、工作室、共學廣場、啟航港。
   作品與榮譽改 honors-data.js／honors-images.js；師資改 faculty.js；空間與系所介紹在這個檔案。
   資料沿用「朝陽不夜城 v12」。 */
window.Places = (() => {
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const A = (t, u) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)} ↗</a>`, W = 'https://arch.cyut.edu.tw/';
const LIST = [['pier', '作品展演碼頭', '作品與榮譽'], ['studio', '工作室', '設備與教室'], ['plaza', '共學廣場', '認識老師'], ['gate', '啟航港', '認識建築系']];
const EQUIP = [
 ['設計書庫', '書架、開放閱讀空間、挑高中庭及採光屋頂。', ['e1']],
 ['實習工廠', '工作臺、加工機具與管線配置。', ['e2']],
 ['3F 輸出中心', '輸出設備。', ['e3']],
 ['3F 電腦教室', '多席電腦工作站與桌椅。', ['e4']],
 ['1F 展覽廳', '展示板、模型展示臺及室內展出空間。', ['e5']],
 ['音響實驗室', '特殊牆面處理與喇叭等器材。', ['e6']]];
const ROOMS = [
 ['9F 玻璃屋', '長桌、座椅與玻璃隔間。', ['c1']],
 ['606 設計教室', '多組長桌與座椅。', ['c2']],
 ['601 黃門教室', '成排桌椅、黑板與收納空間，旁側有黃色門面。', ['c3']],
 ['601 藍門教室', '成排桌椅、黑板與藍色門面。', ['c4']],
 ['722 室設教室', '長桌、座椅及側邊遮光窗簾。', ['c5']],
 ['721 室設教室', '長桌、座椅及窗邊採光，桌子附輪腳。', ['c6']],
 ['723 室設教室', '長桌、座椅與較深色的室內表面。', ['c7']],
 ['博士班討論室', '沿牆工作桌、座椅與開放收納格。', ['c8']],
 ['研究所教室', '工作桌、開放討論與座位區及收納。', ['c9a', 'c9b']]];
const H = () => window.NIGHTCITY_HONORS, IM = () => window.NIGHTCITY_HONORS_IMAGES;
const pic = (src, alt, cap, w, h) => `<button class="pic" data-src="${esc(src)}" data-cap="${esc(cap || alt)}" aria-label="放大：${esc(alt)}"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async"${w ? ` width="${w}" height="${h}"` : ''}></button>`;
const himg = k => { const m = IM()[k]; return m ? pic(m.src, m.alt, `${m.alt}（${m.caption}）`, m.width, m.height) : ''; };
const st = {type: '', q: '', room: ''};
const TYPES = [['', '全部'], ['competition', '競賽'], ['exhibition', '成果展'], ['exchange', '國際交流'], ['exam', '國考']];
const seg = (k, list, v) => `<div class="pseg" role="group">${list.map(([a, b]) => `<button data-${k}="${a}" aria-pressed="${a === v}">${b}</button>`).join('')}</div>`;

function pier() {
  const d = H(), top = d.articles[0], rest = d.articles.slice(1).filter(a => !st.type || a.type === st.type), years = [...new Set(rest.map(a => a.date.slice(0, 4)))];
  const row = e => `<li><b class="aw">${esc(e.award)}</b><span>${esc([].concat(e.people).join('、'))}${e.work ? `〈${esc(e.work)}〉` : ''}${e.advisor || e.note ? `<small>${[e.advisor && '指導：' + e.advisor, e.note].filter(Boolean).map(esc).join('．')}</small>` : ''}</span></li>`;
  return `<h3 class="ph">${esc(top.title)}</h3><p class="pm">四件學生作品獲獎．${esc(top.date)} 公告．${A('官方介紹', top.sourceUrl)}</p>
  <div class="works">${top.featuredWorks.map(w => `<article>${himg(w.imageKey)}<p><b class="aw">${esc(w.award)}</b> <small>${esc(w.category)}</small></p><h4>${esc(w.title)}</h4><p class="who">${esc(w.person)}．指導 ${esc(w.advisor)}</p><p>${esc(w.summary)}</p></article>`).join('')}</div><p class="pn">圖片為作品設計透視圖，不是完工實景。</p>
  <h3 class="ph">歷年榮譽與交流</h3>${seg('type', TYPES, st.type)}
  ${years.map(y => `<h4 class="yr">${y}</h4>${rest.filter(a => a.date.startsWith(y)).map(a => `<details class="ha"><summary><b>${esc(a.title)}</b><small>${esc(a.summary)}</small></summary>${(a.sections || []).map(s => `<h5>${esc(s.title)}</h5><ul>${s.entries.map(row).join('')}</ul>`).join('')}${a.imageKeys.length ? `<div class="thumbs">${a.imageKeys.map(himg).join('')}</div>` : ''}${(a.notes || []).map(n => `<p class="pn">${esc(n)}</p>`).join('')}<p class="pn">${A('官方公告', a.sourceUrl)}</p></details>`).join('')}`).join('') || '<p class="pn">這一類目前沒有資料。</p>'}
  <h3 class="ph">想做出這樣的作品</h3><div class="pgo"><button data-course="interior|照明設計">從光開始：照明設計</button><button data-course="arch|建築資訊模型應用技術">從模型整合開始：建築資訊模型應用技術</button></div>
  <p class="pn">整理自系網榮譽榜 12 篇公告，查閱日期 ${esc(d.checkedAt)}，不代表歷年全部榮譽。${A('系網榮譽榜', d.indexUrl)}　${A('2026 畢展公告', W + 'p/406-1035-64819,r395.php?Lang=zh-tw')}</p>`;
}
function studio() {
  const card = ([n, t, ph]) => `<article>${ph.map((p, i) => pic(`assets/spaces/${p}.jpg`, n + (i ? '，另一視角' : ''))).join('')}<h4>${n}</h4><p>${t}</p></article>`, rows = st.room === 'e' ? EQUIP : st.room === 'c' ? ROOMS : [...EQUIP, ...ROOMS];
  return `<p class="pm">畫圖、做模型、評圖都在這些地方。點照片可以放大。</p>${seg('room', [['', '全部 15 處'], ['e', '設備空間 6'], ['c', '教室 9']], st.room)}<div class="rooms">${rows.map(card).join('')}</div><p class="pn">照片取自系網環境導覽，不代表現況設備、開放時段或借用規則，請依系辦公告。${A('官方環境導覽', W + 'p/412-1035-3959.php?Lang=zh-tw')}</p>`;
}
function people() {
  const q = st.q.trim().toLowerCase(), r = window.FACULTY.filter(f => !q || (f.name + f.title + f.bio).toLowerCase().includes(q));
  return ['專任', '專案', '兼任'].map(g => { const m = r.filter(f => f.category === g); return m.length ? `<h3 class="ph">${g}教師 <small>${m.length} 位</small></h3><div class="fac">${m.map(f => `<details><summary><img src="${esc(window.FACULTY_AVATARS[f.name])}" alt="" loading="lazy" width="64" height="64"><span><b>${esc(f.name)}</b><small>${esc(f.title)}</small></span></summary>${f.bio ? `<p>${esc(f.bio)}</p>` : ''}<p>${A('官方個人頁', f.url)}</p></details>`).join('')}</div>` : ''; }).join('') || '<p class="pn">找不到符合的老師，換個關鍵字試試。</p>';
}
const plaza = () => `<input id="fq" type="search" placeholder="找老師或專長，例如：照明、BIM、文化資產" aria-label="找老師或專長" value="${esc(st.q)}" autocomplete="off"><div id="fl">${people()}</div><p class="pn">肖像為卡通示意。當年度聘任、開課與指導請依系所公告。${A('師資介紹', W + 'p/412-1035-1371.php?Lang=zh-tw')}</p>`;
const gate = () => `<p class="pm">從都市、建築到室內，探索人怎麼生活在環境裡。</p>
  <ol class="tl">${[['1994', '成立建築系，日間四年制與二年制'], ['1997', '設立建築及都市設計碩士班'], ['2002', '增設博士班'], ['2008', '設立室內設計學位學程'], ['2012', '整合為大學部建築組、室內設計組，以及建築及都市設計碩博士班']].map(([y, t]) => `<li><b>${y}</b>${t}</li>`).join('')}</ol>
  <div class="ways">${[['arch', '建築組', '從建築設計、基地與都市尺度，延伸到構造、環境與實務，授予建築學士。'], ['interior', '室內設計組', '從使用者與日常生活出發，探索室內空間、環境、材料與裝修，授予設計學士。'], ['master', '碩士班', '整合都市、建築與室內的理論和工程實務，培養研究、協作與永續規劃能力。'], ['phd', '博士班', '以跨領域研究處理都市、景觀、建築與室內，歡迎相關設計及文創背景。']].map(([k, n, t]) => `<article class="w-${k}"><h4>${n}</h4><p>${t}</p><button data-prog="${k}">走進${n} →</button></article>`).join('')}</div>
  <h3 class="ph">研究與實作</h3><p>智慧綠建築、聲學、BIM 與數位模擬、AI 結構、輕鋼構、歷史建築再利用、地方創生及空間大數據，也有產學合作與企業實習。</p>
  <h3 class="ph">還有這些機會</h3><p>學碩五年一貫、國際雙學士與雙碩士、學士後建築碩士、交換及短期研修。條件、時程與名額依當年度公告。</p>
  <p class="pn">兩組低年級共享設計基礎，高年級依專業分流。實際學分與修業規定請查適用入學年度規章。${A('系所簡介', W + 'p/412-1035-3965.php?Lang=zh-tw')}　${A('課程規章', W + 'p/412-1035-3993.php?Lang=zh-tw')}</p>`;
const VIEW = {pier, studio, plaza, gate};
let dlg, big, now, go;
function draw(id, keep) {
  now = id; const y = keep ? dlg.querySelector('.pbody').scrollTop : 0, P = LIST.find(p => p[0] === id);
  dlg.innerHTML = `<header class="phead"><div><h2 id="placeH">${P[1]}</h2><button class="px" data-x aria-label="關閉">✕</button></div><nav aria-label="島上場所">${LIST.map(p => `<button data-place="${p[0]}" aria-pressed="${p[0] === id}">${p[2]}</button>`).join('')}</nav></header><div class="pbody">${VIEW[id]()}</div>`;
  dlg.querySelector('.pbody').scrollTop = y;
}
function init(el, on) {
  dlg = el; go = on; big = Object.assign(document.createElement('dialog'), {id: 'big', innerHTML: '<button data-x aria-label="關閉大圖">✕</button><img alt=""><p></p>'}); document.body.append(big); big.onclick = e => { if (e.target.tagName !== 'IMG') big.close(); };
  dlg.addEventListener('close', () => go('close'));
  addEventListener('keydown', e => { if (e.key === 'Escape' && dlg.open && dlg.classList.contains('side') && !big.open) dlg.close(); });
  document.addEventListener('click', e => { if (dlg.open && dlg.classList.contains('side') && !dlg.contains(e.target) && !big.contains(e.target) && e.target.closest('button') && !e.target.closest('.pl,.tools,#placeBtn')) dlg.close(); }, true);
  dlg.addEventListener('input', e => { if (e.target.id === 'fq') { st.q = e.target.value; dlg.querySelector('#fl').innerHTML = people(); } });
  dlg.onclick = e => {
    if (e.target === dlg) return dlg.close(); const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if ('x' in d) dlg.close(); else if (d.place) { draw(d.place); go('move', d.place); dlg.querySelector(`[data-place="${d.place}"]`).focus(); }
    else if ('type' in d) { st.type = d.type; draw(now, true); } else if ('room' in d) { st.room = d.room; draw(now, true); }
    else if (d.src) { const i = big.querySelector('img'); i.src = d.src; i.alt = d.cap; big.querySelector('p').textContent = d.cap; big.showModal(); }
    else if (d.course) { dlg.close(); go('course', d.course); } else if (d.prog) { dlg.close(); go('prog', d.prog); }
  };
}
/* 3D 模式的寬螢幕：面板停在右側，左邊的島仍可轉視角、點角色；其他情況用一般對話框 */
function open(id) { draw(id); if (dlg.open) return; const side = document.body.dataset.mode === 'island' && innerWidth > 900; dlg.classList.toggle('side', side); side ? dlg.show() : dlg.showModal(); }
return {LIST, init, open};
})();
