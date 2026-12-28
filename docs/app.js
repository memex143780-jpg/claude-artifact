{
const N = window.Native || null, $ = id => document.getElementById(id), KEY = 'jadwal-talab-v1';
const IOS = !N && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = p => p+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);
const X = '<svg><use href="#i-x"/></svg>';
const QUOTES = [['أحب الأعمال إلى الله أدومها وإن قلّ','متفق عليه'],['احرص على ما ينفعك، واستعن بالله ولا تعجز','رواه مسلم'],['الاستمرارية أهم من المثالية',''],['حتى لو خرجت بفائدة واحدة، فقد ربحت شيئاً',''],['لو أن الناس كلما استصعبوا شيئًا تركوه، لَما قام للناس دنيا ولا دين','عمر بن عبد العزيز'],['إذا جاء إبليس فقال: كم تدعو ولا ترى إجابة؟ فقل: أنا أتعبد بالدعاء','ابن الجوزي']];
let cur = today(), last = cur, qi = Math.floor(Math.random()*QUOTES.length), tab = "day", tfrom = 0, syncT = 0, undoS = null;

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
const flip = new Set();
function renderRent(){
  const t = today(), P = plan(t).items, ch = S.checks[t]||{}, m = nowMin(), r = rent(P,ch), [h,b] = rentText(t,r), on = nowTask(P,ch,m), nx = P.find(x => !ch[x.id] && x.m > m), g = nudge(t,P,ch,m), ex = upcoming(t)[0], dn = P.filter(x => ch[x.id]).length;
  $('rent').innerHTML = `<h2>${h}</h2><p>${b}</p><div class="pay">${r.list.map(x => `<span class="${x.ok ? 'ok' : ''}">${x.ok ? '✓ ' : ''}${x.n}</span>`).join('')}</div>
    <p class="mute">أنجزت ${dn}، وباقي عليك ${P.length-dn}.${ex ? ` أقرب اختبار: ${esc(short(course(ex.c).name))}، ${left(ex.d ? diffD(ex.d,t) : null)}.` : ''}</p>`+
    (on || nx ? `<button class="nowb" type="button" data-nw="${esc((on||nx).id)}">${on ? `الحين: ${esc(on.x)}<small>لين ${fmt(on.m+durOf(on))}. خلّك فيها بس.</small>` : `الجاية: ${esc(nx.x)}<small>${fmt(nx.m)}</small>`}</button>` : '')+
    (g && g.k === 'bad' && !S.timer ? `<div class="warn"><b>${g.h}</b><p>${g.b}</p><button type="button" data-ten>ابدأ 10 دقايق الحين</button></div>` : '');
}
$('rent').onclick = e => { const b = e.target.closest('[data-nw]');
  if (e.target.closest('[data-ten]')){ brk = false; S.timer = {k:'w',len:10,end:Date.now()+600000}; save(); go('uni'); document.querySelector('[data-s=timer]').click(); renderTimer(); }
  else if (b){ if (cur !== today()){ cur = today(); renderToday(); } const el = [...$('l-d').querySelectorAll('[data-c]')].find(i => i.dataset.c === b.dataset.nw); if (el) el.scrollIntoView({block:'center',behavior:'smooth'}); } };
$('mp').onclick = async () => { let s = ''; try { s = await navigator.clipboard.readText(); } catch(_){} let r = parsePaste(s); if (!r.notes.length && !r.tasks.length){ s = await askPaste(); if (s === null) return; r = parsePaste(s); }
  applyPaste(r); };
const askPaste = () => new Promise(ok => { const d = $('pst'); $('pst-t').value = ''; d.onclose = () => ok(d.returnValue === 'ok' ? $('pst-t').value : null); d.returnValue = ''; d.showModal(); });
function applyPaste(r){ let n = 0; const N1 = r.notes.filter(x => !((S.notes[x.d]||{})[x.k]||'').includes(x.x)), T1 = r.tasks.filter(x => !(S.extra[x.d]||[]).some(e => e.x === x.x)); n = N1.length+T1.length;
  if (!n) return toast(r.notes.length+r.tasks.length ? 'كل هذا مضاف من قبل.' : 'ما لقيت شيء أضيفه. انسخ النص كامل من Claude.');
  change(`انضاف ${n} في مكانها`,() => { N1.forEach(x => { const o = S.notes[x.d] = S.notes[x.d] || {}; o[x.k] = [o[x.k],(x.k === 'did' ? '• ' : '')+x.x].filter(Boolean).join('\n'); }); T1.forEach(x => (S.extra[x.d] = S.extra[x.d] || []).push({id:uid('x'),t:x.t,x:x.x,n:'',c:x.c})); }); }
