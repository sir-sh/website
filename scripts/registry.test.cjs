/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { buildCatalog } = require('./fetch-workflows.js');

const revision = 'a'.repeat(40);
const integration = {schema:1, kind:'integration', id:'codex', version:1, title:'Codex', provider:'codex', focus:'general'};
const preset = {schema:1, kind:'widget', id:'day', version:1, title:'Day', items:['clock']};

function fixture(pieces, mode='100644', encode=JSON.stringify) {
  const files = {'workflows/hello/hello.yml':'description: Greeting\n'};
  for (const p of pieces) files['pieces/'+p.kind+'/'+p.id+'.json'] = encode(p)+'\n';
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

test('rejects coerced kinds and floating point tokens before delivery to PHP', async () => {
  await assert.rejects(fixture([{...integration,kind:['integration']}]), /Invalid registry piece/);
  for (const [field, token] of [['version', '1.0'], ['version', '1E+0'], ['schema', '1e0']]) {
    const encode = piece => JSON.stringify(piece).replace('"'+field+'":1', '"'+field+'": '+token);
    await assert.rejects(fixture([integration], '100644', encode), /Invalid registry piece/);
  }
});

test('schema 2 preserves dashboard layout and sizes and rejects unknown data or metrics', async () => {
  const screen = {...preset,schema:2,layout:'split',items:['earnings','mean-3','peak-7','mail','calendar','pulls','issues'],wide:['earnings'],compact:['mean-3']};
  const {pieces} = await fixture([screen]);
  assert.deepEqual(JSON.parse(pieces[0].manifest),screen);
  for (const bad of [{wide:['clock']},{compact:['earnings']},{wide:null},{layout:'auto-fit'},{token:'secret'},
    {items:[...screen.items,'total-8']},{items:[...screen.items,['mean-2']]},{schema:1}]) {
    await assert.rejects(fixture([{...screen,...bad}]),/Invalid registry piece/);
  }
  await assert.rejects(fixture([{...integration,schema:2}]),/Invalid registry piece/);
});
