{
const N = window.Native || null, $ = id => document.getElementById(id), KEY = 'jadwal-talab-v1';
const IOS = !N && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = p => p+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);
const X = '<svg><use href="#i-x"/></svg>';
const QUOTES = [['أحب الأعمال إلى الله أدومها وإن قلّ','متفق عليه'],['احرص على ما ينفعك، واستعن بالله ولا تعجز','رواه مسلم'],['الاستمرارية أهم من المثالية',''],['حتى لو خرجت بفائدة واحدة، فقد ربحت شيئاً',''],['لو أن الناس كلما استصعبوا شيئًا تركوه، لَما قام للناس دنيا ولا دين','عمر بن عبد العزيز'],['إذا جاء إبليس فقال: كم تدعو ولا ترى إجابة؟ فقل: أنا أتعبد بالدعاء','ابن الجوزي']];
let cur = today(), last = cur, qi = Math.floor(Math.random()*QUOTES.length), tab = "faith", tfrom = 0, syncT = 0, undoS = null;

// ===== التخزين
{ let raw = ''; try { raw = (N && N.loadState()) || localStorage.getItem(KEY) || ''; } catch(e){}
  if (raw) try { S = normalize(JSON.parse(raw)); } catch(e){ S = DEF(); } }
function sync(){ clearTimeout(syncT); syncT = 0; if (N) N.schedule(JSON.stringify(alarms())); }
function save(){ if (undoS){ undoS = null; $("toast").classList.remove("on"); } const s = JSON.stringify(S); try { localStorage.setItem(KEY,s); } catch(e){ if (!N) setTimeout(() => toast('ما انحفظت التعديلات — مساحة المتصفح ممتلئة أو التصفح خاص.'),0); } if (N) N.saveState(s); clearTimeout(syncT); syncT = setTimeout(sync,700); }
function purge(){ const t = today(), n = S.exams.length; S.exams = S.exams.filter(e => !e.d || e.d >= t); return S.exams.length !== n; }
let toastT = 0;
function toast(msg, undo){ undoS = undo || null; $('tx').textContent = msg; $('undo').hidden = !undo; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), undo ? 7000 : 3000); }
function change(msg, fn){ const b = JSON.stringify(S); fn(); purge(); save(); renderAll(); if (msg) toast(msg,b); }
$('undo').onclick = () => { if (undoS){ S = JSON.parse(undoS); undoS = null; save(); renderAll(); } $('toast').classList.remove('on'); };

// ===== الواجهة
const mq = matchMedia('(prefers-color-scheme: dark)');
function theme(){ const d = S.th === 'dark' || (S.th === 'auto' && (N ? N.isDark() : mq.matches)); document.documentElement.dataset.theme = d ? 'dark' : 'light'; if (N) N.setBars(d); }
mq.addEventListener && mq.addEventListener('change', theme);
const nowMin = () => { const n = new Date(); return n.getHours()*60+n.getMinutes(); };
function nextPrayer(){ const ds = today(), {t} = times(ds), m = nowMin(), k = [0,2,3,4,5].find(i => t[i] > m);
  return k === undefined ? {k:-1,nm:'الفجر (بكرة)',tm:times(addD(ds,1)).t[0]+1440} : {k,nm:k === 2 && new Date().getDay() === 5 ? 'الجمعة' : PN[k],tm:t[k]}; }

function renderHeader(){
  const ds = today(), {t} = times(ds), m = nowMin(), p = nextPrayer(), left = p.tm-m, q = QUOTES[qi];
  $('dates').textContent = [DAYS[new Date().getDay()],greg(new Date()),hijri(ds)].filter(Boolean).join(' · ');
  $('phase').textContent = plan(ds).ram ? 'رمضان · '+phaseOf(ds).label : phaseOf(ds).label;
  $('np').textContent = p.nm+' '+fmt(p.tm);
  $('cd').textContent = (left >= 60 ? Math.floor(left/60)+' س ' : '')+(left%60)+' د';
  $('quote').textContent = '«'+q[0]+'»'+(q[1] ? ' — '+q[1] : '');
  // القوس: من الشروق (يمين) للمغرب (يسار)، وتحت الأفق الليل
  const pos = v => { const [a,b] = [t[1],t[4]]; if (v >= a && v <= b){ const th = Math.PI*(v-a)/(b-a); return [180+118*Math.cos(th),78-62*Math.sin(th)]; }
    return v > b ? [62-50*Math.min(1,(v-b)/Math.max(1,t[5]-b)*.72),78+12*Math.min(1,(v-b)/150)] : [298+50*Math.min(1,(a-v)/Math.max(1,a-t[0])*.72),78+12*Math.min(1,(a-v)/150)]; };
  const day = m >= t[1] && m <= t[4], [sx,sy] = pos(m);
  $('arc').innerHTML = `<path d="M62 78A118 62 0 0 1 298 78" fill="none" stroke="#5f9a83" stroke-width="2" stroke-dasharray="3 5"/><path d="M8 78H352" stroke="#4c8a72" stroke-width="1.5"/>`+
    PN.map((n,i) => { const [x,y] = pos(t[i]), below = i === 0 || i === 1 || i >= 4; return `<circle cx="${x}" cy="${y}" r="${i === p.k ? 5 : 3.5}" fill="${i === p.k ? '#ecc986' : '#fff'}"/><text x="${i === 1 ? x-14 : i === 4 ? x+14 : x}" y="${below ? 106 : y-9}" text-anchor="middle" font-size="13" fill="${i === p.k ? '#ecc986' : '#d5e6dd'}">${n}</text>`; }).join('')+
    `<circle cx="${sx}" cy="${sy}" r="${day ? 17 : 11}" fill="#ecc986" opacity=".22"/><circle cx="${sx}" cy="${sy}" r="${day ? 10 : 6}" fill="${day ? '#ecc986' : '#f4f1e4'}"/>`;
}
const JF = ['did','lost','ok','no','wr'];
function renderJournal(){
  const l = Object.keys(S.notes).filter(x => JF.some(k => (S.notes[x][k]||'').trim())).sort().reverse().slice(0,60);
  $('jl').innerHTML = l.map(x => { const n = S.notes[x], f = JF.map(k => (n[k]||'').trim()).find(Boolean); return `<button class="je" type="button" data-j="${esc(x)}"><b>${DAYS[dparse(x).getDay()]} ${esc(greg(dparse(x)))}</b><span class="mute">${esc(f.length > 90 ? f.slice(0,90)+'…' : f)}</span></button>`; }).join('') || '<p class="mute">أول ما تكتب يطلع يومك هنا.</p>';
}
function renderMust(){
  const t = today(), {due,next,done,all} = must(plan(t).items,S.checks[t]||{},nowMin()), m = nowMin();
  $('must').dataset.k = due.length ? 'due' : 'ok';
  $('must').innerHTML = `<div class="between"><h2>${due.length ? 'ضروري: سويتها؟' : 'ما عليك شيء متأخر'}</h2><span class="mute">${done} من ${all} اليوم</span></div>`+
    due.slice(0,mAll ? 99 : 3).map(x => `<div class="mr"><button class="mx" type="button" data-mg="${esc(x.id)}">${esc(x.x)}<small>${fmt(x.m)}</small></button><button class="pri" type="button" data-mc="${esc(x.id)}" aria-label="سويتها: ${esc(x.x)}">سويتها</button></div>`).join('')+
    (next ? `<p class="mute gap">الجاية: ${esc(next.x)}، ${fmt(next.m)}${next.m-m <= 60 ? ` (بعد ${next.m-m} د)` : ''}</p>` : '')+
    `<div class="row">${due.length > 3 ? `<button type="button" data-ma>${mAll ? 'أقل' : `باقي ${due.length-3} غيرها`}</button>` : ''}<button type="button" data-mp>الصق من Claude</button></div>`;
}
let mAll = false;
$('must').onclick = async e => { const c = e.target.closest('[data-mc]'), g = e.target.closest('[data-mg]'), t = today();
  if (c) change('انحسبت لك',() => { (S.checks[t] = S.checks[t] || {})[c.dataset.mc] = 1; snap(t); });
  else if (e.target.closest('[data-ma]')){ mAll = !mAll; renderMust(); }
  else if (g){ const id = g.dataset.mg, x = plan(t).items.find(i => i.id === id); if (!x) return; cur = t; go(x.c === 'u' ? 'uni' : x.c === 'l' ? 'life' : 'faith'); if (x.c !== 'l') document.querySelector(x.c === 'u' ? '[data-s=study]' : '[data-s=prog]').click(); renderToday();
    const el = id === 'rv' ? document.querySelector('.jr') : [...document.querySelectorAll('.pane.on [data-c],#v-life.on [data-c]')].find(i => i.dataset.c === id); if (el) el.scrollIntoView({block:'center'}); }
  else if (e.target.closest('[data-mp]')){ let s = ''; try { s = await navigator.clipboard.readText(); } catch(_){} let r = parsePaste(s); if (!r.notes.length && !r.tasks.length) { s = await askPaste(); if (s === null) return; r = parsePaste(s); }
    applyPaste(r); } };
