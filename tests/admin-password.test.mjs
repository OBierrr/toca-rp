import {test} from 'node:test';
import assert from 'node:assert/strict';
import {askPassword} from '../scripts/admin-password.mjs';

test('admin password retries invalid input without exposing secrets and preserves valid input',async()=>{
 const valid='  senha válida de teste  ';
 const values=['','curta','z'.repeat(129),valid],warnings=[],prompts=[];
 const result=await askPassword(async prompt=>{prompts.push(prompt);return values.shift();},message=>warnings.push(message));
 assert.equal(result,valid);
 assert.equal(prompts.length,4);
 assert.equal(warnings.length,3);
 for(const message of warnings){assert.match(message,/12 a 128/);assert.ok(!message.includes('curta')&&!message.includes(valid)&&!message.includes('z'.repeat(129)));}
});

test('admin password accepts both limits and propagates interrupted terminal errors',async()=>{
 for(const length of [12,128])assert.equal(await askPassword(async()=>'x'.repeat(length)), 'x'.repeat(length));
 const error=Error('Terminal fechado');
 await assert.rejects(askPassword(async()=>{throw error;}),e=>e===error);
});
