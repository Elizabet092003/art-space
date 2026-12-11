import { chromium } from '/Users/maksimfaterin/Desktop/projects/esd/.dsh-tools/pw-mcp/node_modules/playwright-core/index.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const b = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto('file://' + join(root, 'preview/index.html') + '?frame=' + encodeURIComponent('01 · Вход') + '&scale=1', { waitUntil: 'load' });
await p.waitForTimeout(1500);
const info = await p.evaluate(() => {
  const out = [];
  figma.currentPage.children.forEach(n => out.push([n.name, n.data.x, n.data.y, n.el.style.left, n.el.style.top, n.el.style.display]));
  const btn = figma.currentPage.children[0].children.find(c => c.name && c.name.indexOf('btn:') === 0);
  return {
    frames: out,
    btn: btn ? { name: btn.name, x: btn.x, y: btn.y, w: btn._w, h: btn._h, bg: btn.el.style.background, bgc: getComputedStyle(btn.el).backgroundColor, z: btn.el.style.zIndex } : null,
    bodyW: document.body.style.width, bodyH: document.body.style.height
  };
});
console.log(JSON.stringify(info, null, 1).slice(0, 2500));
await b.close();