const askPaste = () => new Promise(ok => { const d = $('pst'); $('pst-t').value = ''; d.onclose = () => ok(d.returnValue === 'ok' ? $('pst-t').value : null); d.returnValue = ''; d.showModal(); });
function applyPaste(r){ let n = 0; const N1 = r.notes.filter(x => !((S.notes[x.d]||{})[x.k]||'').includes(x.x)), T1 = r.tasks.filter(x => !(S.extra[x.d]||[]).some(e => e.x === x.x)); n = N1.length+T1.length;
  if (!n) return toast(r.notes.length+r.tasks.length ? 'كل هذا مضاف من قبل.' : 'ما لقيت شيء أضيفه. انسخ النص كامل من Claude.');
  change(`انضاف ${n} في مكانها`,() => { N1.forEach(x => { const o = S.notes[x.d] = S.notes[x.d] || {}; o[x.k] = [o[x.k],(x.k === 'did' ? '• ' : '')+x.x].filter(Boolean).join('\n'); }); T1.forEach(x => (S.extra[x.d] = S.extra[x.d] || []).push({id:uid('x'),t:x.t,x:x.x,n:'',c:x.c})); }); }
function renderToday(){
  renderMust();
  const ds = cur, d = dparse(ds), P = plan(ds), ch = S.checks[ds] || {}, isT = ds === today(), tt = times(ds), nk = isT ? nextPrayer().k : -1;
  $('dname').textContent = DAYS[d.getDay()]+(isT ? ' (اليوم)' : '');
  $('dsub').textContent = [greg(d),hijri(ds),P.ph.label+(P.ex ? ' · وضع الاختبارات' : '')].filter(Boolean).join(' · ');
  const mine = tab === 'uni' ? 'u' : tab === 'life' ? 'l' : 'f', part = P.items.filter(x => x.c === mine), done = part.filter(x => ch[x.id]).length, pct = part.length ? Math.round(done*100/part.length) : 0;
  $('pbar').style.width = pct+'%'; $('ptxt').textContent = `${pct}% منجز · ${done} من ${part.length}`;
  $('gotoday').hidden = isT;
  $('pt').innerHTML = tt.t.map((m,i) => `<div class="${i === nk ? 'nx' : ''}">${i === 2 && d.getDay() === 5 ? 'الجمعة' : PN[i]}<b>${fmt(m).slice(0,-2)}</b></div>`).join('');
  $('ptnote').textContent = tt.exact ? 'من جدول الأوقات اللي أرسلته.' : 'محسوبة فلكياً لنفس منطقتك — ممكن تفرق دقيقة أو دقيقتين.';
  $('hd').checked = S.hd;
  const list = l => { const past = isT ? l.filter(x => x.m <= nowMin()) : [], nowId = past.length ? past[past.length-1].id : null;
    return x => S.hd && ch[x.id] ? '' : `<div class="it${ch[x.id] ? ' done' : ''}${x.id === nowId ? ' now' : ''}"><input type="checkbox" data-c="${esc(x.id)}" ${ch[x.id] ? 'checked' : ''} aria-label="تم: ${esc(x.x)}"><div class="t">${fmt(x.m)}${sesOf(x) ? `<small>إلى ${fmt(x.m+sesOf(x).len).slice(0,-2)}</small>` : ''}</div>
    <button class="b" type="button" data-e="${esc(x.id)}"><span class="x">${esc(x.x)}</span>${x.tag ? `<span class="tag">${esc(x.tag)}</span>` : ''}${x.n ? `<small>${esc(x.n)}</small>` : ''}</button>
    <button class="del" data-h="${esc(x.id)}" type="button" aria-label="إخفاء لهذا اليوم">${X}</button>${sesOf(x) ? `<button class="go1" type="button" data-ses="${esc(x.id)}">${sesDone(ds,x.id) ? 'ثبتت ✓ افتحها' : 'ابدأ الجلسة'}</button>` : ''}</div>`; };
  const by = k => P.items.filter(x => x.c === k), f = by('f'), fr = list(f);
  $('l-f').innerHTML = faithBlocks(ds,f).map(b => { const n = b.items.filter(x => ch[x.id]).length; return `<div class="card blk${n === b.items.length ? ' full' : ''}"><div class="between"><h2>${b.n} <span class="bt">${fmt(b.t)}</span></h2><span class="mute">${n}/${b.items.length}</span></div>${b.items.map(fr).join('')}</div>`; }).join('');
  for (const [k,none] of [['u','ما فيه مذاكرة في هذا اليوم.'],['l','ما فيه مهام في هذا اليوم.']]){ const l = by(k); $('l-'+k).innerHTML = l.map(list(l)).join('') || `<p class="mute">${l.length ? 'ما شاء الله، خلصتها كلها.' : none}</p>`; }
  const les = f.filter(x => LESSON.has(x.id) || sesOf(x)); $('l-s').innerHTML = les.map(list(les)).join('') || '<p class="mute">ما فيه دروس في هذا اليوم.</p>';
  const nextUp = l => { if (!isT) return ''; const m = nowMin(), a = l.filter(x => !ch[x.id]), on = a.find(x => sesOf(x) && x.m <= m && m < x.m+sesOf(x).len), n = a.find(x => x.m > m), w = n && n.m-m; return on ? `الحين وقت: ${on.x}. باقي ${on.m+sesOf(on).len-m} د` : n ? `الجاية بعد ${w >= 60 ? Math.floor(w/60)+' س ' : ''}${w%60} د: ${n.x}` : ''; };
  $('nx-u').textContent = nextUp(by('u')); $('nx-f').textContent = nextUp(les);
  document.querySelectorAll('.unhide').forEach(b => b.hidden = !P.hidden);
  const up = upcoming(today()), nx = up[0], dd = nx && nx.d ? diffD(nx.d,today()) : null;
  $('focus').innerHTML = '<h2>وش المهم الحين؟</h2>'+(nx ? `<p>أقرب اختبار: <b>${esc(short(course(nx.c).name))}</b> (${esc(nx.ty)}) — <span class="cdn">${left(dd)}${nx.t && dd !== null ? ' الساعة '+fmt(toM(nx.t)) : ''}</span></p><p class="mute">الاختبارات الباقية: ${up.length}. ركّز على الأقرب، والباقي له وقته.</p>` : '<p>ما فيه اختبارات باقية. ركّز على الحفظ وتحضير الربيع.</p>');
  const nt = S.notes[ds] || {}; for (const k of JF) if (document.activeElement !== $(k)) $(k).value = nt[k] || '';
  $('jd').textContent = DAYS[d.getDay()]+' '+greg(d); renderJournal();
  const T0 = today(), g = nudge(T0,(isT ? P : plan(T0)).items,S.checks[T0]||{},nowMin());
  document.querySelectorAll('.ndg').forEach(e => { e.hidden = !g || !isT; e.dataset.k = g ? g.k : ''; e.innerHTML = g ? `<h2>${g.h}</h2><p>${g.b}</p>${g.k === 'ok' || S.timer ? '' : '<button class="pri" type="button" data-ten>ابدأ 10 دقايق الحين</button>'}` : ''; });
  $('askn').hidden = !N || N.notifGranted();
}
function renderTimes(){
  const t0 = addD(today(),tfrom), ds = Array.from({length:30},(_,i) => addD(t0,i)), md = F('ar-u-nu-latn-ca-gregory',{day:'numeric',month:'short'}); let calc = 0;
  $('tt').textContent = 'أوقات الصلاة: '+md(dparse(ds[0]))+' – '+md(dparse(ds[29]));
  $('tb30').innerHTML = '<thead><tr><th>اليوم</th>'+PN.map(n => `<th>${n}</th>`).join('')+'</tr></thead><tbody>'+ds.map(x => { const T = times(x), wd = dparse(x).getDay(); if (!T.exact) calc++;
    return `<tr class="${x === today() ? 'td' : ''}${wd === 5 ? ' fr' : ''}"><th>${DAYS[wd]}<small>${md(dparse(x))}${T.exact ? '' : ' *'}</small></th>${T.t.map(m => `<td>${fmt(m).slice(0,-2)}</td>`).join('')}</tr>`; }).join('')+'</tbody>';
  $('tnote').textContent = (calc ? 'الأيام اللي عليها * محسوبة فلكياً لنفس منطقتك، وممكن تفرق دقيقة أو دقيقتين. الباقي من جدولك.' : 'كل الأوقات من الجدول اللي أرسلته، بدون تغيير.')+(S.adj.some(Boolean) ? ' انتبه: عندك تعديل دقائق في «المزيد» مضاف على الجدول.' : '');
  $('tp').hidden = !tfrom; $('tn').hidden = tfrom >= 330;
}
{ const H = HILM, q = (t,k) => k ? `﴿${t}﴾` : `«${t}»`;
  $('h-steps').innerHTML = H.steps.map(([a,b]) => `<li><b>${a}</b><div class="mute">${b}</div></li>`).join('');
  $('h-why').innerHTML = H.why.map(x => `<p>${x}</p>`).join(''); $('h-door').innerHTML = H.door.map(x => `<li>${x}</li>`).join('');
  $('h-say').innerHTML = H.say.map(([a,b]) => `<div class="say"><span class="mute">${a}</span><b>${b}</b></div>`).join('');
  $('h-read').innerHTML = H.read.map(([t,s,n,k]) => `<div class="card qt"><blockquote>${q(t,k)}</blockquote><div class="mute">${s}</div><p>${n}</p></div>`).join('');
  $('h-dua').innerHTML = H.dua.map(([t,s,k]) => `<div class="say"><b class="big">${q(t,k)}</b><span class="mute">${s}</span></div>`).join('');
  $('h-story').innerHTML = H.story.map(([t,b,l,s]) => `<div class="card"><h2>${t}</h2><p>${b}</p><p class="les">${l}</p><div class="mute">${s}</div></div>`).join('');
  $('h-h').innerHTML = H.help.map(x => `<label><input type="checkbox" value="${x}">${x}</label>`).join(''); }
