import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const appRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repositoryRoot = resolve(appRoot, '../..');
const source = resolve(repositoryRoot, 'apps/tailwind-designos/src/tailwind/multipage-site.json');
const destination = resolve(appRoot, 'resources/data');
const site = JSON.parse(await readFile(source, 'utf8'));
const tokens = site.theme ?? {};
const design = {
  schemaVersion: '1',
  siteId: site.siteId ?? 'tailwind-main-site',
  tokens: {
    colors: Object.fromEntries(Object.entries(tokens).filter(([key]) => !key.startsWith('font') && !key.startsWith('radius'))),
    fonts: Object.fromEntries(Object.entries(tokens).filter(([key]) => key.startsWith('font'))),
    radii: Object.fromEntries(Object.entries(tokens).filter(([key]) => key.startsWith('radius'))),
  },
};
const pages = {
  siteId: design.siteId,
  name: site.name,
  pages: site.pages,
};
await mkdir(destination, { recursive: true });
await writeFile(resolve(destination, 'northstar-design.json'), `${JSON.stringify(design, null, 2)}\n`);
await writeFile(resolve(destination, 'northstar-pages.json'), `${JSON.stringify(pages, null, 2)}\n`);
console.log(`Copied independent DesignOS page and design artifacts to ${destination}`);
