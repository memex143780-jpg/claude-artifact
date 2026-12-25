// يحدّث رقم نسخة sw.js من محتوى الملفات. مع --check يفشل لو الرقم قديم.
const fs = require('fs'), path = require('path'), D = path.join(__dirname,'../docs'), P = path.join(D,'sw.js');
const src = fs.readFileSync(P,'utf8'), files = eval(src.match(/FILES = (\[.*?\]);/)[1]).filter(f => f !== './');
const h = require('crypto').createHash('sha256'); files.forEach(f => h.update(f).update(fs.readFileSync(path.join(D,f))));
const out = src.replace(/VERSION = '.*?'/,`VERSION = '${h.digest('hex').slice(0,12)}'`);
if (process.argv[2] === '--check'){ if (out !== src){ console.error('sw.js قديم: شغّل node tools/sw-version.js'); process.exit(1); } console.log('SW OK'); } else fs.writeFileSync(P,out);
