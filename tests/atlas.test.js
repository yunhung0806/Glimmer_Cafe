import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context={};context.window=context;vm.createContext(context);
for(const file of ['world.js','life-events.js','story.js','atlas.js'])vm.runInContext(fs.readFileSync(new URL(`../src/${file}`,import.meta.url),'utf8'),context);
const atlas=context.LUMINA_ATLAS,story=context.LUMINA_STORY;
const storage=new Map(),store={getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value)};
const fresh=()=>({day:1,scene:'cafe',energy:100,events:[],eventSerial:0,kindness:0,principles:[],links:[],community:0});

test('the atlas keeps distinct read branches across fresh seven-day saves',()=>{
 storage.clear();const first=fresh();story.resolveStoryChoice(first,'rain',0,.1,.9);
 atlas.capture(first,store);
 assert.equal(atlas.read(store).filter(entry=>entry.id==='rain').length,1);
 const second=fresh();story.resolveStoryChoice(second,'rain',2,.1,.9);
 atlas.capture(second,store);
 const branches=atlas.read(store).filter(entry=>entry.id==='rain');
 assert.equal(branches.length,2);assert.notEqual(branches[0].choice,branches[1].choice);
 atlas.capture(second,store);assert.equal(atlas.read(store).filter(entry=>entry.id==='rain').length,2);
 assert.equal(atlas.progress(atlas.read(store)).seen,1);
 assert.equal(atlas.progress(atlas.read(store)).total,68);
});

test('invalid atlas storage is ignored without changing the current game',()=>{
 storage.set(atlas.key,'{');assert.equal(atlas.read(store).length,0);
 storage.set(atlas.key,JSON.stringify([{id:1,title:'bad',choice:'x'},{id:'rain',title:'雨天借傘',choice:'借傘',day:99,success:true}]));
 assert.equal(atlas.read(store).length,1);assert.equal(atlas.read(store)[0].day,7);
});
test('the atlas retains more than 500 read branches and distinct observed outcomes',()=>{
 storage.clear();
 const earlier=Array.from({length:501},(_,index)=>({id:'rain',title:'雨天借傘',scene:'cafe',owner:'hao',choice:`選擇 ${index}`,outcome:`結果 ${index}`,success:true,day:1,kind:'event'}));
 storage.set(atlas.key,JSON.stringify(earlier));
 assert.equal(atlas.read(store).length,501);
 storage.clear();
 const first=fresh();story.resolveStoryChoice(first,'rain',0,.1,.9);first.events[0].outcome='第一次的結果';atlas.capture(first,store);
 const second=fresh();story.resolveStoryChoice(second,'rain',0,.1,.9);second.events[0].outcome='另一次的結果';atlas.capture(second,store);
 assert.equal(atlas.read(store).filter(entry=>entry.id==='rain').length,2);
});
