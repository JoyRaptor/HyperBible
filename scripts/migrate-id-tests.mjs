import esbuild from 'esbuild';import {createRequire} from 'node:module';import assert from 'node:assert/strict';
const out='./scripts/.migrate-id-test.cjs';
await esbuild.build({entryPoints:['src/migrateId.ts'],bundle:true,platform:'node',format:'cjs',outfile:out,alias:{obsidian:'./scripts/stubs/obsidian.mjs'},logLevel:'error'});
const {migrateFromOldId}=createRequire(import.meta.url)('./.migrate-id-test.cjs');
function vault(files){const fs=new Map(Object.entries(files));const kids=d=>[...fs.keys()].filter(k=>k.startsWith(d+'/'));
 return {fs,adapter:{exists:async p=>fs.has(p)||kids(p).length>0,
  list:async d=>{const s=new Set(kids(d).map(k=>d+'/'+k.slice(d.length+1).split('/')[0]));const folders=[...s].filter(p=>!fs.has(p));return {folders,files:[...s].filter(p=>fs.has(p))}},
  rename:async(a,b)=>{for(const k of [...fs.keys()]) if(k===a||k.startsWith(a+'/')){fs.set(b+k.slice(a.length),fs.get(k));fs.delete(k)}},
  write:async(p,v)=>fs.set(p,v)}}}
const P='.obsidian/plugins/';
const v=vault({[P+'scripture-scribe/main.js']:'old',[P+'scripture-scribe/manifest.json']:'m',[P+'scripture-scribe/data.json']:'{"a":1}',[P+'scripture-scribe/kjv.json']:'k',[P+'scripture-scribe/data-version.txt']:'1.0.0',[P+'scripture-scribe/greek-books/Mat.json']:'g',[P+'scripture-scribe/skins/Mine.html']:'s',[P+'hyperbible/main.js']:'new'});
let disabled=null;const app={vault:{adapter:v.adapter,configDir:'.obsidian'},plugins:{enabledPlugins:new Set(['scripture-scribe']),disablePluginAndSave:async id=>{disabled=id}}};
assert.equal(await migrateFromOldId(app,P+'hyperbible'),true);
assert.equal(disabled,'scripture-scribe');
for(const f of ['data.json','kjv.json','data-version.txt','greek-books/Mat.json','skins/Mine.html']) assert(v.fs.has(P+'hyperbible/'+f),f);
assert.equal(v.fs.get(P+'hyperbible/main.js'),'new');assert(v.fs.has(P+'scripture-scribe/main.js'));
assert.equal(await migrateFromOldId(app,P+'hyperbible'),false,'runs once');
const fresh=vault({[P+'hyperbible/main.js']:'new'});assert.equal(await migrateFromOldId({vault:{adapter:fresh.adapter,configDir:'.obsidian'}},P+'hyperbible'),false);
console.log('PASS: migration from scripture-scribe');