function renderToday(){
  renderRent();
  const ds = cur, d = dparse(ds), P = plan(ds), ch = S.checks[ds] || {}, isT = ds === today(), tt = times(ds), nk = isT ? nextPrayer().k : -1;
  $('dname').textContent = DAYS[d.getDay()]+(isT ? ' (اليوم)' : '');
  $('dsub').textContent = [greg(d),hijri(ds),P.ph.label+(P.ex ? ' · وضع الاختبارات' : '')].filter(Boolean).join(' · ');
  const part = P.items, done = part.filter(x => ch[x.id]).length, pct = part.length ? Math.round(done*100/part.length) : 0;
  $('pbar').style.width = pct+'%'; $('ptxt').textContent = `${pct}% منجز · ${done} من ${part.length}`;
  $('gotoday').hidden = isT; $('ptxt').hidden = isT;
  $('pt').innerHTML = tt.t.map((m,i) => `<div class="${i === nk ? 'nx' : ''}">${i === 2 && d.getDay() === 5 ? 'الجمعة' : PN[i]}<b>${fmt(m).slice(0,-2)}</b></div>`).join('');
  $('ptnote').textContent = tt.exact ? 'من جدول الأوقات اللي أرسلته.' : 'محسوبة فلكياً لنفس منطقتك — ممكن تفرق دقيقة أو دقيقتين.';
  $('hd').checked = S.hd;
  const list = l => { const past = isT ? l.filter(x => x.m <= nowMin()) : [], nowId = past.length ? past[past.length-1].id : null;
    return x => S.hd && ch[x.id] ? '' : `<div class="it k-${x.c}${ch[x.id] ? ' done' : isT && x.m+durOf(x) < nowMin() ? ' late' : ''}${x.id === nowId ? ' now' : ''}"><input type="checkbox" data-c="${esc(x.id)}" ${ch[x.id] ? 'checked' : ''} aria-label="تم: ${esc(x.x)}"><div class="t">${fmt(x.m)}${sesOf(x) ? `<small>إلى ${fmt(x.m+sesOf(x).len).slice(0,-2)}</small>` : ''}</div>
    <button class="b" type="button" data-e="${esc(x.id)}"><span class="x">${esc(x.x)}</span>${x.tag && !['فرض','مذاكرة','دراسة','مسار','إضافي'].includes(x.tag) ? `<span class="tag">${esc(x.tag)}</span>` : ''}${x.n ? `<small>${esc(x.n)}</small>` : ''}</button>
    <button class="del" data-h="${esc(x.id)}" type="button" aria-label="إخفاء لهذا اليوم">${X}</button>${sesOf(x) ? `<button class="go1" type="button" data-ses="${esc(x.id)}">${sesDone(ds,x.id) ? 'ثبتت ✓ افتحها' : 'ابدأ الجلسة'}</button>` : ''}</div>`; };
  const row = list(P.items);
  $('l-d').innerHTML = faithBlocks(ds,P.items).map(b => { const n = b.items.filter(x => ch[x.id]).length, full = n === b.items.length, shut = full !== flip.has(ds+b.n);
    return `<div class="card blk${full ? ' full' : ''}"><button class="bh between" type="button" data-b="${b.n}" aria-expanded="${!shut}"><h2>${b.n} <span class="bt">${fmt(b.t)}</span></h2><span class="mute">${full ? '✓ ' : ''}${n}/${b.items.length}</span></button>${shut ? '' : b.items.map(row).join('')}</div>`; }).join('');
  document.querySelectorAll('.unhide').forEach(b => b.hidden = !P.hidden);
  const nt = S.notes[ds] || {}; for (const k of JF) if (document.activeElement !== $(k)) $(k).value = nt[k] || '';
  $('jd').textContent = DAYS[d.getDay()]+' '+greg(d); renderJournal();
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
  let st = 0, d = paid(t) ? t : addD(t,-1); while (paid(d)){ st++; d = addD(d,-1); }
  const wk = ds.slice(0,7), used = wk.filter(x => S.hist[x]), fm = wk.reduce((a,x) => a+(S.foc[x]||0),0);
  $('kp').innerHTML = [[st,'أيام دفعت إيجارها ورا بعض'],[used.length ? Math.round(used.reduce((a,x) => a+pc(x),0)/used.length)+'%' : '–','متوسط الأسبوع'],[fm,'دقيقة تركيز هالأسبوع']].map(([a,b]) => `<div><b>${a}</b>${b}</div>`).join('');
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
function renderAll(){ theme(); renderHeader(); renderToday(); renderCourses(); renderExams(); renderStats(); renderTimer(); renderTimes(); renderHilm(); renderIsh(); renderSoul(); renderMore(); calcNeed(); }

// ===== الأحداث
const H1 = {day:'جدول اليوم',faith:'أوقات الصلاة',uni:'الاختبارات والمواد',life:'إنجازي ويومياتي',ishraq:'مسار إشراق',tools:'أسلحتي',hilm:'الحِلم',more:'المزيد'};
const top = v => ['day','ishraq','tools'].includes(v) ? v : v === 'hilm' ? 'tools' : 'more';
function go(v){ tab = v; const nv = top(v); document.querySelectorAll('nav button').forEach(x => { x.classList.toggle('on',x.dataset.v === nv); x.setAttribute('aria-current',x.dataset.v === nv ? 'page' : 'false'); });
  document.querySelectorAll('.view').forEach(x => x.classList.toggle('on',x.id === 'v-'+v)); document.body.classList.toggle('sub',v !== 'day'); document.body.dataset.t = v; $('h1').textContent = H1[v]; $('back').hidden = top(v) === v;
  renderToday(); if (v === 'life') renderStats(); if (v === 'ishraq'){ wkSel = 0; renderIsh(); } if (v === 'tools') renderSoul(); if (v === 'faith') renderTimes(); scrollTo(0,0); }
$('back').onclick = () => go(top(tab)); document.querySelector('.menu').onclick = e => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); };
document.querySelectorAll('.seg').forEach(g => g.onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; g.querySelectorAll('button').forEach(x => { x.classList.toggle('on',x === b); x.setAttribute('aria-pressed',x === b); });
  g.parentNode.querySelectorAll('.pane').forEach(x => x.classList.toggle('on',x.id === 'p-'+b.dataset.s)); if (b.dataset.s === 'times') renderTimes(); if (b.dataset.s === 'hab') renderStats(); g.scrollIntoView({block:'nearest'}); });
