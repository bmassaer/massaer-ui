// Bouwt de stijlgids naar stijlgids/uit/ (open stijlgids/uit/index.html in een browser).
import { build } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const uit = 'stijlgids/uit';
mkdirSync(uit, { recursive: true });
await build({ entryPoints: ['stijlgids/app.tsx'], bundle: true, outfile: `${uit}/app.js`, jsx: 'automatic', minify: true, define: { 'process.env.NODE_ENV': '"production"' } });
cpSync('css', `${uit}/css`, { recursive: true });
cpSync('stijlgids/themas', `${uit}/themas`, { recursive: true });
writeFileSync(`${uit}/index.html`, readFileSync('stijlgids/index.html', 'utf8').replaceAll('../', './'));
console.log(`Stijlgids klaar: ${uit}/index.html`);
