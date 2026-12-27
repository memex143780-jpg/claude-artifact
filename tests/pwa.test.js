// يفتح الموقع من مسار فرعي مثل GitHub Pages، ثم يقفل السيرفر ويتأكد أنه يعمل.
const {chromium} = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), A = require('assert');
const D = path.join(__dirname,'../docs'), T = {html:'text/html',js:'text/javascript',css:'text/css',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json'};
let bump = false;
const srv = http.createServer((q,r) => { const u = q.url.split('?')[0]; if (!u.startsWith('/claude-artifact/')) return r.writeHead(404).end(); const f = path.join(D,u.slice(17)||'index.html'); if (!fs.existsSync(f)) return r.writeHead(404).end(); r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain','cache-control':'max-age=600'}).end(bump && f.endsWith('sw.js') ? fs.readFileSync(f,'utf8').replace(/VERSION = '.*?'/,"VERSION = 'newversion12'") : fs.readFileSync(f)); });
(async () => { await new Promise(r => srv.listen(0,'127.0.0.1',r)); const url = `http://localhost:${srv.address().port}/claude-artifact/`, b = await chromium.launch();
  const c = await b.newContext({viewport:{width:390,height:800},timezoneId:'Europe/Istanbul',acceptDownloads:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'}), p = await c.newPage(), errs = [], bad = [];
  p.on('pageerror',e => errs.push(e.message)); p.on('response',r => r.status() >= 400 && bad.push(r.url()));
  await p.goto(url); A.ok(await p.isVisible('#ios')); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(() => navigator.serviceWorker.controller);
  for (const i of JSON.parse(fs.readFileSync(D+'/manifest.webmanifest')).icons) A.equal((await p.request.get(url+i.src)).status(),200);
  await p.check('[data-c=fj]'); await p.click('[data-v=more]'); A.ok(!await p.isVisible('#ncard'));
  await p.evaluate(() => { navigator.canShare = undefined; }); const [d] = await Promise.all([p.waitForEvent('download'),p.click('#fx')]); const bk = fs.readFileSync(await d.path(),'utf8'); A.ok(JSON.parse(bk).courses);
  // تحديث: زر «حدّث الآن» يجيب النسخة الجديدة والبيانات تبقى
  await p.click('#upb'); await p.waitForFunction(() => /آخر نسخة/.test(document.getElementById('upv').textContent)); bump = true; await Promise.all([p.waitForEvent('load'),p.click('#upb')]); await p.waitForFunction(() => /newver/.test(document.getElementById('upv').textContent)); A.ok(await p.isChecked('[data-c=fj]'));
  srv.closeAllConnections(); await new Promise(r => srv.close(r)); await c.setOffline(true);
  await p.goto(url+'?x=1'); A.ok(await p.isChecked('[data-c=fj]')); A.equal(await p.evaluate(() => document.fonts.load('16px Tajawal','س').then(f => f.length)),1);
  await p.click('[data-v=more]'); await p.click('#rst'); await p.setInputFiles('#ff',{name:'b.json',mimeType:'application/json',buffer:Buffer.from(bk)}); await p.click('[data-v=faith]'); await p.waitForFunction(() => document.querySelector('[data-c=fj]').checked);
  A.deepEqual(errs,[]); A.deepEqual(bad,[]); console.log('PWA OK (offline)'); await b.close(); })().catch(e => { console.error(e); process.exit(1); });