$('tn').onclick = () => { tfrom += 30; renderTimes(); }; $('tp').onclick = () => { tfrom = Math.max(0,tfrom-30); renderTimes(); };
$('fam').onclick = e => { const b = e.target.closest('[data-f]'); if (b){ S.fam[today()] = Number(b.dataset.f); save(); renderHilm(); } };
['a','b'].forEach(k => $('h-'+k).oninput = e => $('h-'+k+'v').textContent = e.target.value);
$('hf').onsubmit = e => { e.preventDefault(); const x = {id:uid('h'),at:Date.now(),b:Number($('h-b').value),a:Number($('h-a').value),h:[...$('h-h').querySelectorAll('input:checked')].map(i => i.value),n:$('h-n').value.trim()}; change('انحفظ الموقف. الله يعينك ويقويك.',() => S.hilm.push(x)); e.target.reset(); ['a','b'].forEach(k => $('h-'+k+'v').textContent = $('h-'+k).value); };
$('h-l').onclick = e => { const b = e.target.closest('[data-hd]'); if (b) change('انحذف الموقف',() => S.hilm = S.hilm.filter(x => x.id !== b.dataset.hd)); };
$('nav').onclick = e => { const b = e.target.closest('[data-v]'); if (b) go(b.dataset.v); };
window.appBack = () => { if ($('tool').open){ $('tool').close(); return true; } if ($('pst').open){ $('pst').close(); return true; } if ($('ses').open){ $('ses').close(); return true; } if ($('sheet').open){ $('sheet').close(); return true; } if (tab !== 'day'){ go(top(tab) === tab ? 'day' : top(tab)); return true; } if (cur !== today()){ cur = today(); renderToday(); return true; } return false; };
window.appResume = () => { if (purge()) save(); cur = last === today() ? cur : today(); last = today(); renderAll(); sync(); };
window.appImport = txt => { try { const o = normalize(JSON.parse(txt)); change('تم الاستيراد',() => S = o); $('io').value = ''; } catch(e){ toast('النص أو الملف غير صحيح، وبياناتك ما تغيرت.'); } };
window.appMsg = m => toast(m);
$('quote').onclick = () => { qi = (qi+1)%QUOTES.length; renderHeader(); };
$('prev').onclick = () => { cur = addD(cur,-1); renderToday(); }; $('next').onclick = () => { cur = addD(cur,1); renderToday(); }; $('gotoday').onclick = () => { cur = today(); renderToday(); };
$('hd').onchange = e => { S.hd = e.target.checked; save(); renderToday(); };
const snap = ds => { const P = plan(ds), c = S.checks[ds]||{}; S.hist[ds] = {d:P.items.filter(x => c[x.id]).length,n:P.items.length,r:(r => [r.ok,r.n])(rent(P.items,c))}; };
const listonchange = e => { const id = e.target.dataset.c; if (!id) return; const c = S.checks[cur] = S.checks[cur] || {}; if (e.target.checked) c[id] = 1; else delete c[id]; snap(cur); save(); renderToday(); };
const listonclick = e => { const se = e.target.closest('[data-ses]'); if (se) return openSes(se.dataset.ses); const h = e.target.closest('[data-h]'), b = e.target.closest('[data-e]'); if (b) return openSheet(b.dataset.e); if (!h) return; const id = h.dataset.h;
  change('انحذفت من هذا اليوم',() => { const ex = S.extra[cur]; if (ex && ex.some(x => x.id === id)) S.extra[cur] = ex.filter(x => x.id !== id); else if ((S.ishx[cur]||[]).some(x => x.id === id)) S.ishx[cur] = S.ishx[cur].filter(x => x.id !== id); else (S.hide[cur] = S.hide[cur] || []).push(id); if (S.hist[cur]) snap(cur); }); };
$('l-d').onchange = listonchange; $('l-d').onclick = e => { const b = e.target.closest('[data-b]'); if (!b) return listonclick(e); const k = cur+b.dataset.b; if (flip.has(k)) flip.delete(k); else flip.add(k); renderToday(); };
document.querySelectorAll('.unhide').forEach(b => b.onclick = () => { delete S.hide[cur]; save(); renderToday(); });
JF.forEach(k => $(k).oninput = () => { (S.notes[cur] = S.notes[cur] || {})[k] = $(k).value; save(); renderJournal(); });
$('jl').onclick = e => { const b = e.target.closest('[data-j]'); if (b){ cur = b.dataset.j; go('day'); document.querySelector('.jr').open = true; document.querySelector('.jr').scrollIntoView(); } };
$('fill').onclick = () => { const c = S.checks[cur]||{}, old = $('did').value.trim(), add = plan(cur).items.filter(x => c[x.id] && !old.includes(x.x)).map(x => '• '+x.x);
  if (!add.length) return toast(old ? 'كل المهام المنجزة مكتوبة.' : 'ما علّمت على أي مهمة في هذا اليوم.'); change('انضافت مهامك المنجزة',() => (S.notes[cur] = S.notes[cur] || {}).did = [old,...add].filter(Boolean).join('\n')); };

// جلسة التثبيت
const sesDone = (ds,id) => Number(((S.ses[ds]||{})[id]||{}).q) >= PASS;
const STEPS = {u:['حدد هدف: وش بتعرف بعد 45 دقيقة؟','اقرأ فقرة فقرة، وصنّفها تحت','اشرح «الفهم» بصوت عالي كأنك تدرّس أحد','قفّل الكتاب، واكتب «الحفظ» بيدك من ذاكرتك','اسأل نفسك 3 أسئلة، ثم اختبر نفسك مع Claude'],
  v:['اكتب عنوان المقطع','شفه والدفتر في يدك: وقّف كل 10 دقايق واكتب الفايدة بكلامك','قفّل كل شيء، ولخّصه في 5 أسطر من ذاكرتك','اشرحه بصوت عالي كأنك تدرّس أحد','اختبر نفسك مع Claude','اختر شيء واحد تطبقه الليلة']};
