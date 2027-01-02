// المنطق: الأوقات، خطة اليوم، التنبيهات. بدون أي تعامل مع الواجهة.
const pad = n => String(n).padStart(2,'0');
const dstr = d => d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const dparse = s => { const [y,m,d] = s.split('-').map(Number); return new Date(y,m-1,d); };
const addD = (s,n) => { const d = dparse(s); d.setDate(d.getDate()+n); return dstr(d); };
const dayNo = s => { const [y,m,d] = s.split('-').map(Number); return Date.UTC(y,m-1,d)/864e5; };
const diffD = (a,b) => dayNo(a)-dayNo(b);
const today = () => dstr(new Date());
const toM = s => { const [h,m] = s.split(':').map(Number); return h*60+m; };
const mod = (a,n) => ((a%n)+n)%n;
const fmt = m => { m = mod(m,1440); const h = Math.floor(m/60); return ((h%12)||12)+':'+pad(m%60)+(h<12?' ص':' م'); };
const DAYS = ['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
const PN = ['الفجر','الشروق','الظهر','العصر','المغرب','العشاء'];

// جدول المستخدم الأصلي (دقيق) من 2026-12-25 يوماً بيوم
const RAW = `0649 0823 1311 1529 1751 1915|0650 0823 1311 1530 1751 1916|0650 0823 1312 1530 1752 1917|0650 0823 1312 1531 1753 1917|0651 0823 1312 1532 1753 1918|0651 0823 1313 1532 1754 1919|0651 0823 1313 1533 1755 1919|0651 0823 1313 1533 1755 1919|0651 0823 1314 1534 1756 1920|0651 0823 1314 1535 1757 1921|0651 0823 1315 1536 1758 1922|0652 0823 1315 1536 1759 1923|0652 0823 1316 1537 1800 1924|0652 0823 1316 1538 1801 1924|0652 0823 1317 1539 1802 1925|0652 0823 1317 1540 1803 1926|0652 0822 1317 1541 1804 1927|0651 0822 1318 1542 1805 1928|0651 0822 1318 1543 1806 1929|0651 0822 1319 1544 1807 1930|0651 0821 1319 1545 1808 1931|0651 0821 1319 1546 1809 1932|0650 0820 1320 1547 1810 1933|0650 0820 1320 1548 1811 1934|0650 0820 1320 1549 1813 1935|0649 0819 1321 1550 1814 1936|0649 0818 1321 1551 1815 1937|0649 0818 1321 1552 1816 1938|0648 0817 1321 1553 1817 1939|0648 0816 1322 1554 1818 1940|0647 0816 1322 1555 1820 1941|0646 0815 1322 1556 1821 1942|0646 0814 1322 1557 1822 1943|0645 0813 1323 1558 1823 1944|0645 0813 1323 1559 1825 1945|0644 0812 1323 1600 1826 1946|0643 0811 1323 1601 1827 1947|0642 0810 1323 1602 1828 1948|0642 0809 1323 1603 1830 1950|0641 0808 1324 1604 1831 1951|0640 0807 1324 1605 1832 1952|0639 0806 1324 1606 1833 1953|0638 0805 1324 1607 1835 1954|0637 0804 1324 1608 1836 1955|0636 0803 1324 1609 1837 1956`;
const PT = {}; RAW.split('|').forEach((l,i) => PT[addD('2026-12-25',i)] = l.split(' ').map(x => +x.slice(0,2)*60 + +x.slice(2)));

// حساب فلكي: الفجر 18°، العشاء 17°، العصر مثل الظل. الموقع والفروق مضبوطة على الجدول الأصلي.
const LAT = 40.95, LON = 28.75, TZ = 3, FIX = [0,-7,5,4,8,-1];
function calcTimes(ds){
  const r = Math.PI/180;
  const sun = h => { const D = dayNo(ds)+2440587.5+(h-TZ)/24-2451545, g = (357.529+.98560028*D)*r, q = 280.459+.98564736*D,
    L = (q+1.915*Math.sin(g)+.02*Math.sin(2*g))*r, e = (23.439-36e-8*D)*r;
    return [Math.asin(Math.sin(e)*Math.sin(L)), (mod(q/15-Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L))/r/15+12,24)-12)*60]; };
  const at = (alt,s,h) => { const [d,E] = sun(h), noon = 720+TZ*60-LON*4-E; if (alt === null) return noon;
    const al = alt === 'asr' ? Math.atan(1/(1+Math.tan(Math.abs(LAT*r-d)))) : alt*r;
    const c = (Math.sin(al)-Math.sin(LAT*r)*Math.sin(d))/(Math.cos(LAT*r)*Math.cos(d));
    return noon+s*Math.acos(Math.max(-1,Math.min(1,c)))/r*4; };
  return [at(-18,-1,5),at(-.833,-1,7),at(null,0,13),at('asr',1,16),at(-.833,1,19),at(-17,1,21)].map((v,i) => Math.round(v+FIX[i]));
}
function times(ds){ const t = PT[ds] || calcTimes(ds); return {t:t.map((m,i) => m+(S.adj[i]||0)), exact:!!PT[ds]}; }