function renderHilm(){
  const t = today(), W = ['صعب','مشدود','عادي','هادي','ممتاز'], bar = (a,v,c) => `<div class="hr"><span>${a}</span><div class="bar"><i style="width:${(v||0)*10}%${c ? ';background:'+c : ''}"></i></div><span>${v ?? '–'}</span></div>`;
  $('fam').innerHTML = W.map((w,i) => `<button type="button" data-f="${i+1}" aria-pressed="${S.fam[t] === i+1}"><b>${i+1}</b>${w}</button>`).join('');
  $('famd').innerHTML = Array.from({length:7},(_,i) => addD(t,-i)).filter(x => S.fam[x]).map(x => `<div class="hr"><span>${x === t ? 'اليوم' : DAYS[dparse(x).getDay()]}</span><div class="bar"><i style="width:${S.fam[x]*20}%"></i></div><span>${Number(S.fam[x])}/5</span></div>`).join('');
  const s = hilmStats(S.hilm,Date.now());
  $('h-st').innerHTML = !S.hilm.length ? '<p class="mute">سجّل أول موقف، وبعدها تشوف هنا كم كان ضيقك قبل وكم صار بعد.</p>' : `<p class="mute">متوسط آخر 7 أيام (${s.n} مواقف)</p>`+bar('أول ما بدأ',s.before,'#c0673f')+bar('بعد ما هديت',s.after)+
    (s.before !== null && s.after < s.before ? `<p class="res">نزل الضيق ${Math.round((s.before-s.after)*10)/10} درجة. هذا أثر صبرك.</p>` : '')+
    (s.pn && s.n ? `<p class="mute">الأسبوع اللي قبله: ${s.pn} مواقف، وبعد الهدوء ${s.pafter}.</p>` : '')+(s.top.length ? `<p>أكثر شيء صبّرك: <b>${s.top.map(([k,n]) => esc(k)+' ('+n+')').join('، ')}</b></p>` : '');
  $('h-l').innerHTML = S.hilm.slice().sort((a,b) => b.at-a.at).slice(0,30).map(x => `<div class="li"><div><b>${x.b} ← ${x.a}</b> <span class="mute">${greg(new Date(x.at))}</span>${x.h.length ? `<div class="mute">${x.h.map(esc).join('، ')}</div>` : ''}${x.n ? `<div>${esc(x.n)}</div>` : ''}</div><button class="del" type="button" data-hd="${esc(x.id)}" aria-label="حذف الموقف">${X}</button></div>`).join('') || '<p class="mute">ما فيه مواقف مسجلة. تبقى في جهازك فقط.</p>';
}
const left = dd => dd === null ? 'التاريخ ما تحدد' : dd === 0 ? 'اليوم' : dd === 1 ? 'بكرة' : dd === 2 ? 'بعد يومين' : `بعد ${dd} ${dd <= 10 ? 'أيام' : 'يوم'}`;