let sx = null;
const sd = () => { const d = S.ses[sx.ds] = S.ses[sx.ds] || {}; return d[sx.id] = d[sx.id] || {st:{},par:[],s:'',v:'',q:''}; };
function openSes(id){ if (!S.timer) brk = false; const x = plan(cur).items.find(i => i.id === id); if (!x) return; const o = sesOf(x), d = (S.ses[cur]||{})[id] || {};
  sx = {id,ds:cur,k:o.k,len:o.len,x:x.x,m:x.m,c:x.c}; $('e-h').textContent = x.x; $('e-vl').hidden = o.k !== 'v'; $('e-par').hidden = o.k !== 'u'; $('e-v').value = d.v || (x.id === 'shr' ? x.x.replace('إشراق: ','') : x.own ? x.x.replace(/^إعادة تثبيت: /,'') : ''); $('e-s').value = d.s||''; $('e-q').value = d.q ?? ''; $('e-px').value = '';
  const o1 = cur === today() ? nowTask(plan(cur).items,S.checks[cur]||{},nowMin()) : null, T1 = S.timer && S.timer.k === 'w' && S.timer.x && S.timer.id !== id ? S.timer : null;
  $('e-now').innerHTML = T1 ? `<div class="warn"><b>وقف. المؤقت شغّال على «${esc(T1.x)}».</b><p>كمّلها أول. اللي يبدأ في ثنتين ما يخلص ولا وحدة.</p></div>` : o1 && o1.id !== id ? `<div class="warn"><b>وقف. الحين وقت «${esc(o1.x)}» لين ${fmt(o1.m+durOf(o1))}.</b><p>ليش تدخل مهمة في مهمة؟ أنت قاعد تشتت نفسك. ${sesOf(o1) ? 'ارجع لها، وهذي لها وقتها.' : 'خلصها وعلّم عليها، ثم ارجع هنا.'}</p>${sesOf(o1) ? `<button type="button" data-nw="${esc(o1.id)}">ودّني لها</button>` : ''}</div>` : '';
  drawSes(); renderTimer(); if (!$('ses').open) $('ses').showModal(); $('ses').scrollTop = 0; }
function drawSes(){ const d = (S.ses[sx.ds]||{})[sx.id] || {st:{},par:[]}, q = d.q === '' || d.q === undefined ? null : Number(d.q);
  $('e-st').innerHTML = STEPS[sx.k].map((t,i) => `<label class="stp"><input type="checkbox" data-st="${i}" ${d.st[i] ? 'checked' : ''}>${t}</label>`).join('');
  $('e-pl').innerHTML = ['حفظ','فهم','عبور'].map(k => { const l = d.par.map((p,i) => ({...p,i})).filter(p => p.k === k); return l.length ? `<p class="mute gap">${k} (${l.length})</p>`+l.map(p => `<div class="li"><span>${esc(p.x)}</span><button class="del" type="button" data-pd="${p.i}" aria-label="حذف الفقرة">${X}</button></div>`).join('') : ''; }).join('');
  $('e-r').innerHTML = q === null ? '<p class="mute gap">تحتاج 80 أو أكثر عشان تثبت.</p>' : q >= PASS ? '<p class="res">ثبتت، ما شاء الله.</p><button class="pri" type="button" data-ok>علّمها منجزة</button>' : '<p class="res">ما ثبتت للحين. لا تنتقل للجديد.</p><button class="pri" type="button" data-re>أعدها بكرة</button>'; }
$('e-st').onchange = e => { const i = e.target.dataset.st; if (e.target.checked) sd().st[i] = 1; else delete sd().st[i]; save(); };
[['e-v','v'],['e-s','s'],['e-q','q']].forEach(([i,k]) => $(i).oninput = e => { sd()[k] = k === 'q' && e.target.value !== '' ? Math.max(0,Math.min(100,Number(e.target.value))) : e.target.value; save(); if (k === 'q') drawSes(); });
$('e-par').onclick = e => { const b = e.target.closest('[data-pk]'), r = e.target.closest('[data-pd]'); if (b){ const x = $('e-px').value.trim(); if (!x) return $('e-px').focus(); sd().par.push({x,k:b.dataset.pk}); $('e-px').value = ''; $('e-px').focus(); } else if (r) sd().par.splice(Number(r.dataset.pd),1); else return; save(); drawSes(); };
$('e-go').onclick = () => { if (S.timer){ S.timer = null; brk = false; } else { const k = brk ? 'b' : 'w', len = brk ? S.tb : sx.len; brk = false; S.timer = {k,len,end:Date.now()+len*60000,id:sx.id,x:sx.x}; } save(); renderTimer(); };
$('e-now').onclick = e => { const b = e.target.closest('[data-nw]'); if (b) openSes(b.dataset.nw); };
$('e-cp').onclick = async () => { const d = sd(), b = $('e-cp'), t = claudePrompt(sx.k,sx.k === 'v' ? d.v || sx.x : sx.x,d.s,d.par); try { if (N) N.copy(t); else await navigator.clipboard.writeText(t); b.textContent = 'انتسخ، الصقه في Claude'; } catch(e){ b.textContent = 'ما انتسخ، جرّب مرة ثانية'; } setTimeout(() => b.textContent = 'انسخ الطلب لـ Claude',3000); };
$('e-r').onclick = e => { const nd = addD(sx.ds,1); if (e.target.closest('[data-ok]')){ $('ses').close(); const c = S.checks[sx.ds] = S.checks[sx.ds] || {}; c[sx.id] = 1; snap(sx.ds); save(); renderToday(); toast('انحسبت لك. الله يثبّتك.'); }
  else if (e.target.closest('[data-re]')){ $('ses').close(); const x = 'إعادة تثبيت: '+(sd().v || sx.x).replace(/^إعادة تثبيت: /,''); if ((S.extra[nd]||[]).some(i => i.x === x)) return toast('الإعادة موجودة في بكرة.'); change('انضافت الإعادة لبكرة',() => (S.extra[nd] = S.extra[nd] || []).push({id:uid('x'),x,t:pad(Math.floor(sx.m/60)%24)+':'+pad(sx.m%60),n:'ثبّتها قبل أي شيء جديد',c:sx.c,sk:sx.k})); } };
