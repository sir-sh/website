/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { buildCatalog } = require('./fetch-workflows.js');

const revision = 'a'.repeat(40);
const integration = {schema:1, kind:'integration', id:'codex', version:1, title:'Codex', provider:'codex', focus:'general'};
const preset = {schema:1, kind:'widget', id:'day', version:1, title:'Day', items:['clock']};

function fixture(pieces, mode='100644') {
  const files = {'workflows/hello/hello.yml':'description: Greeting\n'};
  for (const p of pieces) files['pieces/'+p.kind+'/'+p.id+'.json'] = JSON.stringify(p)+'\n';
  return buildCatalog(async url => {
    if (url.endsWith('commits/main')) return Response.json({sha:revision,commit:{tree:{sha:revision}}});
    if (url.includes('/git/trees/')) return Response.json({truncated:false,tree:Object.entries(files)
      .map(([path,value]) => ({path,mode,type:'blob',size:Buffer.byteLength(value)}))});
    const prefix = 'https://raw.githubusercontent.com/sir-sh/workflows/'+revision+'/';
    assert.ok(url.startsWith(prefix));
    return new Response(files[url.slice(prefix.length)]);
  });
}

test('preserves the workflow API and raw manifest bytes at one commit', async () => {
  const old = await fixture([]);
  const current = await fixture([integration,preset]);
  assert.deepEqual(old.workflows,current.workflows);
  assert.equal(current.pieces.length,2);
  assert.equal(current.pieces[0].manifest,JSON.stringify(integration)+'\n');
  assert.ok(current.pieces[1].downloadUrl.includes(revision+'/pieces/widget/day.json'));
});

test('rejects executable fields, unknown providers, ambiguous tiles and symlinks', async () => {
  for (const p of [{...integration, command:'shell'}, {...integration, provider:'other'}, {...preset,items:['clock','clock']}]) {
    await assert.rejects(fixture([p]),/Invalid registry piece/);
  }
  await assert.rejects(fixture([integration],'120000'),/file type/);
});