const GP = {AA:4,BA:3.5,BB:3,CB:2.5,CC:2,DC:1.5,DD:1,FD:0.5,FF:0};
function renderCourses(){
  const by = t => S.courses.filter(c => c.term === t);
  const gpa = l => { const g = l.filter(c => c.g in GP), ak = g.reduce((a,c) => a+c.ak,0); return ak ? (g.reduce((a,c) => a+GP[c.g]*c.ak,0)/ak).toFixed(2) : '–'; };
  const row = c => `<div class="crs"><div><b dir="auto">${esc(short(c.name))}</b><small>${esc(c.name.split(' ')[0])} · ${c.ak} AKTS</small></div><select data-g="${esc(c.id)}" aria-label="الدرجة"><option value="">بانتظار</option>${Object.keys(GP).map(g => `<option ${c.g === g ? 'selected' : ''}>${g}</option>`).join('')}</select><button class="del" data-dc="${esc(c.id)}" type="button" aria-label="حذف المادة">${X}</button></div>`;
  const f = by('fall'), s = by('spring'), none = '<p class="mute">ما فيه مواد. أضف مادة تحت.</p>';
  $('fall').innerHTML = f.map(row).join('') || none; $('spring').innerHTML = s.map(row).join('') || none;
  $('gpa').innerHTML = [[gpa(f),'الخريف'],[gpa(s),'الربيع'],[gpa(S.courses),'التراكمي']].map(([a,b]) => `<div><b>${a}</b>${b}</div>`).join('');
  $('spt').textContent = `المجموع ${s.reduce((a,c) => a+c.ak,0)} AKTS · يبدأ ${greg(dparse(S.sp))}`;
  const v = $('ec').value; $('ec').innerHTML = S.courses.map(c => `<option value="${esc(c.id)}">${esc(short(c.name))}</option>`).join(''); if (v) $('ec').value = v;
}
function calcNeed(){ const [v,w,t] = ['qv','qw','qt'].map(i => $(i).value === '' ? NaN : Number($(i).value)), n = need(v,w,t);
  $('qr').textContent = [v,w,t].some(isNaN) || w < 0 || v < 0 || v > 100 || isNaN(n) ? 'أدخل أرقام صحيحة' : n > 100 ? `تحتاج ${n} — ما تنلحق بالفاينل، ركّز على البوتنلمه` : n === 0 ? 'ضامن النجاح حتى بصفر' : `تحتاج ${n} أو أكثر في الفاينل`; }

function exCard(e){ const dd = e.d ? diffD(e.d,today()) : null, b = {'Bütünleme':'b1',Vize:'b2',Quiz:'b3'}[e.ty] || '';
  return `<div class="ex${dd !== null && dd <= 3 ? ' soon' : ''}"><div class="between"><b dir="auto">${esc(short(course(e.c).name))}</b><span class="badge ${b}">${esc(e.ty)}</span></div>
  <div class="between"><span class="cdn">${left(dd)}</span><span class="mute">${course(e.c).ak} AKTS</span></div>${e.n ? `<div class="mute">${esc(e.n)}</div>` : ''}
  <div class="two"><label>التاريخ<input type="date" value="${esc(e.d)}" data-ed="${esc(e.id)}"></label><label>الوقت<input type="time" value="${esc(e.t)}" data-et="${esc(e.id)}"></label></div><button data-dn="${esc(e.id)}" type="button">خلصت منه</button></div>`; }
function renderExams(){ const t = today(), up = upcoming(t), far = e => e.d && diffD(e.d,t) > 21;
  $('exNow').innerHTML = up.filter(e => !far(e)).map(exCard).join('') || '<p class="mute">ما فيه اختبارات قريبة.</p>';
  $('exLater').innerHTML = up.filter(far).map(exCard).join('') || '<p class="mute">أضف مواعيد الفيزات والفاينلات الجاية لما تنزل، وتنتقل فوق لما تقرب.</p>'; }

function renderStats(){
  const t = today(), ds = Array.from({length:14},(_,i) => addD(t,-i)), pc = d => S.hist[d] ? Math.round(S.hist[d].d*100/Math.max(1,S.hist[d].n)) : 0;
  let st = 0, d = pc(t) >= 50 ? t : addD(t,-1); while (pc(d) >= 50){ st++; d = addD(d,-1); }
  const wk = ds.slice(0,7), used = wk.filter(x => S.hist[x]), fm = wk.reduce((a,x) => a+(S.foc[x]||0),0);
  $('kp').innerHTML = [[st,'أيام متتالية (50%+)'],[used.length ? Math.round(used.reduce((a,x) => a+pc(x),0)/used.length)+'%' : '–','متوسط الأسبوع'],[fm,'دقيقة تركيز هالأسبوع']].map(([a,b]) => `<div><b>${a}</b>${b}</div>`).join('');
  const hr = (a,p,c) => `<div class="hr"><span>${a}</span><div class="bar"><i style="width:${p}%"></i></div><span>${c}</span></div>`;
  $('days').innerHTML = ds.map(x => hr(x === t ? 'اليوم' : DAYS[dparse(x).getDay()]+' '+Number(x.slice(8)),pc(x),S.hist[x] ? pc(x)+'%' : '–')).join('');
  $('hab').innerHTML = [['fj','الفجر'],['zr','الظهر / الجمعة'],['as','العصر'],['mg','المغرب'],['is','العشاء'],['w0','ورد الفجر'],['hf','الحفظ'],['mq','المقرأة'],['shr','مسار إشراق'],['wt','الوتر']].map(([id,n]) => { const c = ds.filter(x => { const c = S.checks[x]||{}; return c[id] || (id === 'mq' && c.ish); }).length; return hr(n,c*100/14,c+'/14'); }).join('');
}
function renderTimer(){
  const T = S.timer, now = Date.now(); if (document.activeElement !== $('tw')) $('tw').value = S.tw; if (document.activeElement !== $('tb')) $('tb').value = S.tb;
  if (T && T.end <= now){ if (T.k === 'w'){ const d = dstr(new Date(T.end)); S.foc[d] = (S.foc[d]||0)+T.len; toast('خلصت الجلسة. ابدأ راحتك.'); } S.timer = null; brk = T.k === 'w'; save(); renderStats(); return renderTimer(); }
  const s = T ? Math.ceil((T.end-now)/1000) : (brk ? S.tb : S.tw)*60;
  $('clock').textContent = pad(Math.floor(s/60))+':'+pad(s%60);
  $('e-c').textContent = !T && !brk && sx ? pad(sx.len)+':00' : $('clock').textContent; $('e-go').textContent = T ? 'إيقاف المؤقت' : brk ? 'ابدأ الراحة' : 'ابدأ المؤقت';
  $('tmsg').textContent = T ? (T.k === 'w' ? 'ركّز على شيء واحد، والجوال بعيد' : 'راحة — تحرك واشرب ماء') : brk ? 'وقت الراحة' : 'اكتب هدف الجلسة قبل ما تبدأ';
  $('tgo').hidden = !!T; $('tgo').textContent = brk ? 'ابدأ الراحة' : 'ابدأ الجلسة'; $('tstop').hidden = !T && !brk; $('tstop').textContent = T ? 'إيقاف' : 'تخطّي الراحة';
}
let brk = false;