$('e-x').onclick = () => $('ses').close(); $('ses').onclose = () => renderToday();

// ===== مسار إشراق
let wkSel = 0;
const dm = d => { try { return new Intl.DateTimeFormat('ar',{day:'numeric',month:'short',numberingSystem:'latn'}).format(dparse(d)); } catch(e){ return d.slice(5); } };
function dawn(pct){ // الشمس تطلع مع كل درس
  const y = 128-pct*.92, rays = Array.from({length:9},(_,i) => { const a = Math.PI*(i+.5)/9; return `<path d="M${180+38*Math.cos(a)} ${y-38*Math.sin(a)}L${180+(50+pct*.14)*Math.cos(a)} ${y-(50+pct*.14)*Math.sin(a)}"/>`; }).join('');
  return `<svg viewBox="0 0 360 150" role="img" aria-label="أنجزت ${pct}% من الفصل"><defs><radialGradient id="dg"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".75"/><stop offset="1" stop-color="#ffb45e" stop-opacity="0"/></radialGradient><clipPath id="dc"><path d="M0 0H360V128H0z"/></clipPath></defs>
    <g clip-path="url(#dc)"><circle cx="180" cy="${y}" r="${88+pct*.5}" fill="url(#dg)"/><g stroke="#ffe3a1" stroke-width="3" stroke-linecap="round" opacity="${.35+pct*.006}">${rays}</g><circle cx="180" cy="${y}" r="28" fill="#ffd98a"/></g>
    <path d="M0 128q45-16 90-5t92 1 88-3 90 6V150H0z" fill="#3a1f33"/><path d="M0 138q60-12 130-3t120-3 110 5V150H0z" fill="#25142a"/></svg>`; }
function renderIsh(){
  const t = today(), r = ishFor(t), dn = ISH_TODO.filter(ishDone).length, pct = Math.round(dn*100/ISH_TODO.length), miss = ISH_TODO.filter(x => x.d < t && !ishDone(x)), fd = diffD(ISH_FINAL,t);
  $('dawn').innerHTML = dawn(pct)+`<div class="dtx"><b>${pct}%</b><span>${dn} من ${ISH_TODO.length} يوم</span></div>`;
  const can = r && r.k !== 'off', it = can && plan(t).items.find(x => x.id === 'shr');
  $('ishT').innerHTML = !r ? `<h2>${t < ISH_START ? 'الفصل ما بدأ' : 'خلص الفصل الثاني، ما شاء الله'}</h2>` : `<p class="mute">الأسبوع ${WN[r.w-1]}، اليوم ${r.n}${r.m !== '—' ? '. المحور: '+esc(r.m) : ''}</p><h2 class="big">${esc(r.c)}</h2>${ishAmt(r) ? `<p class="amt">${esc(ishAmt(r))}</p>` : ''}`+
    (can ? `<div class="row gap">${it && r.k === 'study' ? '<button class="pri" type="button" data-is>ابدأ الجلسة</button>' : ''}<label class="sw"><input type="checkbox" data-id="${t}" ${ishDone(r) ? 'checked' : ''}>خلصته</label></div>${it ? `<p class="mute gap">وقته في جدولك ${fmt(it.m)}.</p>` : ''}` : '')+
    (miss.length ? `<div class="miss"><b>${miss.length} ${miss.length > 10 || miss.length < 3 ? 'يوم' : 'أيام'} قبل اليوم بدون علامة</b><p>أقدمها: ${esc(ishText(miss[0]))}. كمّلها يوم الاستدراك، مو كلها مرة وحدة.</p><button type="button" data-all>خلصتها كلها من قبل</button></div>` : '');
  const sel = wkSel || (r ? r.w : t < ISH_START ? 1 : 14);
  $('wks').innerHTML = WN.map((n,i) => { const l = ISH_TODO.filter(x => x.w === i+1), d = l.filter(ishDone).length, p = l.length ? d*100/l.length : 0; return `<button type="button" data-w="${i+1}" class="${i+1 === sel ? 'on' : ''}${r && r.w === i+1 ? ' cur' : ''}" style="--p:${p}%" aria-label="الأسبوع ${n}، ${d} من ${l.length}" aria-pressed="${i+1 === sel}"><span>${i+1}</span></button>`; }).join('');
  $('wkb').innerHTML = `<h3>الأسبوع ${WN[sel-1]}</h3>`+ISH.filter(x => x.w === sel).map(x => `<label class="ir k-${x.k}${x.d === t ? ' now' : ''}${ishDone(x) ? ' done' : ''}">${x.k === 'off' || x.k === 'rest' ? '<i></i>' : `<input type="checkbox" data-id="${x.d}" ${ishDone(x) ? 'checked' : ''}>`}<span class="dt">${DAYS[dparse(x.d).getDay()]}<small>${dm(x.d)}</small></span><span><b>${esc(x.c)}</b>${ishAmt(x) ? `<small>${esc(ishAmt(x))}</small>` : ''}</span></label>`+(S.ishx[x.d]||[]).map(e => `<div class="ir"><i></i><span class="dt"></span><span class="between"><b>${esc(e.x)}</b><button class="del" type="button" data-ix="${esc(x.d)}|${esc(e.id)}" aria-label="حذف">${X}</button></span></div>`).join('')).join('');
  $('mz').value = S.mz; const base = MZD[S.mz].l.length, nx = TAH.findIndex(x => x.d >= t && !ishDone(x));
  $('mzl').innerHTML = lessons().map((x,i) => `<li class="${TAH[i] && ishDone(TAH[i]) ? 'ok' : ''}"><span>${esc(x)}${i === nx ? ` <em>${TAH[i].d === t ? 'اليوم' : dm(TAH[i].d)}</em>` : ''}</span>${i >= base ? `<button class="del" type="button" data-dl="${i-base}" aria-label="حذف الدرس">${X}</button>` : ''}</li>`).join('');
  $('mid').checked = S.mid; $('ishF').textContent = fd > 0 ? `الاختبار النهائي بعد ${fd} يوم: ${dm(ISH_FINAL)} و${dm(addD(ISH_FINAL,1))}.` : fd >= -1 ? 'الاختبار النهائي الحين.' : 'انتهى الاختبار النهائي.';
  if (!$('ixd').value) $('ixd').value = t;
}
const ishSet = (d,on) => { const c = S.checks[d] = S.checks[d] || {}; if (on) c.shr = 1; else delete c.shr; if (S.hist[d] || d === today()) snap(d); };
$('v-ishraq').onchange = e => { const d = e.target.dataset.id; if (d) ishSet(d,e.target.checked); else if (e.target.id === 'mid') S.mid = e.target.checked; else if (e.target.id === 'mz') S.mz = e.target.value; else return; save(); renderIsh(); };
$('v-ishraq').onclick = e => { const g = k => e.target.closest('[data-'+k+']'), w = g('w'), x = g('ix'), l = g('dl');
  if (w){ wkSel = +w.dataset.w; renderIsh(); } else if (g('is')){ cur = today(); openSes('shr'); }
  else if (g('all')) change('ما شاء الله، انحسبت كلها',() => ISH_TODO.forEach(r => { if (r.d < today()) ishSet(r.d,true); }));
  else if (x){ const [d,id] = x.dataset.ix.split('|'); change('انحذفت المهمة',() => S.ishx[d] = S.ishx[d].filter(i => i.id !== id)); }
  else if (l) change('انحذف الدرس',() => S.mzx[S.mz].splice(+l.dataset.dl,1)); };
