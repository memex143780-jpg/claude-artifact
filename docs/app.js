{
const N = window.Native || null, $ = id => document.getElementById(id), KEY = 'jadwal-talab-v1';
const IOS = !N && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = p => p+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);
const X = '<svg><use href="#i-x"/></svg>';
const QUOTES = [['أحب الأعمال إلى الله أدومها وإن قلّ','متفق عليه'],['احرص على ما ينفعك، واستعن بالله ولا تعجز','رواه مسلم'],['الاستمرارية أهم من المثالية',''],['حتى لو خرجت بفائدة واحدة، فقد ربحت شيئاً',''],['لو أن الناس كلما استصعبوا شيئًا تركوه، لَما قام للناس دنيا ولا دين','عمر بن عبد العزيز'],['إذا جاء إبليس فقال: كم تدعو ولا ترى إجابة؟ فقل: أنا أتعبد بالدعاء','ابن الجوزي']];
let cur = today(), last = cur, qi = Math.floor(Math.random()*QUOTES.length), tab = "today", syncT = 0, undoS = null;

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
function renderToday(){
  const ds = cur, d = dparse(ds), P = plan(ds), ch = S.checks[ds] || {}, isT = ds === today(), tt = times(ds), nk = isT ? nextPrayer().k : -1;
  $('dname').textContent = DAYS[d.getDay()]+(isT ? ' (اليوم)' : '');
  $('dsub').textContent = [greg(d),hijri(ds),P.ph.label+(P.ex ? ' · وضع الاختبارات' : '')].filter(Boolean).join(' · ');
  const done = P.items.filter(x => ch[x.id]).length, pct = P.items.length ? Math.round(done*100/P.items.length) : 0;
  $('pbar').style.width = pct+'%'; $('ptxt').textContent = `${pct}% منجز · ${done} من ${P.items.length}`;
  $('gotoday').hidden = isT;
  $('pt').innerHTML = tt.t.map((m,i) => `<div class="${i === nk ? 'nx' : ''}">${i === 2 && d.getDay() === 5 ? 'الجمعة' : PN[i]}<b>${fmt(m).slice(0,-2)}</b></div>`).join('');
  $('ptnote').textContent = tt.exact ? 'من جدول الأوقات الأصلي حقك.' : 'محسوبة فلكياً لنفس منطقتك — ممكن تفرق دقيقة أو دقيقتين. تقدر تضبطها من «المزيد».';
  const past = isT ? P.items.filter(x => x.m <= nowMin()) : [], nowId = past.length ? past[past.length-1].id : null;
  $('hd').checked = S.hd;
  $('list').innerHTML = P.items.filter(x => !(S.hd && ch[x.id])).map(x => `<div class="it${ch[x.id] ? ' done' : ''}${x.id === nowId ? ' now' : ''}"><input type="checkbox" data-c="${esc(x.id)}" ${ch[x.id] ? 'checked' : ''} aria-label="تم: ${esc(x.x)}"><div class="t">${fmt(x.m)}</div>
    <button class="b" type="button" data-e="${esc(x.id)}"><span class="x">${esc(x.x)}</span>${x.tag ? `<span class="tag">${esc(x.tag)}</span>` : ''}${x.n ? `<small>${esc(x.n)}</small>` : ''}</button>
    <button class="del" data-h="${esc(x.id)}" type="button" aria-label="إخفاء لهذا اليوم">${X}</button></div>`).join('') || '<p class="mute">ما شاء الله، خلصت كل مهام اليوم.</p>';
  $('unhide').hidden = !P.hidden;
  const up = upcoming(today()), nx = up[0], dd = nx && nx.d ? diffD(nx.d,today()) : null;
  $('focus').innerHTML = '<h2>وش المهم الحين؟</h2>'+(nx ? `<p>أقرب اختبار: <b>${esc(short(course(nx.c).name))}</b> (${esc(nx.ty)}) — <span class="cdn">${left(dd)}${nx.t && dd !== null ? ' الساعة '+fmt(toM(nx.t)) : ''}</span></p><p class="mute">الاختبارات الباقية: ${up.length}. ركّز على الأقرب، والباقي له وقته.</p>` : '<p>ما فيه اختبارات باقية. ركّز على الحفظ وتحضير الربيع.</p>');
  const nt = S.notes[ds] || {}; for (const k of ['ok','no']) if (document.activeElement !== $(k)) $(k).value = nt[k] || '';
  $('askn').hidden = !N || N.notifGranted();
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
  $('hab').innerHTML = [['fj','الفجر'],['zr','الظهر / الجمعة'],['as','العصر'],['mg','المغرب'],['is','العشاء'],['w0','ورد الفجر'],['hf','الحفظ'],['ish','الإشراق'],['wt','الوتر']].map(([id,n]) => { const c = ds.filter(x => (S.checks[x]||{})[id]).length; return hr(n,c*100/14,c+'/14'); }).join('');
}
function renderTimer(){
  const T = S.timer, now = Date.now(); if (document.activeElement !== $('tw')) $('tw').value = S.tw; if (document.activeElement !== $('tb')) $('tb').value = S.tb;
  if (T && T.end <= now){ if (T.k === 'w'){ const d = dstr(new Date(T.end)); S.foc[d] = (S.foc[d]||0)+T.len; toast('خلصت الجلسة. ابدأ راحتك.'); } S.timer = null; brk = T.k === 'w'; save(); renderStats(); return renderTimer(); }
  const s = T ? Math.ceil((T.end-now)/1000) : (brk ? S.tb : S.tw)*60;
  $('clock').textContent = pad(Math.floor(s/60))+':'+pad(s%60);
  $('tmsg').textContent = T ? (T.k === 'w' ? 'ركّز على شيء واحد، والجوال بعيد' : 'راحة — تحرك واشرب ماء') : brk ? 'وقت الراحة' : 'اكتب هدف الجلسة قبل ما تبدأ';
  $('tgo').hidden = !!T; $('tgo').textContent = brk ? 'ابدأ الراحة' : 'ابدأ الجلسة'; $('tstop').hidden = !T && !brk; $('tstop').textContent = T ? 'إيقاف' : 'تخطّي الراحة';
}
let brk = false;

