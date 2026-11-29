// Emit a .d.cts next to every .d.ts in dist for the CommonJS build (dist/index.cjs).
//
// The package is "type": "module", so dist/*.d.ts are ESM declarations. Pointing
// `require` at them makes TypeScript under node16/nodenext treat the CJS entry as ESM
// ("Masquerading as ESM" in Are the Types Wrong?). Each .d.cts imports its siblings as
// ./name.cjs, which TypeScript resolves to ./name.d.cts.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
const specifier = /(from\s+|import\()(['"])(\.\.?\/[^'"]+)\.js\2/g;

for (const file of readdirSync(dist)) {
  if (!file.endsWith('.d.ts')) continue;
  const source = readFileSync(join(dist, file), 'utf8')
    .replace(specifier, (_match, lead, quote, path) => `${lead}${quote}${path}.cjs${quote}`)
    .replace(/^\/\/# sourceMappingURL=.*$/m, '');
  writeFileSync(join(dist, file.replace(/\.d\.ts$/, '.d.cts')), source);
}
