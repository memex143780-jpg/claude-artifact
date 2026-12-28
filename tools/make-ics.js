// يولّد docs/calendar.ics من نفس خطة التطبيق. شغّله بعد أي تعديل على الخطة: node tools/make-ics.js
// التقويم عام: المذاكرة والاختبارات ومسار إشراق والمهام المؤرخة فقط، بدون درجات ولا يوميات
const fs = require('fs'), path = require('path'), C = require('../docs/core.js');
const FROM = '2026-12-28', TO = '2027-02-14', STAMP = '20261228T000000Z';
const utc = (ds,m) => new Date(Date.parse(ds+'T00:00:00Z')+(m-180)*60000).toISOString().replace(/[-:]|\.\d+/g,''); // إسطنبول UTC+3 طول السنة
const esc = s => s.replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
function fold(l){ let out = '', n = 0; for (const c of l){ const b = Buffer.byteLength(c); if (n+b > 73){ out += '\r\n '; n = 1; } out += c; n += b; } return out; }
function build(){
  const old = C.get(); C.set(C.DEF());
  const L = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//talab-ilm//schedule//AR','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:جدول طلب العلم','X-WR-TIMEZONE:Europe/Istanbul','REFRESH-INTERVAL;VALUE=DURATION:PT12H','X-PUBLISHED-TTL:PT12H'];
  for (let d = FROM; d <= TO; d = C.addD(d,1)) for (const x of C.plan(d).items){
    const ex = x.tag === 'اختبار', pp = x.id.startsWith('pp');
    if (!ex && !pp && x.id !== 'shr' && x.own !== 1 && x.tag !== 'مذاكرة') continue;
    const s = C.sesOf(x), len = ex ? 60 : pp ? 40 : s ? s.len : 30, al = ex ? ['-P1D','-PT3H'] : pp ? ['-PT60M'] : ['-PT10M'];
    L.push('BEGIN:VEVENT',`UID:${d}-${x.id}@talab-ilm`,'DTSTAMP:'+STAMP,'DTSTART:'+utc(d,x.m),'DTEND:'+utc(d,x.m+len),'SUMMARY:'+esc(x.x));
    if (x.n) L.push('DESCRIPTION:'+esc(x.n));
    for (const t of al) L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc(x.x),'TRIGGER:'+t,'END:VALARM');
    L.push('END:VEVENT');
  }
  C.set(old); L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n')+'\r\n';
}
module.exports = {build};
if (require.main === module) fs.writeFileSync(path.join(__dirname,'../docs/calendar.ics'),build());
