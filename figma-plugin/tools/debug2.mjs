import { chromium } from '/Users/maksimfaterin/Desktop/projects/esd/.dsh-tools/pw-mcp/node_modules/playwright-core/index.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const b = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('file://' + join(root, 'preview/index.html') + '?frame=' + encodeURIComponent('01 · Вход') + '&scale=1', { waitUntil: 'load' });
await p.waitForTimeout(1200);
const info = await p.evaluate(() => {
  const f = figma.currentPage.children[0];
  const out = [];
  f.el.querySelectorAll(':scope > div').forEach(el => {
    const cs = getComputedStyle(el);
    out.push([el.textContent.slice(0, 24), cs.top, cs.left, cs.width, cs.height]);
  });
  return out;
});
console.log(JSON.stringify(info.slice(0, 40)));
await b.close();
