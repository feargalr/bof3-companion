/** Checks the game data and that every picture exists. Run with `npm run validate`. */
import { existsSync } from 'node:fs';
import { ALL_AREAS, ALL_ENTRIES } from '../src/data/index';
import { IMAGES } from '../src/data/images';
import { validateData } from '../src/lib/validate';

const issues = [
  ...validateData(ALL_AREAS),
  ...Object.values(IMAGES)
    .filter((i) => !existsSync(`public/${i.file}`))
    .map((i) => `${i.file}: missing from public/`),
];
const count = (key: 'verification' | 'missability') =>
  ALL_ENTRIES.reduce<Record<string, number>>((n, e) => ({ ...n, [e[key]]: (n[e[key]] ?? 0) + 1 }), {});

console.log(`${ALL_AREAS.length} areas, ${ALL_ENTRIES.length} entries`);
console.log('Verification:', count('verification'));
console.log('Missability: ', count('missability'));
for (const i of issues) console.error(`ERROR ${i}`);
if (issues.length) process.exit(1);
console.log('Data OK');