const IQ = ['مين بيستفيد منه بالضبط؟','هل فيه مثله موجود؟ (علّم لو ما فيه)','يقربني من أهدافي (الدراسة، الحفظ، الحملة)؟'];
function renderMore(){
  $('sp').value = S.sp; $('em').value = S.em; $('hj').value = S.hj; $('th').value = S.th; $('n-p').value = S.nt.p; $('n-t').value = S.nt.t; $('n-e').value = S.nt.e;
  $('ncard').hidden = !N; if (N) $('nst').textContent = N.notifGranted() ? 'التنبيهات شغّالة وتشتغل والتطبيق مقفل.' : 'التنبيهات موقوفة من الجهاز. اضغط «جرّب تنبيه» للسماح.';
  if (!$('adj').contains(document.activeElement)) $('adj').innerHTML = PN.map((n,i) => `<label>${n}<input type="number" min="-60" max="60" data-a="${i}" value="${S.adj[i]}"></label>`).join('');
  $('recs').innerHTML = S.rec.map(r => `<div class="li"><div><b>${esc(r.x)}</b><div class="mute">${r.days.map(d => DAYS[d]).join('، ')} · ${fmt(toM(r.t))}</div></div><button type="button" data-re="${esc(r.id)}">تعديل</button></div>`).join('') || '<p class="mute">أضف محاضراتك مرة وحدة، وتطلع كل أسبوع في يومها.</p>';
  const off = Object.keys(S.ov).filter(k => S.ov[k].off);
  $('offs').innerHTML = off.length ? `<p class="mute gap">مهام أوقفتها نهائياً:</p>`+off.map(k => `<div class="li"><span>${esc(S.ov[k].x||k)}</span><button type="button" data-on="${esc(k)}">رجّعها</button></div>`).join('') : '';
  $('ideas').innerHTML = S.ideas.map((it,i) => { const ok = it.q.every(Boolean); return `<div class="idea"><div class="between"><b>${esc(it.x)}</b><button class="del" data-di="${i}" type="button" aria-label="حذف الفكرة">${X}</button></div>${IQ.map((q,j) => `<label><input type="checkbox" data-iq="${i}-${j}" ${it.q[j] ? 'checked' : ''}>${q}</label>`).join('')}<strong class="${ok ? 'go' : ''}">${ok ? 'عدّت — حطها في الإجازة بوقت محدد' : 'خلّها في الدفتر الحين'}</strong></div>`; }).join('') || '<p class="mute gap">الدفتر فاضي.</p>';
}
function renderAll(){ theme(); renderHeader(); renderToday(); renderCourses(); renderExams(); renderStats(); renderTimer(); renderMore(); calcNeed(); }