$('lzf').onsubmit = e => { e.preventDefault(); const x = $('lzx').value.trim(); if (!x) return; change('انضاف الدرس',() => S.mzx[S.mz].push(x)); e.target.reset(); };
$('ixf').onsubmit = e => { e.preventDefault(); const x = $('ixx').value.trim(), d = $('ixd').value; if (!x || !d) return; change('انضافت، وتطلع لك في جدول يومها',() => (S.ishx[d] = S.ishx[d] || []).push({id:uid('y'),x})); $('ixx').value = ''; };

// ===== أسلحتي
let tl = null, ot = 'cure';
const SH = 'M50 4 92 18v36c0 30-18 48-42 58C26 102 8 84 8 54V18z';
function renderSoul(){
  const t = today(), c = S.tk[t]||{}, n = TK.filter((_,i) => c[i]).length, h = 108*n/TK.length;
  $('shd').innerHTML = `<svg viewBox="0 0 100 116" role="img" aria-label="${n} من ${TK.length}"><defs><clipPath id="sc"><path d="${SH}"/></clipPath></defs><path d="${SH}" class="s0"/><g clip-path="url(#sc)"><rect x="0" y="4" width="100" height="108" class="s1" style="transform:translateY(${108-h}px)"/></g><path d="${SH}" class="s2"/><text x="50" y="66" text-anchor="middle">${n}/${TK.length}</text></svg>`;
  $('wk7').innerHTML = Array.from({length:7},(_,i) => addD(t,i-6)).map(d => { const k = TK.filter((_,i) => (S.tk[d]||{})[i]).length; return `<span title="${k} من ${TK.length}"><i style="height:${k*100/TK.length}%"></i><small>${+d.slice(8)}</small></span>`; }).join('');
  $('arm').innerHTML = TOOLS.map((o,i) => `<button type="button" data-tl="${i}" class="${c[o.k] ? 'ok' : ''}"><svg><use href="#i-${o.i}"/></svg><b>${o.t}</b><small>${o.s}</small></button>`).join('')+'<button type="button" data-hl><svg><use href="#i-heart"/></svg><b>الحِلم مع أهلي</b><small>«أضيق بسرعة على اللي أحبهم»</small></button>';
  $('tkl').innerHTML = TK.map((x,i) => `<label class="stp"><input type="checkbox" data-tk="${i}" ${c[i] ? 'checked' : ''}>${x}</label>`).join('');
}
const tkSet = (i,on) => { const c = S.tk[today()] = S.tk[today()] || {}; if (on) c[i] = 1; else delete c[i]; save(); renderSoul(); };
$('tkl').onchange = e => { if (e.target.dataset.tk) tkSet(e.target.dataset.tk,e.target.checked); };
function drawTool(){ const o = tl, li = a => '<ol class="steps">'+a.map(x => `<li><div>${x}</div></li>`).join('')+'</ol>', on = (S.tk[today()]||{})[o.k];
  $('o-t').querySelectorAll('button').forEach(b => { b.classList.toggle('on',b.dataset.o === ot); b.setAttribute('aria-pressed',b.dataset.o === ot); });
  $('o-b').innerHTML = ot === 'cure' ? '<h3>صار الحين؟ سوّ هذي</h3>'+li(o.cure) : ot === 'pre' ? '<h3>عشان ما يصير</h3>'+li(o.pre) : ot === 'why' ? `<p class="why">${o.why}</p>` : `<div class="ev">${o.sn.split(' · ').map(x => `<p>${x}</p>`).join('')}</div>`+(o.sch ? `<h3>من كلام ابن القيم</h3><p>${o.sch}</p>` : '')+(o.ev ? `<h3>من الأبحاث</h3><p class="mute">${o.ev}</p>` : '');
  $('o-k').textContent = on ? 'مطبّقة اليوم، ما شاء الله' : 'طبّقت اليوم: '+TK[o.k]; $('o-k').classList.toggle('pri',!on); }
