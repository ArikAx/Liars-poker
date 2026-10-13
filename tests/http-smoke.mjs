import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
const port=3011,base=`http://127.0.0.1:${port}`;
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port',String(port)],{env:{...process.env,NEXT_PUBLIC_SUPABASE_URL:'https://test-project.supabase.co',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_test_placeholder',SUPABASE_SECRET_KEY:'sb_secret_test_placeholder'},stdio:['ignore','pipe','pipe']});
try{
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Server startup timed out')),15000);server.stdout.on('data',chunk=>{if(chunk.toString().includes('Ready')){clearTimeout(timer);resolve();}});server.on('exit',code=>{clearTimeout(timer);reject(Error('Server exited: '+code));});server.stderr.on('data',chunk=>{if(chunk.toString().includes('EADDRINUSE')){clearTimeout(timer);reject(Error('Port in use'));}});});
 for(const path of ['/','/login','/manifest.webmanifest','/icons/icon-192.png','/offline.html','/sw.js']){const r=await fetch(base+path);assert.equal(r.status,200,path);if(path==='/'){const html=await r.text();assert(html.includes('manifest.webmanifest'));assert(html.includes('use-credentials'));assert(!html.includes('signin-with-chatgpt'));}if(path==='/sw.js')assert(r.headers.get('cache-control').includes('no-store'));console.log('PASS',path);}
 const anon=await fetch(base+'/api/game',{headers:{'oai-authenticated-user-id':'forged-user'}});assert.equal(anon.status,401);assert((anon.headers.get('cache-control')||'').includes('no-store'));console.log('PASS forged identity header rejected');
 for(const path of ['/api/game','/api/auth']){const r=await fetch(base+path,{method:'POST',headers:{origin:'https://attacker.invalid','content-type':'application/json'},body:'{}'});assert.equal(r.status,403);console.log('PASS cross-origin POST rejected',path);}
 const unauth=await fetch(base+'/api/game',{method:'POST',headers:{origin:base,'content-type':'application/json'},body:JSON.stringify({type:'join',name:'forged',rev:0})});assert.equal(unauth.status,401);console.log('PASS anonymous game mutation rejected');
}finally{server.kill('SIGTERM');}