// ===== الأحداث
function go(v){ tab = v; document.querySelectorAll('nav button').forEach(x => { x.classList.toggle('on',x.dataset.v === v); x.setAttribute('aria-current',x.dataset.v === v ? 'page' : 'false'); });
  document.querySelectorAll('.view').forEach(x => x.classList.toggle('on',x.id === 'v-'+v)); document.body.classList.toggle('sub',v !== 'today'); if (v === 'stats') renderStats(); scrollTo(0,0); }
$('nav').onclick = e => { const b = e.target.closest('[data-v]'); if (b) go(b.dataset.v); };
window.appBack = () => { if ($('sheet').open){ $('sheet').close(); return true; } if (tab !== 'today'){ go('today'); return true; } if (cur !== today()){ cur = today(); renderToday(); return true; } return false; };
window.appResume = () => { if (purge()) save(); cur = last === today() ? cur : today(); last = today(); renderAll(); sync(); };
window.appImport = txt => { try { const o = normalize(JSON.parse(txt)); change('تم الاستيراد',() => S = o); $('io').value = ''; } catch(e){ toast('النص أو الملف غير صحيح، وبياناتك ما تغيرت.'); } };
window.appMsg = m => toast(m);
$('quote').onclick = () => { qi = (qi+1)%QUOTES.length; renderHeader(); };
$('prev').onclick = () => { cur = addD(cur,-1); renderToday(); }; $('next').onclick = () => { cur = addD(cur,1); renderToday(); }; $('gotoday').onclick = () => { cur = today(); renderToday(); };
$('hd').onchange = e => { S.hd = e.target.checked; save(); renderToday(); };
const snap = ds => { const P = plan(ds), c = S.checks[ds]||{}; S.hist[ds] = {d:P.items.filter(x => c[x.id]).length,n:P.items.length}; };
$('list').onchange = e => { const id = e.target.dataset.c; if (!id) return; const c = S.checks[cur] = S.checks[cur] || {}; if (e.target.checked) c[id] = 1; else delete c[id]; snap(cur); save(); renderToday(); };
$('list').onclick = e => { const h = e.target.closest('[data-h]'), b = e.target.closest('[data-e]'); if (b) return openSheet(b.dataset.e); if (!h) return; const id = h.dataset.h;
  change('انحذفت من هذا اليوم',() => { const ex = S.extra[cur]; if (ex && ex.some(x => x.id === id)) S.extra[cur] = ex.filter(x => x.id !== id); else (S.hide[cur] = S.hide[cur] || []).push(id); if (S.hist[cur]) snap(cur); }); };
$('unhide').onclick = () => { delete S.hide[cur]; save(); renderToday(); };
['ok','no'].forEach(k => $(k).oninput = () => { (S.notes[cur] = S.notes[cur] || {})[k] = $(k).value; save(); });

// نافذة المهمة
let ed = null;
$('s-days').innerHTML = DAYS.map((d,i) => `<label><input type="checkbox" value="${i}">${d}</label>`).join('');
const dayBox = () => [...$('s-days').querySelectorAll('input')];
function openSheet(id, week){
  const it = id && (plan(cur).items.find(x => x.id === id)), r = id && S.rec.find(x => x.id === id), own = !id || r || (it && it.own);
  const src = r || (own && id && (S.extra[cur]||[]).find(x => x.id === id)) || {};
  ed = {id,own,rec:!!r,it}; $('s-e').textContent = ''; $('s-own').hidden = !own; $('s-sys').hidden = own;
  $('sh').textContent = !id ? 'مهمة جديدة' : own ? 'تعديل المهمة' : it.x;
  if (own){ $('s-x').value = src.x||''; $('s-t').value = src.t||''; $('s-n').value = src.n||''; $('s-r').value = r || week ? 'week' : 'once'; dayBox().forEach(b => b.checked = r ? r.days.includes(+b.value) : +b.value === dparse(cur).getDay()); $('s-days').hidden = $('s-r').value !== 'week'; }
  else { const fix = it.tag === 'فرض' || it.tag === 'اختبار' || /^(rv|pp)e/.test(it.id); ed.fix = fix; $('s-d').textContent = it.tag === 'فرض' ? 'وقت الصلاة ينضبط من: المزيد ← ضبط أوقات الصلاة.' : fix ? 'مرتبطة بموعد الاختبار — عدّلها من تبويب الاختبارات.' : 'التعديل ينطبق على كل الأيام.'; $('s-m').parentNode.hidden = fix; $('s-m').value = (S.ov[id]||{}).dm||0; }
  $('s-del').hidden = !id || ed.fix; $('s-del').textContent = own ? 'حذف' : 'أوقفها نهائياً'; $('sheet').showModal();
}
$('addb').onclick = () => openSheet(); $('addr').onclick = () => openSheet(null,true); $('s-c').onclick = () => $('sheet').close(); $('s-r').onchange = () => $('s-days').hidden = $('s-r').value !== 'week';
$('sf').onsubmit = e => { e.preventDefault(); if (ed.fix) return $('sheet').close();
  if (!ed.own){ const dm = Math.max(-240,Math.min(240,Math.round(Number($('s-m').value)||0))); $('sheet').close(); return change('تم الحفظ',() => { if (dm) S.ov[ed.id] = {dm}; else delete S.ov[ed.id]; }); }
  const x = $('s-x').value.trim(), t = $('s-t').value, n = $('s-n').value.trim(), days = dayBox().filter(b => b.checked).map(b => +b.value), wk = $('s-r').value === 'week';
  if (!x || !t || (wk && !days.length)) return $('s-e').textContent = !x ? 'اكتب المهمة' : !t ? 'حدد الوقت' : 'اختر يوم واحد على الأقل';
  $('sheet').close(); change(ed.id ? 'تم التعديل' : 'انضافت المهمة',() => { const old = S.rec.find(r => r.id === ed.id), id = ed.id || uid('x');
    S.rec = S.rec.filter(r => r.id !== id); if (S.extra[cur]) S.extra[cur] = S.extra[cur].filter(r => r.id !== id);
    if (wk) S.rec.push({id,x,t,n,days,from:old ? old.from : cur}); else (S.extra[cur] = S.extra[cur] || []).push({id,x,t,n}); }); };
