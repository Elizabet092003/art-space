import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const images = readFileSync(join(root, 'src/images.js'), 'utf8');
const screens = readFileSync(join(root, 'src/screens.js'), 'utf8');
const out = images + '\n' + screens;
writeFileSync(join(root, 'code.js'), out);
console.log('built code.js:', (out.length / 1024 / 1024).toFixed(2), 'MB');
