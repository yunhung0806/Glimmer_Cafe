import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../game.js',import.meta.url),'utf8');
const scheduleFunction=source.match(/function residentSchedule\([^)]*\)\{[^\n]+\}/)?.[0];
test('each resident has one location during the day and at evening meetups',()=>{
 assert.ok(scheduleFunction);
 const schedule=vm.runInNewContext(`${scheduleFunction};residentSchedule`);
 for(let day=1;day<=7;day++){
  const positions=schedule(day);
  assert.equal(Object.keys(positions).length,6);
  assert.equal(Object.values(positions).filter(scene=>scene==='cafe').length,day===7?6:2);
   for(const scene of ['school','bakery','shop','park','town'])assert.ok(Object.values(positions).filter(place=>place===scene).length<=1);
   assert.equal(positions.gran,day===7?'cafe':'town');
  assert.equal(Object.keys(positions).length,new Set(Object.keys(positions)).size);
  const evening=schedule(day,18);
  assert.equal(Object.keys(evening).length,6);
  assert.equal(Object.values(evening).filter(scene=>scene==='cafe').length,day>=3?6:2);
  assert.equal(evening.gran,day>=3?'cafe':'town');
 }
});
