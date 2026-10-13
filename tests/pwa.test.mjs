import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const manifest=JSON.parse(readFileSync(new URL('../public/manifest.webmanifest',import.meta.url)));
test('PWA has scoped standalone identity and correctly sized PNG assets',()=>{
  assert.equal(manifest.display,'standalone');assert.equal(manifest.scope,'/');assert.equal(manifest.id,'/');
  for(const icon of manifest.icons){const b=readFileSync(new URL('../public'+icon.src,import.meta.url));assert.equal(b.subarray(1,4).toString(),'PNG');const size=Number(icon.sizes.split('x')[0]);assert.equal(b.readUInt32BE(16),size);assert.equal(b.readUInt32BE(20),size);}
});
function worker(fetchImpl){const handlers={},writes=[];const fallback=new Response('offline');const cache={match:async()=>fallback,open:async()=>({put:async(path)=>writes.push(path)}),keys:async()=>[]};vm.runInNewContext(readFileSync(new URL('../public/sw.js',import.meta.url),'utf8'),{self:{location:{origin:'https://game.test'},addEventListener:(event,fn)=>handlers[event]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{}}},caches:cache,fetch:fetchImpl,Request,Response,URL});return {handlers,writes};}
test('worker leaves APIs, mutations, auth and third-party requests untouched',()=>{
  const {handlers}=worker(()=>{throw Error('Unexpected fetch')});
  for(const [url,method,mode]of [['https://game.test/api/game','GET','cors'],['https://game.test/api/game','POST','cors'],['https://game.test/signin-with-chatgpt','GET','navigate'],['https://other.test/','GET','navigate']]){let intercepted=false;handlers.fetch({request:{url,method,mode},respondWith:()=>intercepted=true});assert.equal(intercepted,false,url);}
});
test('offline navigation gets fallback; online HTML is never written to cache',async()=>{
  for(const isOffline of [true,false]){const {handlers,writes}=worker(async()=>{if(isOffline)throw Error('Disconnected');return new Response('private page')});let result;handlers.fetch({request:{url:'https://game.test/?source=pwa',method:'GET',mode:'navigate'},respondWith:p=>result=p});assert.equal(await (await result).text(),isOffline?'offline':'private page');assert.deepEqual(writes,[]);}
});