const IQ = ['مين بيستفيد منه بالضبط؟','هل فيه مثله موجود؟ (علّم لو ما فيه)','يقربني من أهدافي (الدراسة، الحفظ، الحملة)؟'];
function renderMore(){
  $('sp').value = S.sp; $('em').value = S.em; $('hj').value = S.hj; $('th').value = S.th; $('n-p').value = S.nt.p; $('n-t').value = S.nt.t; $('n-e').value = S.nt.e;
  $('ncard').hidden = !N; $('upc').hidden = !!N || !('serviceWorker' in navigator); if (N) $('nst').textContent = N.notifGranted() ? 'التنبيهات شغّالة وتشتغل والتطبيق مقفل.' : 'التنبيهات موقوفة من الجهاز. اضغط «جرّب تنبيه» للسماح.';
  if (!$('adj').contains(document.activeElement)) $('adj').innerHTML = PN.map((n,i) => `<label>${n}<input type="number" min="-60" max="60" data-a="${i}" value="${S.adj[i]}"></label>`).join('');
  $('recs').innerHTML = S.rec.map(r => `<div class="li"><div><b>${esc(r.x)}</b><div class="mute">${r.days.map(d => DAYS[d]).join('، ')} · ${fmt(toM(r.t))}</div></div><button type="button" data-re="${esc(r.id)}">تعديل</button></div>`).join('') || '<p class="mute">أضف محاضراتك مرة وحدة، وتطلع كل أسبوع في يومها.</p>';
  const off = Object.keys(S.ov).filter(k => S.ov[k].off);
  $('offs').innerHTML = off.length ? `<p class="mute gap">مهام أوقفتها نهائياً:</p>`+off.map(k => `<div class="li"><span>${esc(S.ov[k].x||k)}</span><button type="button" data-on="${esc(k)}">رجّعها</button></div>`).join('') : '';
  $('ideas').innerHTML = S.ideas.map((it,i) => { const ok = it.q.every(Boolean); return `<div class="idea"><div class="between"><b>${esc(it.x)}</b><button class="del" data-di="${i}" type="button" aria-label="حذف الفكرة">${X}</button></div>${IQ.map((q,j) => `<label><input type="checkbox" data-iq="${i}-${j}" ${it.q[j] ? 'checked' : ''}>${q}</label>`).join('')}<strong class="${ok ? 'go' : ''}">${ok ? 'عدّت — حطها في الإجازة بوقت محدد' : 'خلّها في الدفتر الحين'}</strong></div>`; }).join('') || '<p class="mute gap">الدفتر فاضي.</p>';
}
function renderAll(){ theme(); renderHeader(); renderToday(); renderCourses(); renderExams(); renderStats(); renderTimer(); renderTimes(); renderHilm(); renderMore(); calcNeed(); }

// ===== الأحداث
const H1 = {faith:'برنامج الإيمان',uni:'الجامعة',life:'يومي',hilm:'الحِلم',more:'المزيد'};
function go(v){ tab = v; document.querySelectorAll('nav button').forEach(x => { x.classList.toggle('on',x.dataset.v === v); x.setAttribute('aria-current',x.dataset.v === v ? 'page' : 'false'); });
  document.querySelectorAll('.view').forEach(x => x.classList.toggle('on',x.id === 'v-'+v)); document.body.classList.toggle('sub',v !== 'faith'); document.body.dataset.t = v; $('h1').textContent = H1[v];
  const sl = document.querySelector('#v-'+v+' .slot'); if (sl) sl.appendChild($('dayc')); renderToday(); if (v === 'life') renderStats(); scrollTo(0,0); }
document.querySelectorAll('.seg').forEach(g => g.onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; g.querySelectorAll('button').forEach(x => { x.classList.toggle('on',x === b); x.setAttribute('aria-pressed',x === b); });
  g.parentNode.querySelectorAll('.pane').forEach(x => x.classList.toggle('on',x.id === 'p-'+b.dataset.s)); if (b.dataset.s === 'times') renderTimes(); if (b.dataset.s === 'hab') renderStats(); g.scrollIntoView({block:'nearest'}); });
$('tn').onclick = () => { tfrom += 30; renderTimes(); }; $('tp').onclick = () => { tfrom = Math.max(0,tfrom-30); renderTimes(); };
$('fam').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ S.fam[today()] = Number(b.dataset.f); save(); renderHilm(); } };
['a','b'].forEach(k => $('h-'+k).oninput = e => $('h-'+k+'v').textContent = e.target.value);
$('hf').onsubmit = e => { e.preventDefault(); const x = {id:uid('h'),at:Date.now(),b:Number($('h-b').value),a:Number($('h-a').value),h:[...$('h-h').querySelectorAll('input:checked')].map(i => i.value),n:$('h-n').value.trim()}; change('انحفظ الموقف. الله يعينك ويقويك.',() => S.hilm.push(x)); e.target.reset(); ['a','b'].forEach(k => $('h-'+k+'v').textContent = $('h-'+k).value); };
$('h-l').onclick = e => { const b = e.target.closest('[data-hd]'); if (b) change('انحذف الموقف',() => S.hilm = S.hilm.filter(x => x.id !== b.dataset.hd)); };
$('nav').onclick = e => { const b = e.target.closest('[data-v]'); if (b) go(b.dataset.v); };
window.appBack = () => { if ($('pst').open){ $('pst').close(); return true; } if ($('ses').open){ $('ses').close(); return true; } if ($('sheet').open){ $('sheet').close(); return true; } if (tab !== 'faith'){ go('faith'); return true; } if (cur !== today()){ cur = today(); renderToday(); return true; } return false; };
window.appResume = () => { if (purge()) save(); cur = last === today() ? cur : today(); last = today(); renderAll(); sync(); };
window.appImport = txt => { try { const o = normalize(JSON.parse(txt)); change('تم الاستيراد',() => S = o); $('io').value = ''; } catch(e){ toast('النص أو الملف غير صحيح، وبياناتك ما تغيرت.'); } };
window.appMsg = m => toast(m);
$('quote').onclick = () => { qi = (qi+1)%QUOTES.length; renderHeader(); };
$('prev').onclick = () => { cur = addD(cur,-1); renderToday(); }; $('next').onclick = () => { cur = addD(cur,1); renderToday(); }; $('gotoday').onclick = () => { cur = today(); renderToday(); };
$('hd').onchange = e => { S.hd = e.target.checked; save(); renderToday(); };
const snap = ds => { const P = plan(ds), c = S.checks[ds]||{}; S.hist[ds] = {d:P.items.filter(x => c[x.id]).length,n:P.items.length}; };
const listonchange = e => { const id = e.target.dataset.c; if (!id) return; const c = S.checks[cur] = S.checks[cur] || {}; if (e.target.checked) c[id] = 1; else delete c[id]; snap(cur); save(); renderToday(); };
const listonclick = e => { const se = e.target.closest('[data-ses]'); if (se) return openSes(se.dataset.ses); const h = e.target.closest('[data-h]'), b = e.target.closest('[data-e]'); if (b) return openSheet(b.dataset.e); if (!h) return; const id = h.dataset.h;
  change('انحذفت من هذا اليوم',() => { const ex = S.extra[cur]; if (ex && ex.some(x => x.id === id)) S.extra[cur] = ex.filter(x => x.id !== id); else (S.hide[cur] = S.hide[cur] || []).push(id); if (S.hist[cur]) snap(cur); }); };
