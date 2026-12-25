const {chromium} = require('playwright'), A = require('assert'), path = require('path');
const out = process.argv[2];
(async () => { const b = await chromium.launch(), errs = [];
  const mk = async (when, opt = {}) => { const c = await b.newContext({viewport:{width:opt.w||390,height:800},deviceScaleFactor:1,timezoneId:'Europe/Istanbul',locale:'ar'}); const p = await c.newPage(); p.on('pageerror',e => errs.push(e.message)); p.on('console',m => m.type()==='error'&&errs.push(m.text())); await p.clock.install({time:new Date(when)});
    await p.addInitScript(o => { window.__s = []; window.__st = o.state||''; window.Native = {loadState:() => window.__st,saveState:s => window.__st = s,schedule:j => window.__s.push(JSON.parse(j)),notifGranted:() => o.granted!==false,isDark:() => !!o.dark,setBars(){},askNotif(){},testNotif(){},openSettings(){},copy(s){window.__cp=s},exportFile(n,t){window.__ex=[n,t]},importFile(){}}; },opt);
    await p.goto('file://'+path.resolve(__dirname,'../docs/index.html')); return p; };
  const wide = p => p.evaluate(() => document.documentElement.scrollWidth-innerWidth);
  const p = await mk('2026-12-25T14:00:00+03:00',{granted:false});
  const st = () => p.evaluate(() => JSON.parse(window.__st)), T = s => p.textContent(s);
  A.ok(await p.isVisible('#askn')); A.match(await T('#np'),/العصر 3:29 م/); A.match(await T('#cd'),/1 س 29 د/); if (out) await p.screenshot({path:out+'/today.png',fullPage:true});
  await p.check('[data-c=fj]'); A.equal((await st()).checks['2026-12-25'].fj,1);
  const n0 = await p.locator('.it').count(); await p.click('[data-h=lu]'); A.equal(await p.locator('.it').count(),n0-1); await p.click('#undo'); A.equal(await p.locator('.it').count(),n0);
  await p.click('[data-h=lu]'); await p.check('[data-c=az]'); A.ok(!await p.isVisible('#undo')); await p.click('#unhide'); A.equal((await st()).checks['2026-12-25'].az,1);
  await p.click('#addb'); if (out) await p.screenshot({path:out+'/sheet.png'}); await p.click('#sf .pri'); A.match(await T('#s-e'),/اكتب/); await p.fill('#s-x','<b>محاضرة</b>'); await p.fill('#s-t','10:00'); await p.selectOption('#s-r','week'); await p.click('#sf .pri');
  A.equal((await st()).rec[0].days[0],5); A.equal(await p.locator('.it b').count(),0);
  await p.click('[data-e=lu]'); await p.fill('#s-m','30'); await p.click('#sf .pri'); A.match(await p.locator('.it:has([data-e=lu]) .t').textContent(),/2:11/);
  await p.click('[data-e=lu]'); await p.click('#s-del'); A.equal(await p.locator('[data-e=lu]').count(),0);
  await p.click('[data-e=fj]'); A.ok(!await p.isVisible('#s-del')); A.ok(await p.evaluate(() => appBack())); A.ok(!await p.isVisible('#sheet'));
  await p.fill('#ok','صح'); await p.click('#next'); A.equal(await p.inputValue('#ok'),''); A.match(await T('#dsub'),/يوم اختبار/);
  await p.clock.runFor(1000); A.ok((await p.evaluate(() => window.__s.length)) >= 2);
  await p.click('[data-v=courses]'); A.match(await T('#gpa'),/–/); if (out) await p.screenshot({path:out+'/courses.png'});
  await p.fill('#qv','15'); A.match(await T('#qr'),/65/); await p.selectOption('[data-g=c5]','AA'); A.equal((await st()).courses.find(c => c.id==='c5').g,'AA'); A.match(await T('#gpa'),/4\.00/);
  await p.fill('#ca','5'); await p.fill('#cn','X1 Test'); await p.click('#cf button'); A.equal((await st()).courses.length,15);
  await p.click('[data-v=exams]'); if (out) await p.screenshot({path:out+'/exams.png'}); await p.fill('[data-ed=e3]','2027-01-20'); A.match(await T('#exLater'),/2026|بعد 26/); await p.click('[data-dn=e4]'); A.equal((await st()).exams.length,3); await p.click('#undo'); A.equal((await st()).exams.length,4);
  await p.fill('#ed','2020-01-01'); await p.click('#ef button'); A.equal((await st()).exams.length,4); await p.fill('#ed','2026-12-30'); await p.click('#ef button'); A.equal((await st()).exams.length,5);
  await p.click('[data-v=stats]'); await p.click('#tgo'); await p.clock.runFor(2000); A.match(await T('#clock'),/44:5[789]/); if (out) await p.screenshot({path:out+'/stats.png',fullPage:true}); await p.clock.runFor(45*60000); A.equal((await st()).foc['2026-12-25'],45); A.equal(await T('#clock'),'15:00');
  await p.click('[data-v=more]'); await p.fill('[data-a="3"]','2'); await p.press('[data-a="3"]','Tab'); A.equal((await st()).adj[3],2); if (out) await p.screenshot({path:out+'/more.png',fullPage:true}); await p.click('[data-on=lu]');
  await p.fill('#ix','فكرة'); await p.click('#if button'); await p.check('[data-iq="0-0"]'); await p.fill('#io','{bad'); await p.click('#imp'); A.equal((await st()).ideas.length,1); await p.click('#cp'); const cp = await p.inputValue('#io'); await p.click('#rst'); A.equal((await st()).ideas.length,0); await p.fill('#io',cp); await p.click('#imp'); A.equal((await st()).ideas[0].q[0],true);
  for (const v of ['today','courses','exams','stats','more']){ await p.click(`[data-v=${v}]`); A.equal(await wide(p),0,v); }
  // منتصف الليل + بقاء البيانات بعد إعادة الفتح
  const saved = await p.evaluate(() => window.__st); const q = await mk('2026-12-27T23:59:00+03:00',{state:saved,dark:true,w:360}); A.ok(!(await q.evaluate(() => JSON.parse(window.__st))).exams.some(e => e.d === '2026-12-26')); await q.clock.runFor(90000); A.match(await q.textContent('#dname'),/الاثنين \(اليوم\)/); await q.clock.setSystemTime(new Date('2027-02-20T20:00:00+03:00')); await q.evaluate(() => appResume()); await q.click('#gotoday').catch(()=>{}); if (out) await q.screenshot({path:out+'/dark.png'});
  for (const v of ['today','courses','exams','stats','more']){ await q.click(`[data-v=${v}]`); A.equal(await wide(q),0,'360 '+v); }
  const r = await mk('2026-12-25T14:00:00+03:00',{state:'{broken',w:320}); A.equal(await r.locator('.pt div').count(),6); A.equal(await wide(r),0,'320');
  A.deepEqual(errs,[]); console.log('UI OK'); await b.close(); })().catch(e => { console.error(e); process.exit(1); });