$('arm').onclick = e => { const b = e.target.closest('[data-tl]'); if (e.target.closest('[data-hl]')) return go('hilm'); if (!b) return; tl = TOOLS[b.dataset.tl]; ot = 'cure'; $('o-h').textContent = tl.t; $('o-s').textContent = tl.s; drawTool(); $('tool').showModal(); $('tool').scrollTop = 0; };
$('o-t').onclick = e => { const b = e.target.closest('[data-o]'); if (b){ ot = b.dataset.o; drawTool(); } }; $('o-x').onclick = () => $('tool').close();
$('o-k').onclick = () => { tkSet(tl.k,!(S.tk[today()]||{})[tl.k]); drawTool(); };

// نافذة المهمة
let ed = null;
$('s-days').innerHTML = DAYS.map((d,i) => `<label><input type="checkbox" value="${i}">${d}</label>`).join('');
// وش يصير لو حطيت المهمة هنا؟
const SAY = {
  clash:w => [`هذا وقت «${esc(w.x.x)}» (${fmt(w.x.m)} إلى ${fmt(w.x.m+durOf(w.x))})`,'ليش تدخل مهمة في مهمة؟ كذا تشتت نفسك، وما تخلص لا هذي ولا هذي.'],
  pray:w => [`يدخل عليك وقت ${esc(w.x.x)} الساعة ${fmt(w.x.m)}`,'الصلاة أول. حط المهمة قبلها أو بعدها.'],
  sleep:() => ['هذا وقت نومك','تسهر الليلة وتخرب فجرك وبكرة كله. ما تستاهل.'],
  load:w => [`يومك صار فيه ${w.h} ساعات جهد`,'أنت تحمّل نفسك فوق طاقتها، و﴿لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا﴾. شيل شيء، أو خلّ هذي ليوم ثاني.'],
  eve:() => ['بكرة عندك اختبار','لا تستنزف طاقتك الليلة في شيء ثاني. كل شيء ينتظر إلا الاختبار.'],
  tight:() => ['مهمتين ثقيلة ورا بعض','خلّ بينهم 15 دقيقة راحة، عقلك يحتاجها.']};