['l-f','l-u','l-l','l-s'].forEach(i => { $(i).onchange = listonchange; $(i).onclick = listonclick; });
document.querySelectorAll('.unhide').forEach(b => b.onclick = () => { delete S.hide[cur]; save(); renderToday(); });
JF.forEach(k => $(k).oninput = () => { (S.notes[cur] = S.notes[cur] || {})[k] = $(k).value; save(); renderJournal(); });
$('jl').onclick = e => { const b = e.target.closest('[data-j]'); if (b){ cur = b.dataset.j; renderToday(); document.querySelector('.jr').scrollIntoView(); } };
$('fill').onclick = () => { const c = S.checks[cur]||{}, old = $('did').value.trim(), add = plan(cur).items.filter(x => c[x.id] && !old.includes(x.x)).map(x => '• '+x.x);
  if (!add.length) return toast(old ? 'كل المهام المنجزة مكتوبة.' : 'ما علّمت على أي مهمة في هذا اليوم.'); change('انضافت مهامك المنجزة',() => (S.notes[cur] = S.notes[cur] || {}).did = [old,...add].filter(Boolean).join('\n')); };
document.querySelectorAll('.ndg').forEach(e => e.onclick = v => { if (!v.target.closest('[data-ten]')) return; brk = false; S.timer = {k:'w',len:10,end:Date.now()+600000}; save(); go('uni'); document.querySelector('[data-s=timer]').click(); renderTimer(); });

// جلسة التثبيت
const sesDone = (ds,id) => Number(((S.ses[ds]||{})[id]||{}).q) >= PASS;
const STEPS = {u:['حدد هدف: وش بتعرف بعد 45 دقيقة؟','اقرأ فقرة فقرة، وصنّفها تحت','اشرح «الفهم» بصوت عالي كأنك تدرّس أحد','قفّل الكتاب، واكتب «الحفظ» بيدك من ذاكرتك','اسأل نفسك 3 أسئلة، ثم اختبر نفسك مع Claude'],
  v:['اكتب عنوان المقطع','شفه والدفتر في يدك: وقّف كل 10 دقايق واكتب الفايدة بكلامك','قفّل كل شيء، ولخّصه في 5 أسطر من ذاكرتك','اشرحه بصوت عالي كأنك تدرّس أحد','اختبر نفسك مع Claude','اختر شيء واحد تطبقه الليلة']};
let sx = null;
const sd = () => { const d = S.ses[sx.ds] = S.ses[sx.ds] || {}; return d[sx.id] = d[sx.id] || {st:{},par:[],s:'',v:'',q:''}; };
function openSes(id){ if (!S.timer) brk = false; const x = plan(cur).items.find(i => i.id === id); if (!x) return; const o = sesOf(x), d = (S.ses[cur]||{})[id] || {};
  sx = {id,ds:cur,k:o.k,len:o.len,x:x.x,m:x.m,c:x.c}; $('e-h').textContent = x.x; $('e-vl').hidden = o.k !== 'v'; $('e-par').hidden = o.k !== 'u'; $('e-v').value = d.v || (x.own ? x.x.replace(/^إعادة تثبيت: /,'') : ''); $('e-s').value = d.s||''; $('e-q').value = d.q ?? ''; $('e-px').value = '';
  drawSes(); renderTimer(); $('ses').showModal(); $('ses').scrollTop = 0; }
function drawSes(){ const d = (S.ses[sx.ds]||{})[sx.id] || {st:{},par:[]}, q = d.q === '' || d.q === undefined ? null : Number(d.q);
  $('e-st').innerHTML = STEPS[sx.k].map((t,i) => `<label class="stp"><input type="checkbox" data-st="${i}" ${d.st[i] ? 'checked' : ''}>${t}</label>`).join('');
  $('e-pl').innerHTML = ['حفظ','فهم','عبور'].map(k => { const l = d.par.map((p,i) => ({...p,i})).filter(p => p.k === k); return l.length ? `<p class="mute gap">${k} (${l.length})</p>`+l.map(p => `<div class="li"><span>${esc(p.x)}</span><button class="del" type="button" data-pd="${p.i}" aria-label="حذف الفقرة">${X}</button></div>`).join('') : ''; }).join('');
  $('e-r').innerHTML = q === null ? '<p class="mute gap">تحتاج 80 أو أكثر عشان تثبت.</p>' : q >= PASS ? '<p class="res">ثبتت، ما شاء الله.</p><button class="pri" type="button" data-ok>علّمها منجزة</button>' : '<p class="res">ما ثبتت للحين. لا تنتقل للجديد.</p><button class="pri" type="button" data-re>أعدها بكرة</button>'; }
