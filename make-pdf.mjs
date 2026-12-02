// 포트폴리오 PDF 만들기: node make-pdf.mjs [최대장수=2] [나갈파일=portfolio.pdf]
// index.html 을 A4 로 찍고, 장수가 넘치면 html 에 fit1(.opt·.opt2 빼기) → fit2(.key 아닌 프로젝트 빼기) → fit3(글자 줄이기) 순서로 붙여 다시 찍음
import { createRequire } from 'module';
import { fileURLToPath, pathToFileURL } from 'url';
import fs from 'fs';
import path from 'path';
const require = createRequire(import.meta.url);
const { chromium } = require('C:/Tools/_work/pw/node_modules/playwright-core');
const dir = path.dirname(fileURLToPath(import.meta.url));
const MAX = +(process.argv[2] || 2), OUT = path.resolve(dir, process.argv[3] || 'portfolio.pdf');
const pages = b => (b.toString('latin1').match(/\/Type\s*\/Page(?![s\w])/g) || []).length;
const br = await chromium.launch({ channel: 'msedge' });
const pg = await br.newPage();
await pg.goto(pathToFileURL(path.join(dir, 'index.html')).href, { waitUntil: 'networkidle' });
await pg.evaluate(() => document.fonts.ready);
let buf, n, lv;
for (lv = 0; lv <= 3; lv++) {
  await pg.evaluate(l => { const c = document.documentElement.classList; c.remove('fit1', 'fit2', 'fit3'); if (l) c.add('fit' + l); }, lv);
  buf = await pg.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
  n = pages(buf);
  if (n <= MAX) break;
}
await br.close();
fs.writeFileSync(OUT, buf);
console.log(`${path.basename(OUT)}: ${n}장 (단계 ${Math.min(lv, 3)}${n > MAX ? ' · 아직 넘침, 글을 줄일 것' : ''}) ${Math.round(buf.length / 1024)}KB`);
process.exit(n > MAX ? 1 : 0);
