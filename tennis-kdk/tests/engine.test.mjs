import {generate,example,validate} from '../public/engine.mjs';
import assert from 'node:assert/strict';
let e=example(),res=generate(e,{timeMs:20000,seed:21});console.log(res.status,res.attempts,res.needed,res.available);
assert.equal(res.status,'verified');assert.equal(res.matches.length,30);assert.equal(res.finals.length,3);assert.equal(validate(e,res.matches).ok,true);
assert.equal(validate(e,res.matches.slice(1)).ok,false);
let dup=structuredClone(e);dup.players[1].id=dup.players[0].id;assert.throws(()=>generate(dup),/중복/);
assert.throws(()=>generate({...e,games:4}),/슬롯/);
console.log('All tests passed.');