$('e-st').onchange = e => { const i = e.target.dataset.st; if (e.target.checked) sd().st[i] = 1; else delete sd().st[i]; save(); };
[['e-v','v'],['e-s','s'],['e-q','q']].forEach(([i,k]) => $(i).oninput = e => { sd()[k] = k === 'q' && e.target.value !== '' ? Math.max(0,Math.min(100,Number(e.target.value))) : e.target.value; save(); if (k === 'q') drawSes(); });
$('e-par').onclick = e => { const b = e.target.closest('[data-pk]'), r = e.target.closest('[data-pd]'); if (b){ const x = $('e-px').value.trim(); if (!x) return $('e-px').focus(); sd().par.push({x,k:b.dataset.pk}); $('e-px').value = ''; $('e-px').focus(); } else if (r) sd().par.splice(Number(r.dataset.pd),1); else return; save(); drawSes(); };
$('e-go').onclick = () => { if (S.timer){ S.timer = null; brk = false; } else { const k = brk ? 'b' : 'w', len = brk ? S.tb : sx.len; brk = false; S.timer = {k,len,end:Date.now()+len*60000}; } save(); renderTimer(); };
$('e-cp').onclick = async () => { const d = sd(), b = $('e-cp'), t = claudePrompt(sx.k,sx.k === 'v' ? d.v || sx.x : sx.x,d.s,d.par); try { if (N) N.copy(t); else await navigator.clipboard.writeText(t); b.textContent = 'انتسخ، الصقه في Claude'; } catch(e){ b.textContent = 'ما انتسخ، جرّب مرة ثانية'; } setTimeout(() => b.textContent = 'انسخ الطلب لـ Claude',3000); };
$('e-r').onclick = e => { const nd = addD(sx.ds,1); if (e.target.closest('[data-ok]')){ $('ses').close(); const c = S.checks[sx.ds] = S.checks[sx.ds] || {}; c[sx.id] = 1; snap(sx.ds); save(); renderToday(); toast('انحسبت لك. الله يثبّتك.'); }
  else if (e.target.closest('[data-re]')){ $('ses').close(); const x = 'إعادة تثبيت: '+(sd().v || sx.x).replace(/^إعادة تثبيت: /,''); if ((S.extra[nd]||[]).some(i => i.x === x)) return toast('الإعادة موجودة في بكرة.'); change('انضافت الإعادة لبكرة',() => (S.extra[nd] = S.extra[nd] || []).push({id:uid('x'),x,t:pad(Math.floor(sx.m/60)%24)+':'+pad(sx.m%60),n:'ثبّتها قبل أي شيء جديد',c:sx.c,sk:sx.k})); } };
$('e-x').onclick = () => $('ses').close(); $('ses').onclose = () => renderToday();

// نافذة المهمة
let ed = null;
$('s-days').innerHTML = DAYS.map((d,i) => `<label><input type="checkbox" value="${i}">${d}</label>`).join('');
const dayBox = () => [...$('s-days').querySelectorAll('input')];
function openSheet(id, week){
  const it = id && (plan(cur).items.find(x => x.id === id)), r = id && S.rec.find(x => x.id === id), own = !id || r || (it && it.own);
  const src = r || (own && id && (S.extra[cur]||[]).find(x => x.id === id)) || {};
  ed = {id,own,rec:!!r,it}; $('s-e').textContent = ''; $('s-own').hidden = !own; $('s-sys').hidden = own;
  $('sh').textContent = !id ? 'مهمة جديدة' : own ? 'تعديل المهمة' : it.x;
  if (own){ $('s-x').value = src.x||''; $('s-t').value = src.t||''; $('s-n').value = src.n||''; $('s-k').value = src.c || (r ? 'u' : id ? 'l' : week || tab === 'uni' ? 'u' : tab === 'faith' ? 'f' : 'l'); $('s-r').value = r || week ? 'week' : 'once'; dayBox().forEach(b => b.checked = r ? r.days.includes(+b.value) : +b.value === dparse(cur).getDay()); $('s-days').hidden = $('s-r').value !== 'week'; }
  else { const fix = it.tag === 'فرض' || it.tag === 'اختبار' || /^(rv|pp)e/.test(it.id); ed.fix = fix; $('s-d').textContent = it.tag === 'فرض' ? 'وقت الصلاة ينضبط من: المزيد ← ضبط أوقات الصلاة.' : fix ? 'مرتبطة بموعد الاختبار — عدّلها من تبويب الاختبارات.' : 'التعديل ينطبق على كل الأيام.'; $('s-m').parentNode.hidden = fix; $('s-m').value = (S.ov[id]||{}).dm||0; $('s-sc').parentNode.hidden = fix; $('s-sc').value = it.c; }
  $('s-del').hidden = !id || ed.fix; $('s-del').textContent = own ? 'حذف' : 'أوقفها نهائياً'; $('sheet').showModal();
}
document.querySelectorAll('.addb').forEach(b => b.onclick = () => openSheet()); $('addr').onclick = () => openSheet(null,true); $('s-c').onclick = () => $('sheet').close(); $('s-r').onchange = () => $('s-days').hidden = $('s-r').value !== 'week';
$('sf').onsubmit = e => { e.preventDefault(); if (ed.fix) return $('sheet').close();
  if (!ed.own){ const dm = Math.max(-240,Math.min(240,Math.round(Number($('s-m').value)||0))); const c = $('s-sc').value, o = {}; if (dm) o.dm = dm; if (c !== catOf({id:ed.it.id,tag:ed.it.tag})) o.c = c; $('sheet').close(); return change('تم الحفظ',() => { if (Object.keys(o).length) S.ov[ed.id] = o; else delete S.ov[ed.id]; }); }
  const x = $('s-x').value.trim(), t = $('s-t').value, n = $('s-n').value.trim(), days = dayBox().filter(b => b.checked).map(b => +b.value), wk = $('s-r').value === 'week';
  if (!x || !t || (wk && !days.length)) return $('s-e').textContent = !x ? 'اكتب المهمة' : !t ? 'حدد الوقت' : 'اختر يوم واحد على الأقل';
  $('sheet').close(); change(ed.id ? 'تم التعديل' : 'انضافت المهمة',() => { const c = $('s-k').value, old = S.rec.find(r => r.id === ed.id), id = ed.id || uid('x');
    S.rec = S.rec.filter(r => r.id !== id); if (S.extra[cur]) S.extra[cur] = S.extra[cur].filter(r => r.id !== id);
    if (wk) S.rec.push({id,x,t,n,c,days,from:old ? old.from : cur}); else (S.extra[cur] = S.extra[cur] || []).push({id,x,t,n,c,...(ed.it && ed.it.sk ? {sk:ed.it.sk} : {})}); }); };
$('s-del').onclick = () => { $('sheet').close(); change(ed.own ? 'انحذفت المهمة' : 'توقفت المهمة',() => { if (!ed.own) S.ov[ed.id] = {off:1,x:ed.it.x}; else { S.rec = S.rec.filter(r => r.id !== ed.id); if (S.extra[cur]) S.extra[cur] = S.extra[cur].filter(r => r.id !== ed.id); } }); };
$('recs').onclick = e => { const b = e.target.closest('[data-re]'); if (b) openSheet(b.dataset.re); };
$('offs').onclick = e => { const b = e.target.closest('[data-on]'); if (b) change('رجعت المهمة',() => delete S.ov[b.dataset.on]); };

