// Construye site/ con SOLO los ficheros públicos (lista explícita).
// docs/, infra/, tests/, scripts/, AGENTS.md, CLAUDE.md, README y functions/ nunca se publican como estáticos.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve('.');
const out = path.resolve('site');
const PUBLIC = [
  'index.html', 'demo.html', 'present.html', 'privacy.html', 'es',
  'styles.css', 'demo.css', 'presentation.css',
  'app.mjs', 'model.mjs', 'security.mjs', 'present.mjs', 'waitlist.mjs', 'demo.js', 'demo-policy.js',
  'favicon.svg', 'social-card.svg', 'site.webmanifest', 'robots.txt', '_headers',
  'assets', 'public',
];
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
for (const p of PUBLIC) {
  const src = path.join(root, p);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(out, p), { recursive: true });
}
const forbidden = ['docs', 'infra', 'tests', 'scripts', 'functions', 'AGENTS.md', 'CLAUDE.md', 'README.md', 'package.json', '.github'];
for (const f of forbidden) if (fs.existsSync(path.join(out, f))) throw new Error(`no público en site/: ${f}`);
const htmlRefs = fs.readdirSync(out).filter((f) => f.endsWith('.html'));
if (!htmlRefs.includes('index.html')) throw new Error('falta index.html');
console.log(`site/ listo: ${fs.readdirSync(out).length} entradas`);