$('s-del').onclick = () => { $('sheet').close(); change(ed.own ? 'انحذفت المهمة' : 'توقفت المهمة',() => { if (!ed.own) S.ov[ed.id] = {off:1,x:ed.it.x}; else { S.rec = S.rec.filter(r => r.id !== ed.id); if (S.extra[cur]) S.extra[cur] = S.extra[cur].filter(r => r.id !== ed.id); } }); };
$('recs').onclick = e => { const b = e.target.closest('[data-re]'); if (b) openSheet(b.dataset.re); };
$('offs').onclick = e => { const b = e.target.closest('[data-on]'); if (b) change('رجعت المهمة',() => delete S.ov[b.dataset.on]); };

$('v-courses').addEventListener('change',e => { const id = e.target.dataset.g; if (id){ course(id).g = e.target.value; save(); renderCourses(); } });
$('v-courses').addEventListener('click',e => { const b = e.target.closest('[data-dc]'); if (b) change('انحذفت المادة واختباراتها',() => { const id = b.dataset.dc; S.courses = S.courses.filter(c => c.id !== id); S.exams = S.exams.filter(x => x.c !== id); }); });
['qv','qw','qt'].forEach(i => $(i).oninput = calcNeed);
$('cf').onsubmit = e => { e.preventDefault(); const name = $('cn').value.trim(), ak = Number($('ca').value), term = $('cterm').value; if (!name) return; change('انضافت المادة',() => S.courses.push({id:uid('c'),term,name,ak,g:''})); e.target.reset(); };
$('v-exams').addEventListener('change',e => { const a = e.target.dataset.ed, b = e.target.dataset.et; if (!a && !b) return; const v = e.target.value; change(a && v && v < today() ? 'التاريخ فات، فانحذف الاختبار' : 'تحدّث الموعد',() => S.exams.find(x => x.id === (a||b))[a ? 'd' : 't'] = v); });
$('v-exams').addEventListener('click',e => { const b = e.target.closest('[data-dn]'); if (b) change('انحذف الاختبار',() => S.exams = S.exams.filter(x => x.id !== b.dataset.dn)); });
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
$('imp').onclick = () => window.appImport($('io').value);
$('rst').onclick = () => change('رجع الافتراضي',() => S = DEF());

if (purge()) save();
renderAll(); sync();
setInterval(() => { if (S.timer || tab === 'stats') renderTimer(); },1000);
setInterval(() => { const t = today(); if (last !== t) return window.appResume(); renderHeader(); if (cur === t) renderToday(); },30000);
document.addEventListener('visibilitychange',() => { if (document.hidden){ if (syncT) sync(); } else if (!N) window.appResume(); });
$('ios').hidden = !IOS || navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
if (!N && 'serviceWorker' in navigator && location.protocol.startsWith('http')){ navigator.serviceWorker.register('sw.js').catch(() => {}); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); }
}