// التاريخ
const F = (loc,o) => { try { const f = new Intl.DateTimeFormat(loc,o); return d => f.format(d); } catch(e){ return () => ''; } };
const greg = F('ar-u-nu-latn-ca-gregory',{day:'numeric',month:'long',year:'numeric'});
const hijF = F('ar-SA-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'long',year:'numeric'});
const hijN = F('en-u-ca-islamic-umalqura-nu-latn',{day:'numeric',month:'numeric'});
const hijri = ds => hijF(dparse(addD(ds,S.hj)));
const hijMD = ds => { const p = hijN(dparse(addD(ds,S.hj))).match(/\d+/g) || [0,0]; return {m:+p[0], d:+p[1]}; };

// مواعيد البوتنلمه المعلنة (يناير 2027): المادة، التاريخ، الوقت
const BUT = [['c3','2027-01-04','17:00'],['c4','2027-01-06','14:00']];
// خطة المذاكرة يوم بيوم: الجلسة، المادة، الموضوع. جلسة المادة تختفي إذا انحذف اختبارها
const STUDY = {
  '2026-12-27':[['s5','c3','اجمع الملازم والأسئلة القديمة'],['s6','c3','اكتب قائمة المواضيع واقرأ أول موضوع']],
  '2026-12-28':[['s1','c3','الشخصية والإدراك (kişilik, algı)'],['s2','c3','ملخص صفحة + 10 أسئلة'],['s4','c4','المقدمة والتراخيص (SHY-22)'],['s6','c3','بطاقات المصطلحات']],
  '2026-12-29':[['s1','c3','التعلم والاتجاهات (öğrenme, tutum)'],['s2','c3','ملخص صفحة + 10 أسئلة'],['s4','c4','خدمات الركاب: check-in, boarding'],['s6','c4','بطاقات المصطلحات']],
  '2026-12-30':[['s1','c3','الدافعية (motivasyon)'],['s2','c3','ملخص صفحة + 10 أسئلة'],['s4','c4','الأمتعة والشحن: bagaj, kargo'],['s6','c3','بطاقات المصطلحات']],
  '2026-12-31':[['s1','c3','الجماعات والقيادة (grup, liderlik)'],['s2','c3','ملخص صفحة + 10 أسئلة'],['s4','c4','الساحة: ramp, apron, GSE, FOD'],['s6','c4','بطاقات المصطلحات']],
  '2027-01-01':[['s1','c3','الاتصال والثقافة (iletişim, kültür)'],['s2','c3','20 سؤال على كل اللي فات'],['s4','c4','توازن الحمولة: yük kontrolü, loadsheet']],
  '2027-01-02':[['s1','c3','الأسبوع 5: التعلم (Öğrenme) لين 5.4 فقط — فهم'],['s2','c3','الأسبوع 5: دفتر + 10 أسئلة'],['s3','c3','الأسبوع 6: الدافعية والعواطف والاتجاهات — فهم'],['s4','c3','الأسبوع 6: دفتر + أسئلة Uygulama آخر السلايدات'],['s6','c3','بطاقات: أسماء الانحيازات + الحواس']],
  '2027-01-03':[['s1','c3','اختبار تجريبي كامل بأسلوب الدكتور (تعريفات قصيرة)'],['s2','c3','راجع أغلاطك + الانحيازات'],['s3','c3','مراجعة سريعة للأسابيع 1–3'],['s4','c4','الموضوع 1: مهن الخدمات الأرضية (Meslek Grupları) — 40 سلايد'],['s5','c4','الموضوع 1: دفتر + 10 أسئلة'],['s6','c3','بطاقات خفيفة ثم نوم بدري']],
  '2027-01-04':[['s1','c3','نقاط الضعف: الانحيازات، التكيّف الحسي، Hedef و Bağlam'],['s2','c3','20 سؤال خفيفة، وبعدها ارتح'],['s6','c4','الموضوع 2: المؤسسات والأنظمة (Kuruluşlar ve Mevzuat) — قراءة أولى، وبعدها نوم']],
  '2027-01-05':[['s1','c4','الموضوع 2: كمّل المؤسسات والأنظمة + دفتر'],['s2','c4','الموضوع 3: الساحة (Ramp Hizmetleri) — 17 صفحة'],['s3','c4','الموضوع 4: خدمات الركاب والرقمنة (Dijitalleşme)'],['s4','c4','الموضوع 5: التحكم بالحمولة (Yük Kontrolü) — النص الأول'],['s5','c4','الموضوع 5: النص الثاني + دفتر'],['s6','c4','بطاقات خفيفة ثم نوم بدري']],
  '2027-01-06':[['s1','c4','الموضوع 6: الاتصالات وأبجدية الطيران (Haberleşme)'],['s2','c4','مراجعة سريعة للموضوع 5 + 20 سؤال']]
};
// ===== مسار إشراق: خطة الفصل الثاني يوم بيوم. الإنجاز محفوظ في checks[اليوم].shr
const ISH_START = '2026-10-31';
const RR = '—|استدراك وراحة|', TT = 'شرعي|التأهيل الفقهي|حسب المذهب المختار';
const rep = (s,n) => Array(n).fill(s);
const TD = 'تزكوي|تهذيب الداء والدواء|', MQ = 'تزكوي|سلسلة مراقي العبودية|بث مباشر', KS = 'فكري|كامل الصورة|', DQ = 'شرعي|الدليل إلى القرآن|', AN = 'المنهج الإصلاحي|أنوار الأنبياء|', MF = 'شرعي|مدخل إلى علم الفقه|';
const ISH_RAW = [
  // الأسبوع الأول
  TD+'من ص 1 حتى ص 25', TD+'من ص 26 حتى ص 47', MQ, TD+'من ص 48 حتى ص 78', TD+'من ص 79 حتى ص 101', TD+'من ص 102 حتى ص 124', RR,
  // الثاني
  TD+'من ص 125 حتى ص 149', TD+'من ص 150 حتى نهاية الكتاب', MQ, KS+'من ص 1 حتى ص 26', KS+'من ص 1 حتى ص 48', KS+'من ص 49 حتى ص 71', RR,
  // الثالث
  KS+'من ص 72 حتى ص 93', KS+'من ص 94 حتى ص 116', MQ, KS+'من ص 117 حتى ص 142', KS+'من ص 143 حتى نهاية الكتاب', 'شرعي|مدخل إلى علوم القرآن|كامل المحاضرة', RR,
  // الرابع
  DQ+'من ص 1 حتى ص 27', DQ+'من ص 28 حتى ص 55', MQ, DQ+'من ص 56 حتى ص 83', DQ+'من ص 84 حتى ص 118', DQ+'من ص 119 حتى ص 144', RR,
  // الخامس
  DQ+'من ص 145 حتى ص 170', MQ, MQ, DQ+'من ص 171 حتى ص 199', DQ+'من ص 200 حتى ص 226', DQ+'من ص 227 حتى نهاية الكتاب', RR,
  // السادس
  ...rep('—|راحة واستدراك|',3), ...rep('—|الاختبار النصفي|',4),
  // السابع
  AN+'27 + 28', AN+'29 + 30', MF+'1 – 6', MF+'7 – 12', MF+'13 – 18', MF+'19 – 24', RR,
  // الثامن
  AN+'31 + 32', AN+'33 + 34', MF+'25 – 29', MF+'30 – 34', MF+'35 – 39', TT, RR,
  // التاسع
  AN+'35 + 36', AN+'37 + 38', TT, TT, TT, TT, RR,
  // العاشر
  AN+'39', AN+'40', TT, TT, TT, TT, RR,
  // الحادي عشر
  AN+'41', TT, TT, TT, TT, TT, RR,
  // الثاني عشر والثالث عشر
  ...rep('—|إجازة الاختبارات الجامعية / المدرسية|',14),
  // الرابع عشر
  ...rep('—|مراجعة واستدراك|',2), ...rep('—|الاختبار النهائي|',2)
];
const kindOf = c => /إجازة/.test(c) ? 'off' : /مراجعة/.test(c) ? 'rev' : /الاختبار/.test(c) ? 'exam' : /استدراك وراحة|راحة واستدراك/.test(c) ? 'rest' : 'study';
const ISH = ISH_RAW.map((s,i) => { const [m,c,a] = s.split('|'); return {id:'i'+i, d:addD(ISH_START,i), w:Math.floor(i/7)+1, n:i%7+1, m, c, a:a||'', k:kindOf(c)}; });
const ISH_FINAL = ISH.find(r => r.k==='exam' && r.w===14).d;
const WN = ['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر','الثالث عشر','الرابع عشر'];
const MZD = {
  shafii:{n:'المذهب الشافعي — د. لبيب نجيب عبدالله', l:['المقدمة والكلام على ربع العبادات','تعريف الصلاة وشروطها','تعريف الطهارة، وكيفيتها، وأنواعها','أقسام المياه']},
  hanbali:{n:'المذهب الحنبلي — عامر بهجت', l:['مقدمة','شروط المصلي','المياه']}
};
const TAH = ISH.filter(r => r.c === 'التأهيل الفقهي');
const ishFor = ds => ISH.find(r => r.d === ds);
const lessons = () => (MZD[S.mz] || MZD.shafii).l.concat((S.mzx||{})[S.mz] || []);
const ishAmt = r => { if (r.a !== 'حسب المذهب المختار') return r.a; const k = TAH.findIndex(x => x.id === r.id), L = lessons(); return L[k] ? L[k] : 'الدرس '+(k+1)+' من القناة'; };
const ishText = r => r.c+(ishAmt(r) ? '، '+ishAmt(r) : '');
const ishDone = r => !!(S.checks[r.d]||{}).shr;
const ISH_TODO = ISH.filter(r => r.k === 'study' || r.k === 'rev');

// مهام مؤرخة تنضاف مرة وحدة، وإذا حذفها المستخدم ما ترجع
const SEED = [
  ['sd1','2026-12-28','16:35','جهّز ملازم السلوك وصوّر الفهرس','عشان تتعدل المواضيع على منهجك','u'],
  ['sd2','2027-01-01','18:20','إكمال صحبة القرآن: النص الأول','الشيخ عبد الكريم الحازمي. 28 دقيقة، والدفتر في يدك','f','v',28],
  ['sd3','2027-01-02','18:20','إكمال صحبة القرآن: النص الثاني','28 دقيقة، وبعدها لخّصه كامل في 5 أسطر','f','v',28]];
function seed(extra, had){
  const E = {...extra};
  SEED.forEach(([id,d,t,x,n,c,sk,len]) => { if (had.includes(id)) return;
    if (sk && Object.keys(extra).some(k => (extra[k]||[]).some(e => e && /صحبة القرآن/.test(e.x)))) return;
    E[d] = [...(E[d]||[]),{id,t,x,n,c,...(sk ? {sk,len} : {ns:1})}]; });
  return E;
}
const DEF = () => ({ v:2, mig:1, sdd:SEED.map(x => x[0]),
  courses:[
    {id:'c1',term:'fall',name:'MAT127 Matematik',ak:6,g:''},{id:'c2',term:'fall',name:'HYM101 Sivil Havacılığa Giriş',ak:7,g:''},
    {id:'c3',term:'fall',name:'HYM105 Davranış Bilimlerine Giriş',ak:4,g:''},{id:'c4',term:'fall',name:'HYM103 Yer Hizmetleri',ak:4,g:''},
    {id:'c5',term:'fall',name:'EKF199 Ekonominin Temelleri',ak:4,g:''},{id:'c6',term:'fall',name:'TRD101 Türk Dili I',ak:2,g:''},
    {id:'c7',term:'fall',name:'YDL101 Yabancı Dil I (İng.)',ak:3,g:''},{id:'s1',term:'spring',name:'HYM106 Muhasebenin Temelleri',ak:7,g:''},
    {id:'s2',term:'spring',name:'ISL112 Genel İşletme',ak:6,g:''},{id:'s3',term:'spring',name:'SOS118 Felsefeye Giriş',ak:4,g:''},
    {id:'s4',term:'spring',name:'SOS151 Sosyal Bilimlerde Araştırma Yöntemleri',ak:4,g:''},{id:'s5',term:'spring',name:'HUK102 Hukuka Giriş',ak:4,g:''},
    {id:'s6',term:'spring',name:'YDL102 Yabancı Dil II (İng.)',ak:3,g:''},{id:'s7',term:'spring',name:'TRD102 Türk Dili II',ak:2,g:''}],
  exams:[
    {id:'e1',c:'c7',ty:'Final',d:'2026-12-26',t:'12:00',n:'أونلاين'},
    {id:'e2',c:'c6',ty:'Final',d:'2026-12-26',t:'13:00',n:'أونلاين'},
    ...BUT.map(([c,d,t],i) => ({id:'e'+(i+3),c,ty:'Bütünleme',d,t,n:''}))],
  checks:{}, hide:{}, extra:seed({},[]), notes:{}, ideas:[], sp:'2027-02-15', em:'auto',
  rec:[], ov:{}, hist:{}, foc:{}, adj:[0,0,0,0,0,0], hj:0, th:'auto', hd:false, tw:45, tb:15, timer:null,
  nt:{p:0,t:'key',e:'on'}, hilm:[], fam:{}, ses:{}, tk:{}, ishx:{}, mz:'shafii', mzx:{shafii:[],hanbali:[]}, mid:false
});
// يقبل نسخ الصفحة القديمة (v1) والجديدة، ويرفض الشكل الغلط
function normalize(o){
  const D = DEF(), isO = x => x && typeof x === 'object' && !Array.isArray(x);
  if (!isO(o) || !Array.isArray(o.courses) || !Array.isArray(o.exams)) throw new Error('bad');
  const R = {};
  for (const k in D){ const a = D[k], b = o[k];
    R[k] = b === undefined || b === null ? a : Array.isArray(a) ? (Array.isArray(b) ? b : a) : a !== null && typeof a === 'object' ? (isO(b) ? b : a) : (a === null || typeof a === typeof b) ? b : a; }
  R.mig = 1; // مرة وحدة: مواعيد البوتنلمه للنسخ القديمة، بدون لمس تاريخ كتبه المستخدم
  if (!(o.mig >= 1)){ R.exams = R.exams.slice(); BUT.forEach(([c,d,t]) => { if (!R.courses.some(x => x && x.id === c)) return; const i = R.exams.findIndex(e => e && e.c === c && e.ty === 'Bütünleme');
    if (i < 0) R.exams.push({id:'but-'+c,c,ty:'Bütünleme',d,t,n:''}); else if (!R.exams[i].d) R.exams[i] = {...R.exams[i],d,t}; }); }
  const had = Array.isArray(o.sdd) ? o.sdd : []; R.extra = seed(o.extra && isO(o.extra) ? o.extra : {},had); R.sdd = [...new Set([...had,...D.sdd])];
  if (isO(o.ish)){ R.checks = {...R.checks}; ISH.forEach(r => { if (o.ish[r.id]) R.checks[r.d] = {...R.checks[r.d],shr:1}; }); } // من الصفحة القديمة
  if (!MZD[R.mz]) R.mz = 'shafii'; R.mzx = {shafii:[],hanbali:[],...R.mzx}; for (const k in R.mzx) R.mzx[k] = Array.isArray(R.mzx[k]) ? R.mzx[k].map(String) : [];
  for (const k in R.ishx) if (!Array.isArray(R.ishx[k])) delete R.ishx[k];
  R.v = 2; R.nt = Object.assign(D.nt, R.nt);
  R.courses = R.courses.filter(isO).map(c => ({...c, id:String(c.id), name:String(c.name||''), ak:Number(c.ak)||0, g:c.g||''}));
  R.exams = R.exams.filter(isO).map(e => ({...e, id:String(e.id), d:/^\d{4}-\d\d-\d\d$/.test(e.d)?e.d:'', t:/^\d\d:\d\d/.test(e.t)?e.t.slice(0,5):''}));
  R.hilm = R.hilm.filter(isO).map(h => ({...h, at:Number(h.at)||0, b:Number(h.b)||0, a:Number(h.a)||0, h:Array.isArray(h.h) ? h.h : []}));
  R.ideas = R.ideas.filter(i => isO(i) && Array.isArray(i.q));
  R.adj = D.adj.map((_,i) => Number(R.adj[i])||0);
  if (!/^\d{4}-\d\d-\d\d$/.test(R.sp)) R.sp = D.sp;
  return R;
}
let S = DEF();
const course = id => S.courses.find(c => c.id === id) || {name:'- مادة محذوفة',ak:0};
const short = n => /\s/.test(n.trim()) ? n.trim().replace(/^\S+\s+/,'') : n;

const REV = ['سبأ + فاطر','يس + الصافات','ص + نصف الزمر','باقي الزمر + نصف غافر','باقي غافر + أضعف صفحة'];
const SUR = ['سبأ','فاطر','يس','الصافات','ص','الزمر','غافر'];
const upcoming = ds => S.exams.filter(e => !e.d || e.d >= ds).sort((a,b) => (a.d||'9999').localeCompare(b.d||'9999') || (a.t||'').localeCompare(b.t||''));
function phaseOf(ds){
  const todays = S.exams.filter(e => e.d === ds);
  if (todays.length) return {k:'exam',label:'يوم اختبار',todays};
  if (ds >= S.sp) { const near = upcoming(ds).filter(e => e.d && diffD(e.d,ds) <= 10); return near.length ? {k:'study',label:'أسبوع اختبارات',up:near} : {k:'spring',label:'ترم الربيع'}; }
  const up = upcoming(ds);
  return up.length ? {k:'study',label:'أسبوع اختبارات',up} : {k:'vac',label:'إجازة'};
}
const examMode = ph => S.em === 'on' || (S.em !== 'off' && (ph.k === 'exam' || ph.k === 'study'));

// القسم: f إيمان، u جامعة، l يومي
const FAITH = new Set(['qh','qr','qt','sh','w0','az','fj','rf','mq','hf','eid','dh','kf','zr','du','w1','as','am','w2','if','mg','w3','is','w4','tr','wt','hq','v2','shr']);
const catOf = x => FAITH.has(x.id) ? 'f' : ['مذاكرة','دراسة','اختبار'].includes(x.tag) || x.id === 'v1' || x.id === 'es' || x.id.startsWith('pp') ? 'u' : 'l';
// تجميع برنامج الإيمان حول الصلوات
function faithBlocks(ds, items){
  const [F,,D,A,M,I] = times(ds).t, fri = dparse(ds).getDay() === 5;
  const B = [['الفجر',F,-1e9],['الصباح',F+40,F+40],[fri ? 'الجمعة' : 'الظهر',D,D-95],['العصر',A,A],['المغرب',M,M],['العشاء والوتر',I,I]].map(([n,t,from]) => ({n,t,from,items:[]}));
  items.forEach(x => B.filter(b => x.m >= b.from).pop().items.push(x));
  return B.filter(b => b.items.length);
}
// جلسات التثبيت: k نوعها (u مذاكرة، v مقطع مسار إشراق)، وlen مدتها بالدقائق
const sesOf = x => x.ns ? null : x.id === 'shr' || x.sk === 'v' || (x.own === 1 && x.c === 'f') ? {k:'v',len:x.len||60} : x.c === 'u' && x.tag !== 'اختبار' && !x.id.startsWith('pp') && x.id !== 'es' ? {k:'u',len:x.len||45} : null;
const PASS = 80;
function claudePrompt(k, name, sum, par){
  const L = [k === 'v' ? `شفت مقطع شرعي بعنوان: ${name}.` : `أذاكر: ${name}.`];
  if (sum) L.push('ملخصي بكلامي:\n'+sum);
  if (par && par.length) L.push('الفقرات اللي صنفتها:\n'+par.map(p => `- (${p.k}) ${p.x}`).join('\n'));
  L.push('لا تعطيني الفوايد جاهزة، خلني أستخرجها أنا. اسألني 10 أسئلة، سؤال واحد كل مرة، وانتظر جوابي قبل السؤال اللي بعده. ابدأ بالسهل ثم الأصعب.', k === 'v' ? 'إذا كان في ملخصي غلط أو شيء ما تتأكد منه، نبّهني وقل لي أسأل شيخي، ولا تفتي من عندك.' : 'خلّ نصها اختيار من متعدد بالتركي مثل الاختبار، واشرح لي الغلط بالعربي.', 'في الآخر أعطني نسبتي من 100، ووش لازم أعيده.');
  return L.join('\n\n');
}
// ملخص سجل الحِلم
function hilmStats(l, now){
  const wk = 7*864e5, avg = (a,k) => a.length ? Math.round(a.reduce((s,x) => s+x[k],0)*10/a.length)/10 : null, cut = (a,b) => l.filter(x => x.at > now-a && x.at <= now-b);
  const w = cut(wk,0), p = cut(2*wk,wk), c = {}; l.forEach(x => x.h.forEach(h => c[h] = (c[h]||0)+1));
  return {n:w.length, before:avg(w,'b'), after:avg(w,'a'), pn:p.length, pafter:avg(p,'a'), top:Object.keys(c).sort((a,b) => c[b]-c[a]).slice(0,3).map(k => [k,c[k]])};
}

function plan(ds){
  const [F,SR,D,A,M,I] = times(ds).t, ph = phaseOf(ds), ex = examMode(ph), W = ex ? 5 : 10;
  const wd = dparse(ds).getDay(), idx = dayNo(ds)-1, h = hijMD(ds), ram = h.m === 9, eid = (h.m === 10 && h.d === 1) || (h.m === 12 && h.d === 10);
  const L = [], add = (id,m,x,n='',tag='',own=0) => L.push({id,m,x,n,tag,own}), pickR = REV[mod(idx,5)];
  if (ram) add('sh', F-55, 'السحور', 'السحور بركة — وانوِ الصيام','رمضان');
  add('w0', F-35, `ورد التلاوة: ${W} ص من البقرة`, ex ? 'وضع الاختبارات — أدومها وإن قلّ' : '');
  add('az', F, 'أذكار الصباح بين الأذان والإقامة');
  add('fj', F, 'صلاة الفجر', 'ركعتا السنة قبلها + أذكار بعد الصلاة','فرض');
  // أيام الأسبوع: التسجيل والحلقة يطولون، ثم المقرأة، والحفظ قبل الظهر. السبت والأحد بدون مقرأة
  const wkd = wd === 0 || wd === 6;
  add('rf', F+40, wkd ? 'تسجيل رجال الفجر' : 'تسجيل رجال الفجر + الحلقة', wkd ? '' : '45 دقيقة تقريباً، بعد أذكار الصلاة');
  if (!wkd) add('mq', F+85, 'المقرأة', 'بعد ما تخلص التسجيل، وقبل الضحى');
  add('hf', wkd ? F+70 : D-90, ex ? 'تسميع حفظ أمس غيبًا (دقيقتين)' : 'حفظ 3 آيات + مراجعة 10 ص: '+pickR, ex ? 'الجديد ما يُحفظ حتى يُسمَّع القديم' : '');
  if (eid) add('eid', SR+35, 'صلاة العيد', 'الوقت تقريبي — تأكد من مسجدك. تقبّل الله منا ومنكم','عيد');
  else add('dh', SR+20, 'صلاة الإشراق / الضحى');
  if (!ram) add('br', SR+30, 'فطور خفيف', 'بيض / خبز أسمر / تمر — بدون حلويات');
  if (wd === 5){
    add('kf', D-70, 'غسل الجمعة + سورة الكهف + التبكير', 'والإكثار من الصلاة على النبي ﷺ');
    add('zr', D, 'صلاة الجمعة', 'الإنصات للخطبة','فرض');
    add('du', M-60, 'آخر ساعة من الجمعة: دعاء');
  } else { add('w1', D-25, `ورد ${W} ص + الوضوء والتجهز`); add('zr', D, 'صلاة الظهر', '4 قبلها و2 بعدها + أذكار','فرض'); }
  if (!ram) add('lu', D+30, 'غداء صحي', 'دجاج / خضار / بطاطا — بدون غازي');
  add('as', A, 'صلاة العصر', 'أذكار بعد الصلاة','فرض');
  add('am', A+15, 'أذكار المساء');
  add('w2', A+20, `ورد التلاوة: ${W} ص`);
  if (ram) add('if', M, 'الإفطار على تمر وماء', 'للصائم دعوة عند فطره','رمضان');
  add('mg', M, 'صلاة المغرب', 'ركعتان بعدها + أذكار','فرض');
  add('w3', M+15, `ورد التلاوة: ${W} ص`);
  // وضع الاختبارات: بين المغرب والعشاء للقرآن — حفظ نصف صفحة، ومراجعة سورة بالترتيب، والجزرية
  const qb = ex && !ram && I-M >= 80;
  if (qb){
    add('qh', M+25, 'حفظ جديد من فصّلت: نصف صفحة (30 د)', 'التكرار والربط: اسمع القارئ مرة · كل آية 5 نظر + 5 غيب · اربطها باللي قبلها 3 مرات · المقطع كامل مرتين غيب');
    add('qr', M+57, `مراجعة سورة ${SUR[mod(diffD(ds,'2026-12-30')+2,7)]} (15 د)`, 'بالترتيب: سبأ ← غافر ثم نرجع');
    add('qt', M+73, 'الجزرية + باب تجويد (10 د)', 'باب واحد كل يوم');
  }
  add('is', I, 'صلاة العشاء', 'ركعتان بعدها + أذكار','فرض');
  add('w4', I+10, `ورد التلاوة: ${W} ص`);
  const late = ram ? 70 : 0, we = wd === 0 || wd === 6; // السبت والأحد مشغول بعد الظهر
  const ea = ex && !we && !ram && ph.k !== 'exam';
  if (ram) add('tr', I+15, 'صلاة التراويح', 'مع الإمام حتى ينصرف','رمضان');
  add('hm', I+20+late, 'ارجع البيت مباشرة — لا لفّ', 'هنا كان يضيع الوقت');
  add('mf', I+30+late, 'مالية حملة رجال الفجر + المكالمات (25 د)', 'اكتب قبلها: مين أكلّم؟ وش أبي منه؟');
  add('rv', Math.max(1300, I+60+late), 'اكتب يومياتك: الصح والغلط + الأهداف');
  add('wt', Math.max(1320, I+75+late), 'الوتر + أذكار النوم + آية الكرسي');
  add('sl', Math.max(1350, I+90+late), 'النوم', 'عشان الفجر والتسجيل');
  if (S.exams.some(e => e.d === addD(ds,1))) L.splice(L.findIndex(x => x.id==='mf'),1); // ليلة الاختبار للمذاكرة
  if (wd === 0) add('hq', D+50, 'اللقاء الأسبوعي — حلقة رجال الفجر');
  const sp = S.courses.filter(c => c.term==='spring').sort((x,y) => y.ak-x.ak), pick = (k,z) => sp.length ? short(sp[mod(idx+k,sp.length)].name) : z;
  if (ph.k === 'exam'){
    ph.todays.slice().sort((a,b) => (a.t||'').localeCompare(b.t||'')).forEach((e,i) => {
      const em = e.t ? toM(e.t) : 720, nm = short(course(e.c).name);
      add('rv'+e.id, Math.min(540+i*90, em-60), `مراجعة أخيرة: ${nm}`, i===0 ? 'لو عندك جلسة مع صاحبك، خلّها هنا بأجندة ووقت نهاية' : '','مذاكرة');
      if (/أونلاين|online/i.test(e.n||'')) add('pp'+e.id, em-25, `تجهيز لاختبار ${nm}: شحن + إنترنت + وضوء + فتح النظام`);
      else add('pp'+e.id, em-45, `كن في الجامعة لاختبار ${nm}`, 'هوية + أقلام + وضوء. القاعة تنعلن قبله بنص ساعة، والجوال ما يدخل معك');
      add('ex'+e.id, em, `اختبار ${nm} (${e.ty})`, (e.t ? '' : 'الوقت غير محدد. ')+(e.n || 'اقرأ السؤال مرتين'), 'اختبار');
      const zr = L.find(x => x.id==='zr');
      if (em <= D && em+60 > D){ if (wd === 5) zr.n = 'انتبه: وقتها يتعارض مع الاختبار — رتّبها من الحين'; else { zr.m = em+55; zr.n = 'بعد الاختبار — وقتها ممتد للعصر'; } }
      const mg = L.find(x => x.id==='mg');
      if (em <= M && em+60 > M){ mg.m = em+65; mg.n = 'صلّها فور ما تطلع من الاختبار — وقتها ينتهي بدخول العشاء'; }
    });
    const end = Math.max(...ph.todays.map(e => e.t ? toM(e.t) : 720));
    add('rs', Math.max(A+30, end+100), 'راحة — تستاهل');
  } else if (ph.k === 'study'){
    const u = ph.up, tm = u.find(e => e.d === addD(ds,1)), na = short(course((tm||u[mod(idx,u.length)]).c).name), nb = short(course((tm||u[mod(idx+1,u.length)]).c).name);
    add('s1', 540, `جلسة 1 (ضفدع): ${na} — فهم`, 'اكتب هدف الجلسة قبل ما تبدأ · 45 د + 15 راحة','مذاكرة');
    add('s2', 600, `جلسة 2: ${na} — تلخيص صفحة واحدة`, '','مذاكرة');
    add('s3', 660, `جلسة 3: ${na} — أسئلة تست مع Claude`, '','مذاكرة');
    add('s4', we ? A+60 : D+60, `جلسة 4: ${nb}`, '','مذاكرة');
    add('s5', we ? A+105 : D+120, 'جلسة 5: مراجعة بدون كتاب', 'اكتب كل اللي تتذكره','مذاكرة');
    add('wk', ea ? A+125 : A+30, ea ? 'مشي / أهل / راحة قبل المغرب' : 'مشي 30 د / أهل / راحة');
    add('s6', qb ? I+60+late : M+(ram?45:25), `جلسة 6: بطاقات استذكار ${na}`, qb ? '20 د خفيفة' : '','مذاكرة');
    if (tm) add('es', I+25+late, 'بكرة اختبار: جهّز أغراضك ونم بدري');
  } else if (ph.k === 'vac'){
    add('v1', 540, `تحضير الربيع: ${pick(0,'مواد الربيع')} — اقرأ أول درس`, 'ساعة وحدة تكفي','إجازة');
    add('v2', 615, 'حفظ الجزرية / متن + مراجعة', '','إجازة');
    add('v3', 660, 'مشروع واحد بس (لو عدّى دفتر الأفكار) أو مهارة', '','إجازة');
    add('v4', A+30, 'رياضة / مشي 45 د');
    add('v5', M+(ram?45:25), 'قراءة كتاب 30 د');
  } else {
    add('p1', 540, `محاضرات / مذاكرة: ${pick(0,'مادة')}`, S.rec.length ? '' : 'أضف جدول محاضراتك من: المزيد ← المهام المتكررة','دراسة');
    add('p2', we ? A+60 : D+60, `مذاكرة: ${pick(1,'مادة')}`, '','دراسة');
    add('p3', M+(ram?45:25), 'مراجعة سريعة لدروس اليوم + تلخيص صفحة', '','دراسة');
  }
  const st = (STUDY[ds]||[]).filter(([,c]) => S.exams.some(e => e.c === c && e.d >= ds));
  if (st.length){ const at = {s1:540,s2:600,s3:660,s4:we ? A+60 : D+60,s5:we ? A+105 : D+120,s6:qb ? I+60+late : M+25};
    for (let i = L.length; i--;) if (/^s[1-6]$/.test(L[i].id)) L.splice(i,1);
    st.forEach(([id,c,x]) => add(id, at[id], `${{c3:'السلوك',c4:'الخدمات الأرضية'}[c]}: ${x}`, '','مذاكرة')); }
  // مسار إشراق بعد العشاء حسب خطة الفصل، إلا ليلة الاختبار. في رمضان والصيف (العشاء متأخر) بعد العصر
  // وضع الاختبارات (أيام الأسبوع): الصبح للمذاكرة وإشراق بعد العصر ساعة ونص
  const ir = ishFor(ds), im = ea ? A+30 : ram || I > 1260 ? A+60 : I+60;
  if (ir && ir.k !== 'off' && !S.exams.some(e => e.d === addD(ds,1))) add('shr', im, 'إشراق: '+(ir.k === 'rest' ? (S.mid || ir.w < 6 ? 'كمّل اللي فاتك هالأسبوع' : 'حل الاختبار النصفي الاستدراكي') : ishText(ir)), (ir.k === 'study' ? 'المحور: '+ir.m : ir.k === 'exam' ? 'ادعُ وتوكّل' : 'يوم استدراك وراحة')+(ea ? ' · ساعة ونص' : ''),'مسار');
  if (ea){ const sh = L.find(x => x.id==='shr'); if (sh) sh.len = 90; }
  (S.ishx[ds]||[]).forEach(e => L.push({id:e.id,m:im+60,x:'إشراق: '+e.x,n:'',tag:'مسار',own:0,ix:1,c:'f'}));
  L.forEach(x => { const o = S.ov[x.id]; if (o && o.dm) x.m += o.dm; if (o && o.c) x.c = o.c; });
  const on = L.filter(x => !(S.ov[x.id]||{}).off);
  (S.extra[ds]||[]).forEach(e => on.push({id:e.id,m:toM(e.t),x:e.x,n:e.n||'',tag:'إضافي',own:1,sk:e.sk,len:e.len,w:e.w,ns:e.ns,c:e.c||'l'}));
  S.rec.filter(r => r.days.includes(wd) && (!r.from || ds >= r.from)).forEach(r => on.push({id:r.id,m:toM(r.t),x:r.x,n:r.n||'',tag:'أسبوعي',own:2,len:r.len,w:r.w,c:r.c||'u'}));
  on.forEach(x => x.c = x.c || catOf(x));
  const hid = S.hide[ds] || [], items = on.filter(x => !hid.includes(x.id)).sort((a,b) => a.m-b.m);
  return {ph, ex, ram, items, hidden:on.length-items.length};
}

// العتاب: على الوقت الضايع، مو على الشخص. يشتد كل ما تأخر اليوم، ويسكت لما تبدأ
const NUDGE = [
  ['الصباح يمشي','الصبح أبرك وقت في يومك. لا تعطيه للجوال والسوالف. افتح الكتاب الحين.'],
  ['صلّيت الظهر وما فتحت شيء','نص اليوم راح. كل يوم تقول «ببدأ»، واليوم وش الفرق؟ لا تقول ببدأ. ابدأ.'],
  ['أذّن العصر والكتاب مقفول','يكفي. إلى متى؟ الشباب واللعب ما يطيرون، بس هذا اليوم ما يرجع. أنت اللي قلت تبي تضبط نفسك، فأثبتها بعشر دقايق.'],
  ['غربت الشمس وما بدأت','هذا اليوم انكتب، والباقي منه قليل. لا تكمله تأجيل. جلسة وحدة قبل العشاء تفرق عن صفر.'],
  ['آخر فرصة اليوم','بتنام وأنت تقول «بكرة»؟ قلتها أمس. عشر دقايق الحين، ونم وأنت بادي مو مأجّل.']];
function nudge(ds, items, ch, m){
  const u = items.filter(x => x.c === 'u' || x.id === 'shr'); if (!u.length) return null;
  const n = u.filter(x => ch[x.id]).length, late = u.filter(x => x.m+30 < m && !ch[x.id]).length, {t} = times(ds);
  if (n === u.length) return {k:'ok',h:'خلصت كل اللي عليك',b:'هذا أنت لما تضبط نفسك. احمد الله وارتح، تستاهل.'};
  if (n && late) return {k:'mid',h:`بدأت، بس عليك ${late} متأخرة`,b:'البداية أصعب شيء وعدّيتها. لا توقف هنا، خذ اللي بعدها.'};
  if (n) return {k:'ok',h:'ماشي صح',b:'كمّل بنفس الهدوء. القليل الدائم أحسن من الكثير المنقطع.'};
  if (!late) return null;
  const i = m >= t[5] ? 4 : m >= t[4] ? 3 : m >= t[3] ? 2 : m >= t[2] ? 1 : 0;
  return {k:'bad',h:NUDGE[i][0],b:NUDGE[i][1]};
}

const PRAY = ['fj','zr','as','mg','is'];
// النجاح إيجار يومي: الصلوات الخمس + جلسة مذاكرة وحدة + قرآن أو درس واحد
function rent(items, ch){
  const N5 = ['الفجر','الظهر','العصر','المغرب','العشاء'], P = PRAY.map((id,i) => [items.find(x => x.id === id),N5[i]]).filter(([x]) => x).map(([x,n]) => ({n:x.x === 'صلاة الجمعة' ? 'الجمعة' : n,ok:!!ch[x.id]}));
  const one = (n,l) => { if (l.length) P.push({n,ok:l.some(x => ch[x.id])}); };
  one('مذاكرة',items.filter(x => ['مذاكرة','دراسة','اختبار'].includes(x.tag))); one('قرآن أو درس',items.filter(x => ['hf','mq','shr'].includes(x.id)));
  return {list:P,ok:P.filter(x => x.ok).length,n:P.length};
}
const paid = ds => { const h = S.hist[ds]; if (h && h.r) return h.r[0] >= h.r[1]; const c = S.checks[ds]; if (!c) return false; const r = rent(plan(ds).items,c); return r.ok >= r.n; };
function rentText(ds, r){
  if (r.ok >= r.n) return ['دفعت إيجار اليوم، ما شاء الله','نجحت اليوم. بس النجاح إيجار مو ملك، وبكرة له إيجاره.'];
  return paid(addD(ds,-1)) ? ['نجحت أمس، وباقي تنجح اليوم','النجاح مو ملك، النجاح إيجار يندفع كل يوم. نجاح أمس ما يغطي اليوم.'] : ['إيجار اليوم ينتظرك','أمس راح. النجاح إيجار يندفع كل يوم، واليوم تقدر تدفعه.'];
}
// نص جاهز من Claude ينلصق في التطبيق: «يوم/سويت/ضيّعت/الصح/الغلط/كتبت» و«مهمة تاريخ وقت قسم: النص»
const PK = {'سويت':'did','ضيّعت':'lost','الصح':'ok','الغلط':'no','كتبت':'wr'}, PC = {'إيمان':'f','جامعة':'u','يومي':'l'};
function parsePaste(text){
  const R = {notes:[],tasks:[]}; let d = '';
  String(text||'').split(/\r?\n/).forEach(l => { l = l.trim().slice(0,1000); let r;
    if ((r = l.match(/^يوم (\d{4}-\d\d-\d\d)$/))) d = r[1];
    else if ((r = l.match(/^مهمة (\d{4}-\d\d-\d\d) ([01]\d|2[0-3]):([0-5]\d) (إيمان|جامعة|يومي): (.+)$/))) R.tasks.push({d:r[1],t:r[2]+':'+r[3],c:PC[r[4]],x:r[5]});
    else if (d && (r = l.match(/^(سويت|ضيّعت|الصح|الغلط|كتبت): (.+)$/))) R.notes.push({d,k:PK[r[1]],x:r[2]}); });
  return R;
}

// الزحمة: كم تاخذ المهمة (دقائق) وكم جهدها (1 خفيفة، 2 متوسطة، 3 ثقيلة). اللي مدته 0 ما يحجز وقت
const DUR = {fj:40,zr:25,as:15,mg:15,is:20,tr:60,eid:60,rf:45,mq:25,hf:25,kf:60,lu:25,wk:30,v1:60,v2:40,v3:60,v4:45,v5:30,mf:25,hq:60,rv:15}, MID = new Set(['rf','mq','hf','mf','hq','v1','v2','v3']), DAYMAX = 360;
const durOf = x => x.tag === 'اختبار' ? 60 : x.id.startsWith('pp') ? 40 : x.own ? x.len || (sesOf(x)||{len:30}).len : (sesOf(x)||{}).len || DUR[x.id] || 0;
const wtOf = x => x.w || (x.tag === 'اختبار' || (sesOf(x) && !(x.own && x.len <= 30)) ? 3 : x.own || MID.has(x.id) ? 2 : 1);
const loadOf = l => l.reduce((s,x) => s+durOf(x)*[0,0,.5,1][wtOf(x)],0);
const nowTask = (items, ch, m) => items.filter(x => !ch[x.id] && x.m <= m && m < x.m+durOf(x)).sort((a,b) => b.m-a.m)[0] || null;
// c = {id,m,len,w,c}: وش يصير لو حطيتها هنا؟ now = دقيقة الحين إذا كان اليوم نفسه، وإلا null
function clash(ds, items, c, now){
  const o = items.filter(x => x.id !== c.id), T = times(ds).t, sl = (o.find(x => x.id === 'sl')||{m:1350}).m, end = c.m+c.len, busy = o.filter(durOf), W = [];
  const hit = m => busy.filter(x => m < x.m+durOf(x) && x.m < m+c.len);
  const h = hit(c.m), pr = h.find(x => PRAY.includes(x.id)), ot = h.find(x => !PRAY.includes(x.id)), load = loadOf(o)+c.len*[0,0,.5,1][c.w], over = load > DAYMAX && c.w > 1;
  if (ot) W.push({k:'clash',bad:1,x:ot});
  if (pr) W.push({k:'pray',bad:1,x:pr});
  if (end > sl || c.m < T[0]-40) W.push({k:'sleep',bad:1});
  if (over) W.push({k:'load',bad:1,h:Math.round(load/30)/2});
  if (S.exams.some(e => e.d === addD(ds,1)) && c.c !== 'u' && c.w > 1) W.push({k:'eve',bad:1});
  if (!ot && c.w === 3 && busy.some(x => wtOf(x) === 3 && (Math.abs(x.m+durOf(x)-c.m) < 10 || Math.abs(x.m-end) < 10))) W.push({k:'tight'});
  let slot = null;
  if (h.length || W.some(w => w.k === 'sleep')) for (let m = Math.ceil(Math.max(T[1]+40,now === null ? 0 : now)/5)*5; m+c.len <= sl; m += 5) if (!hit(m).length && (slot === null || Math.abs(m-c.m) < Math.abs(slot-c.m))) slot = m;
  return {w:W,slot:over ? null : slot,end};
}

// قائمة التنبيهات لـ 30 يوم قدّام. s=1 صامت (للودجت فقط)
function alarms(now = Date.now(), n = 30){
  const out = [], t0 = dstr(new Date(now)), push = (ds,m,k,title,body='',s=0) => { const d = dparse(ds); d.setHours(0,Math.round(m),0,0); const at = d.getTime(); if (at > now-60000) out.push({at,k,title,body,s}); };
  const P = Number(S.nt.p), FARD = ['fj','zr','as','mg','is'];
  for (let i = 0; i < n; i++){
    const ds = addD(t0,i), {t} = times(ds), pl = plan(ds), ch = S.checks[ds]||{}, fri = dparse(ds).getDay() === 5;
    [0,2,3,4,5].forEach(j => { const nm = j === 2 && fri ? 'الجمعة' : PN[j];
      push(ds,t[j],'p',nm,'حان وقت صلاة '+nm,P === 0 ? 0 : 1);
      if (P > 0) push(ds,t[j]-P,'q','صلاة '+nm+' بعد '+P+' دقيقة',fmt(t[j])); });
    if (S.nt.t !== 'off') pl.items.forEach(x => { if (ch[x.id] || FARD.includes(x.id) || x.tag === 'اختبار') return;
      if (S.nt.t === 'all' || x.own || ['مذاكرة','دراسة','مسار'].includes(x.tag) || x.id === 'sl') push(ds,x.m,'t',x.x,x.n); });
  }
  if (S.nt.e === 'on') S.exams.filter(e => e.d).forEach(e => { const nm = short(course(e.c).name)+' ('+e.ty+')';
    push(addD(e.d,-1),1200,'e','بكرة اختبار '+nm,(e.t?'الساعة '+fmt(toM(e.t))+'. ':'')+(e.n||''));
    if (e.t) push(e.d,toM(e.t)-60,'e','اختبار '+nm+' بعد ساعة',e.n||''); });
  if (S.timer && S.timer.end > now) out.push({at:S.timer.end,k:'t',title:S.timer.k === 'w' ? 'خلصت الجلسة — خذ راحة' : 'خلصت الراحة — ارجع لجلستك',body:'',s:0});
  out.push({at:now+(n-1)*864e5,k:'t',title:'افتح التطبيق',body:'عشان تتجدد تنبيهات الشهر الجاي',s:0});
  return out.sort((a,b) => a.at-b.at);
}
const need = (v,w,t) => w >= 100 ? NaN : Math.max(0,Math.ceil(((t-v*w/100)/(1-w/100))*10-1e-6)/10);
if (typeof module !== 'undefined') module.exports = {ISH,ISH_TODO,ISH_FINAL,TAH,ishFor,ishText,ishAmt,ishDone,lessons,calcTimes,times,plan,alarms,need,normalize,DEF,PT,addD,dayNo,phaseOf,hijMD,toM,faithBlocks,hilmStats,nudge,rent,paid,rentText,durOf,wtOf,loadOf,nowTask,clash,parsePaste,sesOf,claudePrompt,set:o => S = o,get:() => S};
