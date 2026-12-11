import { chromium } from '/Users/maksimfaterin/Desktop/projects/esd/.dsh-tools/pw-mcp/node_modules/playwright-core/index.mjs';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const outDir = process.argv[2] || join(root, 'shots');
mkdirSync(outDir, { recursive: true });

const frames = [
  ['01', '01 · Вход'],
  ['02', '02 · Главная'],
  ['03', '03 · Каталог — вариант А (как было)'],
  ['04', '04 · Каталог — вариант Б (по гипотезе)'],
  ['05', '05 · Страница выставки'],
  ['06', '06 · Корзина'],
  ['07', '07 · Профиль — билеты'],
  ['08', '08 · Профиль — личные данные'],
  ['09', '09 · Редактор выставки (CRUD)'],
  ['10', '10 · Мобильный — каталог 390×844'],
  ['11', '11 · UI-кит (компоненты)'],
  ['12', '12 · Карта пути'],
  ['13', '13 · Варфрейм']
];

const browser = await chromium.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 980 }, deviceScaleFactor: 1, locale: 'ru-RU' });
const page = await ctx.newPage();
page.on('pageerror', e => console.log('PAGEERROR:', e.message));
page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE:', m.text().slice(0, 300)); });

for (const [id, name] of frames) {
  const url = 'file://' + join(root, 'preview/index.html') + '?frame=' + encodeURIComponent(name) + '&scale=1';
  await page.goto(url, { waitUntil: 'load' });
  try {
    await page.waitForSelector('body[data-ready="1"]', { timeout: 15000 });
  } catch (e) {
    console.log('not ready:', name, await page.evaluate(() => document.body.getAttribute('data-error')));
    continue;
  }
  await page.waitForTimeout(400);
  const box = await page.evaluate(() => ({ w: document.body.style.width, h: document.body.style.height }));
  await page.setViewportSize({ width: Math.ceil(parseFloat(box.w)) || 1440, height: Math.ceil(parseFloat(box.h)) || 900 });
  await page.waitForTimeout(200);
  await page.screenshot({ path: join(outDir, id + '.png') });
  console.log('shot', id, name, box.w, box.h);
}
await browser.close();
