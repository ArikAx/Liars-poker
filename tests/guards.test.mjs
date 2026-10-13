import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sameOrigin,validCredentials} from '../lib/request-guards.ts';
test('mutations reject missing, spoofed and cross-site origins',()=>{
 for(const origin of [null,'https://evil.test','https://game.test.evil.test']){
  const headers=origin?{origin}:{};assert.equal(sameOrigin(new Request('https://game.test/api/game',{headers})),false);
 }
 assert.equal(sameOrigin(new Request('https://game.test/api/game',{headers:{origin:'https://game.test'}})),true);
});
test('account validation bounds passwords and validates email',()=>{
 assert(validCredentials({email:'player@example.com',password:'abcdefgh'}));
 for(const value of [null,{}, {email:'invalid',password:'abcdefgh'},{email:'player@example.com',password:'short'},{email:'player@example.com',password:'a'.repeat(129)}])assert.equal(validCredentials(value),false);
});
