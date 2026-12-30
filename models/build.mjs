// Sculpts the characters, the meadow and the lamps with Sculta and writes them into
// ../index.html. `npm run build` does every model; `npm run build -- manHead tree`
// does the ones it is given.
import { execFile } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { babyBody, babyHead } from './baby.mjs';
import { manBody, manHead } from './man.mjs';
import * as lamps from './lamps.mjs';
import * as meadow from './meadow.mjs';

const run = promisify(execFile);
const PAGE = fileURLToPath(new URL('../index.html', import.meta.url));
const SCULTA = fileURLToPath(new URL('node_modules/sculta-3d/bin/sculta.mjs', import.meta.url));
const SLOT = /(<script id="models" type="application\/json">)([\s\S]*?)(<\/script>)/;

const page = await readFile(PAGE, 'utf8');

// The arms and legs are sculpted in the pose the page's own layout() gives them,
// so there is one copy of the pose and not two.
const source = page.match(/function layout\(\) \{[\s\S]*?\n\}\n/)?.[0];
if (!source || !SLOT.test(page)) throw new Error('index.html has no layout() function or no models slot.');
const { man, baby } = new Function(`${source} return layout();`)();

const all = { manHead: manHead(), manBody: manBody(man), babyHead: babyHead(), babyBody: babyBody(baby) };
for (const [name, sculpt] of Object.entries({ ...meadow, ...lamps })) all[name] = sculpt();
const wanted = process.argv.slice(2);
const unknown = wanted.filter((name) => !(name in all));
if (unknown.length) throw new Error(`No model called ${unknown.join(', ')}. There are: ${Object.keys(all).join(', ')}.`);

const folder = await mkdtemp(join(tmpdir(), 'malakanas-'));
try {
  const built = await Promise.all((wanted.length ? wanted : Object.keys(all)).map(async (name) => {
    const script = join(folder, `${name}.sculta`);
    const model = join(folder, `${name}.glb`);
    await writeFile(script, all[name]);
    // --strict refuses a model with holes in it.
    await run(process.execPath, [SCULTA, 'eval', '--strict', '--scene', '--out', model, script]);
    const bytes = await readFile(model);
    const header = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)));
    const triangles = header.meshes.flatMap((mesh) => mesh.primitives)
      .reduce((sum, { indices }) => sum + header.accessors[indices].count / 3, 0);
    console.log(`${name}: ${triangles} triangles, ${Math.round(bytes.length / 1024)} KB`);
    return [name, bytes.toString('base64')];
  }));
  const models = { ...JSON.parse(page.match(SLOT)[2] || '{}'), ...Object.fromEntries(built) };
  await writeFile(PAGE, page.replace(SLOT, (_, open, old, close) => open + JSON.stringify(models) + close));
} finally {
  await rm(folder, { recursive: true, force: true });
}
