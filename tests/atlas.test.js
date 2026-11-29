import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context={};context.window=context;vm.createContext(context);
for(const file of ['world.js','life-events.js','story.js','arcs.js','joint-stories.js','endings.js','atlas.js'])vm.runInContext(fs.readFileSync(new URL(`../src/${file}`,import.meta.url),'utf8'),context);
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

test('the collection counts chapters, resident pairs, and only endings actually reached',()=>{
 storage.clear();const state=fresh();state.day=7;state.finished=true;
 state.arcFlags={hao:{1:{day:1,title:'第一段',choice:'聽見他',text:'他說出了心事。',success:true}}};
 state.jointFlags={'hao-yu':{day:3,title:'留給晚歸的人',first:'先聽',choice:'讓他們決定',outcome:'兩人會再談。',success:false,acted:false,people:['hao','yu']}};
 state.ending=context.LUMINA_ENDINGS.storyEnding(state);
 atlas.capture(state,store);
 const entries=atlas.read(store),progress=atlas.progress(entries);
 assert.deepEqual([progress.events.total,progress.arcs.seen,progress.arcs.total,progress.joints.seen,progress.joints.total,progress.endings.seen,progress.endings.total],[68,1,42,1,15,1,13]);
 assert.equal(entries.find(entry=>entry.kind==='ending').title,state.ending.title);
 atlas.clearHistory(state,store);
 assert.equal(atlas.progress(atlas.read(store)).endings.seen,1);
});
