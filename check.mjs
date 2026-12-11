import {test} from 'node:test';
import assert from 'node:assert/strict';
import {app, cleanedCsv, normalize, parseCsv} from './app.mjs';

test(app.title, () => app.check());

test('quoted headers and values work with a UTF-8 byte-order mark', () => {
  const raw = parseCsv('\uFEFF"State","SNAP","Fruit"\r\n"NC","Y","N"\r\n');
  assert.deepEqual(raw,[{state:'NC',snap:'Y',fruit:'N'}]);
  assert.equal(normalize(raw).data[0].Division,'South Atlantic');
});

test('a malformed quoted row or duplicate header cannot be imported', () =>{
  assert.throws(()=>parseCsv('State,STATE\nNC,NC'),RangeError);
  assert.throws(()=>parseCsv('State,SNAP\n"NC,Y'),RangeError);
});

test('cleaned CSV preserves explicit negatives and marks incomplete groups unknown',()=>{
 const {data}=normalize(parseCsv('State,Fruit,Plants,Flowers,Crafts,Soap\nNC,Y,N,N,,\nSC,,Y,,Y,N'));
 const exported=parseCsv(cleanedCsv(data));
 assert.deepEqual(exported,[{state:'NC',division:'South Atlantic',nutrition:'?',food:'Y',plants:'N',crafts:'?'},
   {state:'SC',division:'South Atlantic',nutrition:'?',food:'?',plants:'Y',crafts:'Y'}]);
});