$('p-courses').addEventListener('change',e => { const id = e.target.dataset.g; if (id){ course(id).g = e.target.value; save(); renderCourses(); } });
$('p-courses').addEventListener('click',e => { const b = e.target.closest('[data-dc]'); if (b) change('انحذفت المادة واختباراتها',() => { const id = b.dataset.dc; S.courses = S.courses.filter(c => c.id !== id); S.exams = S.exams.filter(x => x.c !== id); }); });
['qv','qw','qt'].forEach(i => $(i).oninput = calcNeed);
$('cf').onsubmit = e => { e.preventDefault(); const name = $('cn').value.trim(), ak = Number($('ca').value), term = $('cterm').value; if (!name) return; change('انضافت المادة',() => S.courses.push({id:uid('c'),term,name,ak,g:''})); e.target.reset(); };
$('p-exams').addEventListener('change',e => { const a = e.target.dataset.ed, b = e.target.dataset.et; if (!a && !b) return; const v = e.target.value; change(a && v && v < today() ? 'التاريخ فات، فانحذف الاختبار' : 'تحدّث الموعد',() => S.exams.find(x => x.id === (a||b))[a ? 'd' : 't'] = v); });
$('p-exams').addEventListener('click',e => { const b = e.target.closest('[data-dn]'); if (b) change('انحذف الاختبار',() => S.exams = S.exams.filter(x => x.id !== b.dataset.dn)); });
$('ef').onsubmit = e => { e.preventDefault(); if (!$('ec').value) return toast('أضف مادة أول من تبويب المواد'); if ($('ed').value && $('ed').value < today()) return toast('التاريخ فات. اختر تاريخ جاي.'); const x = {id:uid('e'),c:$('ec').value,ty:$('ety').value,d:$('ed').value,t:$('et').value,n:$('en').value.trim()}; change('انضاف الاختبار',() => S.exams.push(x)); e.target.reset(); };

$('tgo').onclick = () => { const k = brk ? 'b' : 'w', len = brk ? S.tb : S.tw; brk = false; S.timer = {k,len,end:Date.now()+len*60000}; save(); renderTimer(); };
$('tstop').onclick = () => { brk = false; S.timer = null; save(); renderTimer(); };
[['tw',180],['tb',60]].forEach(([k,mx]) => $(k).onchange = e => { S[k] = Math.max(1,Math.min(mx,Math.round(Number(e.target.value))||1)); e.target.value = S[k]; save(); renderTimer(); });

$('sp').onchange = e => { S.sp = e.target.value || S.sp; save(); renderAll(); };
['em','th'].forEach(k => $(k).onchange = e => { S[k] = e.target.value; save(); renderAll(); });
$('hj').onchange = e => { S.hj = Number(e.target.value); save(); renderAll(); };
['p','t','e'].forEach(k => $('n-'+k).onchange = e => { S.nt[k] = k === 'p' ? Number(e.target.value) : e.target.value; save(); });
$('adj').onchange = e => { const i = e.target.dataset.a; if (i === undefined) return; S.adj[i] = Math.max(-60,Math.min(60,Math.round(Number(e.target.value))||0)); e.target.value = S.adj[i]; save(); renderHeader(); renderToday(); };
$('asknb').onclick = () => N.askNotif(); $('ntest').onclick = () => N.notifGranted() ? N.testNotif() : N.askNotif(); $('nset').onclick = () => N.openSettings();
$('if').onsubmit = e => { e.preventDefault(); const x = $('ix').value.trim(); if (!x) return; S.ideas.unshift({x,q:[false,false,false]}); e.target.reset(); save(); renderMore(); };
$('ideas').onchange = e => { const v = e.target.dataset.iq; if (!v) return; const [i,j] = v.split('-').map(Number); S.ideas[i].q[j] = e.target.checked; save(); renderMore(); };
$('ideas').onclick = e => { const b = e.target.closest('[data-di]'); if (b) change('انحذفت الفكرة',() => S.ideas.splice(Number(b.dataset.di),1)); };
async function webExport(name, text){
  const f = new File([text],name,{type:'application/json'});
  if (IOS && navigator.canShare && navigator.canShare({files:[f]})){ try { await navigator.share({files:[f]}); } catch(e){ if (e.name !== 'AbortError') toast('ما قدرت أحفظ الملف. استخدم «نسخ كنص».'); } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href),10000);
}
$('ff').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f) try { window.appImport(await f.text()); } catch(x){ toast('ما قدرت أقرأ الملف.'); } };
$('fx').onclick = () => (N ? N.exportFile.bind(N) : webExport)('jadwal-'+today()+'.json',JSON.stringify(S)); $('fi').onclick = () => N ? N.importFile() : $('ff').click();
$('cp').onclick = async () => { const s = JSON.stringify(S); $('io').value = s; try { if (N) N.copy(s); else await navigator.clipboard.writeText(s); toast('انتسخت. الصقها في الملاحظات.'); } catch(e){ $('io').select(); toast('النص في الخانة — انسخه يدوياً.'); } };
$('calc').onclick = async () => { const u = 'https://memex143780-jpg.github.io/claude-artifact/docs/calendar.ics'; try { if (N) N.copy(u); else await navigator.clipboard.writeText(u); toast('انتسخ الرابط.'); } catch(e){ prompt('انسخ الرابط:',u); } };
$('imp').onclick = () => window.appImport($('io').value);
$('rst').onclick = () => change('رجع الافتراضي',() => S = DEF());

if (purge()) save();
document.body.dataset.t = 'faith'; $('h1').textContent = H1.faith; document.querySelector('.slot').appendChild($('dayc'));
renderAll(); sync();
setInterval(() => { if (S.timer || tab === 'uni' || $('ses').open) renderTimer(); },1000);
setInterval(() => { const t = today(); if (last !== t) return window.appResume(); renderHeader(); if (cur === t) renderToday(); else renderMust(); },30000);
document.addEventListener('visibilitychange',() => { if (document.hidden){ if (syncT) sync(); } else if (!N) window.appResume(); });
$('ios').hidden = !IOS || navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
if (!N && 'serviceWorker' in navigator && location.protocol.startsWith('http')){ const had = !!navigator.serviceWorker.controller; let once = false; navigator.serviceWorker.addEventListener('controllerchange',() => { if (had && !once && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){ once = true; location.reload(); } }); navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r => {
    const check = () => r.update().catch(() => {}); document.addEventListener('visibilitychange',() => { if (!document.hidden) check(); });
    $('upb').onclick = async () => { $('upv').textContent = 'أبحث عن تحديث…'; try { await r.update(); const w = r.installing || r.waiting; if (!w){ $('upv').textContent = 'عندك آخر نسخة.'; return; } w.addEventListener('statechange',() => { if (w.state === 'activated' && !once){ once = true; location.reload(); } if (w.state === 'redundant') $('upv').textContent = 'ما اكتمل التحديث. جرّب مرة ثانية.'; }); } catch(e){ $('upv').textContent = 'ما قدرت أتصل. تأكد من الإنترنت.'; } }; }).catch(() => {});
  caches.keys().then(k => { const v = k.filter(x => x.startsWith('talab-ilm-')).pop(); $('upv').textContent = 'يتحدث لحاله لما تفتحه والإنترنت شغّال. بياناتك ما تنمسح.'+(v ? ' رقم النسخة: '+v.slice(10,16) : ''); }).catch(() => {}); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); }
}