let armed = '';
function cand(){
  if (ed.fix) return null;
  if (!ed.own){ const dm = Math.max(-240,Math.min(240,Math.round(Number($('s-m').value)||0))), old = (S.ov[ed.id]||{}).dm||0; return dm === old || !durOf(ed.it) ? null : {ds:cur,id:ed.id,m:ed.it.m-old+dm,len:durOf(ed.it),w:wtOf(ed.it),c:ed.it.c}; }
  if (!$('s-t').value) return null;
  let ds = cur; if ($('s-r').value === 'week'){ const d = dayBox().filter(b => b.checked).map(b => +b.value); if (!d.length) return null; while (!d.includes(dparse(ds).getDay())) ds = addD(ds,1); }
  return {ds,id:ed.id||'',m:toM($('s-t').value),len:+$('s-l').value,w:+$('s-g').value,c:$('s-k').value};
}
function check(){
  const c = cand(), r = c && clash(c.ds,plan(c.ds).items.filter(x => !(S.checks[c.ds]||{})[x.id] || PRAY.includes(x.id)),c,c.ds === today() ? nowMin() : null), bad = !!r && r.w.some(w => w.bad), key = c ? JSON.stringify(c) : '';
  if (armed !== key) armed = '';
  $('s-ok').textContent = bad && armed ? 'متأكد؟ احفظها رغم التنبيه' : 'حفظ';
  $('s-w').innerHTML = !c ? '' : `<p class="mute">تحتاج منك ${c.len} دقيقة، وجهدها ${['','خفيف','متوسط','عالي'][c.w]}. تخلص ${fmt(r.end%1440)}.</p>`+
    r.w.map(w => { const [h,b] = SAY[w.k](w); return `<div class="warn${w.bad ? '' : ' soft'}"><b>${h}</b><p>${b}</p></div>`; }).join('')+
    (bad ? `<div class="row">${r.slot !== null && ed.own ? `<button type="button" data-sl="${r.slot}">انقلها إلى ${fmt(r.slot)}، فاضي</button>` : ''}${!ed.id && ed.own && $('s-r').value === 'once' ? '<button type="button" data-tm>خلها اليوم اللي بعده</button>' : ''}</div>` : '');
  return {bad,key};
}
$('s-w').onclick = e => { const s = e.target.closest('[data-sl]'); if (s) $('s-t').value = pad(Math.floor(s.dataset.sl/60))+':'+pad(s.dataset.sl%60); else if (e.target.closest('[data-tm]')){ cur = addD(cur,1); renderToday(); $('sh').textContent = 'مهمة جديدة: '+DAYS[dparse(cur).getDay()]; dayBox().forEach(b => b.checked = +b.value === dparse(cur).getDay()); } else return; check(); };
$('sf').addEventListener('input',() => { if (ed) check(); }); $('sf').addEventListener('change',() => { if (ed) check(); });
const dayBox = () => [...$('s-days').querySelectorAll('input')];
function openSheet(id, week){
  const it = id && (plan(cur).items.find(x => x.id === id)), r = id && S.rec.find(x => x.id === id), own = !id || r || (it && it.own);
  const src = r || (own && id && (S.extra[cur]||[]).find(x => x.id === id)) || {};
  ed = {id,own,rec:!!r,it}; $('s-e').textContent = ''; $('s-own').hidden = !own; $('s-sys').hidden = own;
  $('sh').textContent = !id ? 'مهمة جديدة' : own ? 'تعديل المهمة' : it.x;
  if (own){ $('s-x').value = src.x||''; $('s-t').value = src.t||''; $('s-n').value = src.n||''; $('s-l').value = src.len||30; if (!$('s-l').value){ $('s-l').add(new Option(src.len+' دقيقة',src.len)); $('s-l').value = src.len; } $('s-g').value = src.w || (id ? wtOf(it||{id,own:2,tag:'',c:src.c}) : 2); $('s-k').value = src.c || (r ? 'u' : id ? 'l' : week ? 'u' : 'l'); $('s-r').value = r || week ? 'week' : 'once'; dayBox().forEach(b => b.checked = r ? r.days.includes(+b.value) : +b.value === dparse(cur).getDay()); $('s-days').hidden = $('s-r').value !== 'week'; }
  else { const fix = it.tag === 'فرض' || it.tag === 'اختبار' || /^(rv|pp)e/.test(it.id); ed.fix = fix; $('s-d').textContent = it.tag === 'فرض' ? 'وقت الصلاة ينضبط من: المزيد ← ضبط أوقات الصلاة.' : fix ? 'مرتبطة بموعد الاختبار — عدّلها من تبويب الاختبارات.' : 'التعديل ينطبق على كل الأيام.'; $('s-m').parentNode.hidden = fix; $('s-m').value = (S.ov[id]||{}).dm||0; $('s-sc').parentNode.hidden = fix; $('s-sc').value = it.c; }
  $('s-del').hidden = !id || ed.fix; $('s-del').textContent = own ? 'حذف' : 'أوقفها نهائياً'; armed = ''; check(); $('sheet').showModal();
}
document.querySelectorAll('.addb').forEach(b => b.onclick = () => openSheet()); $('addr').onclick = () => openSheet(null,true); $('s-c').onclick = () => $('sheet').close(); $('s-r').onchange = () => $('s-days').hidden = $('s-r').value !== 'week';
$('sf').onsubmit = e => { e.preventDefault(); if (ed.fix) return $('sheet').close();
  const bump = () => { const k = check(); if (!k.bad || armed) return false; armed = k.key; check(); $('s-w').scrollIntoView({block:'center'}); return true; };
  if (!ed.own){ if (bump()) return; const dm = Math.max(-240,Math.min(240,Math.round(Number($('s-m').value)||0))); const c = $('s-sc').value, o = {}; if (dm) o.dm = dm; if (c !== catOf({id:ed.it.id,tag:ed.it.tag})) o.c = c; $('sheet').close(); return change('تم الحفظ',() => { if (Object.keys(o).length) S.ov[ed.id] = o; else delete S.ov[ed.id]; }); }
  const x = $('s-x').value.trim(), t = $('s-t').value, n = $('s-n').value.trim(), days = dayBox().filter(b => b.checked).map(b => +b.value), wk = $('s-r').value === 'week';
  if (!x || !t || (wk && !days.length)) return $('s-e').textContent = !x ? 'اكتب المهمة' : !t ? 'حدد الوقت' : 'اختر يوم واحد على الأقل';
  if (bump()) return; const len = +$('s-l').value, w = +$('s-g').value;
  $('sheet').close(); change(ed.id ? 'تم التعديل' : 'انضافت المهمة',() => { const c = $('s-k').value, old = S.rec.find(r => r.id === ed.id), id = ed.id || uid('x');
    S.rec = S.rec.filter(r => r.id !== id); if (S.extra[cur]) S.extra[cur] = S.extra[cur].filter(r => r.id !== id);
    if (wk) S.rec.push({id,x,t,n,c,len,w,days,from:old ? old.from : cur}); else (S.extra[cur] = S.extra[cur] || []).push({id,x,t,n,c,len,w,...(ed.it && ed.it.sk ? {sk:ed.it.sk} : {}),...(ed.it && ed.it.ns ? {ns:1} : {})}); }); };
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
document.body.dataset.t = 'day'; $('h1').textContent = H1.day;
renderAll(); sync();
setInterval(() => { if (S.timer || tab === 'uni' || $('ses').open) renderTimer(); },1000);
setInterval(() => { const t = today(); if (last !== t) return window.appResume(); renderHeader(); if (cur === t) renderToday(); else renderRent(); },30000);
document.addEventListener('visibilitychange',() => { if (document.hidden){ if (syncT) sync(); } else if (!N) window.appResume(); });
$('ios').hidden = !IOS || navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
if (!N && 'serviceWorker' in navigator && location.protocol.startsWith('http')){ const had = !!navigator.serviceWorker.controller; let once = false; navigator.serviceWorker.addEventListener('controllerchange',() => { if (had && !once && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){ once = true; location.reload(); } }); navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r => {
    const check = () => r.update().catch(() => {}); document.addEventListener('visibilitychange',() => { if (!document.hidden) check(); });
    $('upb').onclick = async () => { $('upv').textContent = 'أبحث عن تحديث…'; try { await r.update(); const w = r.installing || r.waiting; if (!w){ $('upv').textContent = 'عندك آخر نسخة.'; return; } w.addEventListener('statechange',() => { if (w.state === 'activated' && !once){ once = true; location.reload(); } if (w.state === 'redundant') $('upv').textContent = 'ما اكتمل التحديث. جرّب مرة ثانية.'; }); } catch(e){ $('upv').textContent = 'ما قدرت أتصل. تأكد من الإنترنت.'; } }; }).catch(() => {});
  caches.keys().then(k => { const v = k.filter(x => x.startsWith('talab-ilm-')).pop(); $('upv').textContent = 'يتحدث لحاله لما تفتحه والإنترنت شغّال. بياناتك ما تنمسح.'+(v ? ' رقم النسخة: '+v.slice(10,16) : ''); }).catch(() => {}); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); }
}
