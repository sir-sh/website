#!/usr/bin/env node

/* eslint-disable @typescript-eslint/no-require-imports */
const { readFile, rename, writeFile } = require('node:fs/promises');
const path = require('node:path');
/* eslint-enable @typescript-eslint/no-require-imports */

const repository = 'sir-sh/workflows';
const api = `https://api.github.com/repos/${repository}`;
const source = `https://github.com/${repository}`;
const raw = `https://raw.githubusercontent.com/${repository}`;
const output = path.join(__dirname, '../src/content/workflows.json');

class RegistryRequestError extends Error {}

async function request(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) }).catch((cause) => {
    throw new RegistryRequestError(`Could not fetch ${url}`, { cause });
  });

  if (!response.ok) {
    throw new RegistryRequestError(`${response.status} fetching ${url}`);
  }

  return response;
}

async function buildCatalog(request) {
  const { sha: revision, commit } = await (await request(`${api}/commits/main`)).json();
  const { tree, truncated } = await (await request(`${api}/git/trees/${commit.tree.sha}?recursive=1`)).json();

  if (truncated) {
    throw new Error('The GitHub tree response was truncated.');
  }

  const files = tree.filter(({ type }) => type === 'blob');
  const paths = new Set(files.map((file) => file.path));
  const definitions = files
    .map((file) => file.path)
    .filter((file) => file.startsWith('workflows/') && /\.ya?ml$/i.test(file))
    .sort();

  if (!definitions.length) {
    throw new Error('No YAML definitions were found under workflows/.');
  }

  const workflows = await Promise.all(definitions.map(async (file) => {
    const name = path.posix.basename(file).replace(/\.ya?ml$/i, '');
    const readme = `${path.posix.dirname(file)}/README.md`;
    const fileUrl = (filePath) => filePath.split('/').map(encodeURIComponent).join('/');
    const fetchFile = async (filePath) => (await request(`${raw}/${revision}/${fileUrl(filePath)}`)).text();
    const [yaml, guide] = await Promise.all([fetchFile(file), paths.has(readme) ? fetchFile(readme) : null]);
    const paragraphs = guide?.trim().split(/\r?\n[\t ]*\r?\n/) ?? [];
    const heading = guide?.match(/^#\s+(.+)$/m);
    const summary = paragraphs.find((paragraph) => !/^[#>*|\x60-]/.test(paragraph));
    const description = yaml.match(/^description:[\t ]*(.+)$/m)?.[1].trim().replace(/^(['"])(.*)\1$/, '$2');

    return {
      name,
      title: heading?.[1].trim() ?? name,
      description: summary?.replace(/\s+/g, ' ') ?? description ?? '',
      path: file,
      sourceUrl: `${source}/blob/${revision}/${fileUrl(file)}`,
      downloadUrl: `${raw}/${revision}/${fileUrl(file)}`,
      guideUrl: guide ? `${source}/blob/${revision}/${fileUrl(readme)}` : null,
      yaml,
    };
  }));

  const pieces = await Promise.all(files.filter(({ path }) => /^pieces\/(integration|widget)\/[^/]+\.json$/.test(path))
    .sort((a, b) => a.path.localeCompare(b.path))
    .map(async ({ path, mode, size }) => {
      if (mode !== '100644' || size > 4096 || !/^pieces\/(integration|widget)\/[a-z][a-z0-9-]{0,39}\.json$/.test(path)) {
        throw new Error('Invalid piece path or file type ' + path);
      }
      const manifest = await (await request(raw + '/' + revision + '/' + path)).text();
      const data = JSON.parse(manifest);
      const { schema, kind, id, version, title, provider, focus, items } = data;
      const layout = kind === 'widget' && schema === 2;
      const fields = ['schema', 'kind', 'id', 'version', 'title', ...(kind === 'widget' ? ['items'] : ['provider', 'focus']), ...(layout ? ['layout','wide','compact'] : [])];
      const providers = ['codex', 'claude', 'opencode'];
      const tiles = ['attention', 'clock', 'comparison', 'earnings', 'requests', 'routines', 'today', 'workflows'];
      if (layout) {
        const {wide, compact} = data;
        const sized = Array.isArray(wide) && Array.isArray(compact) ? [...wide,...compact] : null;
        if (!Array.isArray(items) || !sized || !['auto','board','shelf','split'].includes(data.layout) ||
            new Set(sized).size !== sized.length || !sized.every(id => items.includes(id))) {
          throw new Error('Invalid registry piece ' + path);
        }
      }
      const valid = kind === 'widget'
        ? Array.isArray(items) && items.length && new Set(items).size === items.length && items.every(i => tiles.includes(i) ||
          (layout && typeof i === 'string' && (['mail','pulls','issues','calendar'].includes(i) || /^(mean|total|peak|change)-[1-7]$/.test(i))))
        : providers.includes(provider) && (!providers.includes(id) || id === provider)
          && !['catalog', 'operations', 'review', 'schedule', 'triage', 'github', 'mail', 'calendar'].includes(id)
          && ['general', 'tests', 'docs'].includes(focus);
      // PHP reads the original bytes. JSON.parse alone conflates 1, 1.0 and 1e0.
      const nonIntegerToken = /:\s*\d+[.eE]/.test(manifest);
      if (nonIntegerToken || !['integration', 'widget'].includes(kind) || schema !== (layout ? 2 : 1) || path !== 'pieces/' + kind + '/' + id + '.json' ||
          !Number.isSafeInteger(version) || version < 1 || typeof title !== 'string' ||
          version > 2147483647 || !/^[A-Za-z](?:[A-Za-z0-9 ]{0,20}[A-Za-z0-9])?$/.test(title) ||
          typeof id !== 'string' || id.endsWith('-') || !valid || Buffer.byteLength(manifest) !== size ||
          Object.keys(data).some(key => !fields.includes(key)) || manifest.split(':').length !== fields.length + 1) {
        throw new Error('Invalid registry piece ' + path);
      }
      const description = kind === 'widget' ? 'Dashboard preset · ' + items.map(item =>
        item.replace(/^(mean|total|peak|change)-(\d)$/, '$1 ($2d)')).join(', ')
        : 'Local ' + provider + ' integration · ' + focus;
      return { kind, id, version, title, description, path, manifest,
        sourceUrl: source + '/blob/' + revision + '/' + path,
        downloadUrl: raw + '/' + revision + '/' + path };
    }));

  return { source, revision, workflows, pieces };
}

module.exports = { buildCatalog };

async function main() {
  const { source, revision, workflows, pieces } = await buildCatalog(request);
  await writeFile(`${output}.tmp`, JSON.stringify({ source, revision, workflows, pieces }, null, 2) + '\n');
  await rename(`${output}.tmp`, output);
  console.log(`Fetched ${workflows.length} workflows from ${repository}@${revision.slice(0, 7)}`);
}

if (require.main === module) main().catch(async (error) => {
  if (error instanceof RegistryRequestError && process.argv.includes('--allow-stale')) {
    const snapshot = await readFile(output, 'utf8').then(JSON.parse).catch(() => null);
    if (snapshot?.revision && snapshot.workflows?.length) {
      console.warn(`${error.message}. Using workflow registry snapshot ${snapshot.revision.slice(0, 7)}.`);
      return;
    }
  }

  console.error('Workflow registry sync failed:', error);
  process.exitCode = 1;
});
