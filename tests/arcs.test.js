import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function setup(){
 const context={};context.window=context;vm.createContext(context);
 vm.runInContext(fs.readFileSync(new URL('../src/arcs.js',import.meta.url),'utf8'),context);
 const state={day:1,scene:'cafe',events:[],eventSerial:0,npcMemory:{},links:[],principles:[],kindness:0,community:0};
 context.LUMINA_ARCS.ensureArc(state);
 return {state,api:context.LUMINA_ARCS,context};
}

test('all seven main chapters support every three-round choice combination and both outcomes',()=>{
 for(let chapter=1;chapter<=7;chapter++)for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++)for(const roll of [0,.999]){
  const {state,api}=setup();
  for(let day=1;day<chapter;day++){state.day=day;api.resolveArcChoice(state,'hao',0,0,1)}
  state.day=chapter;
  const before=state.events.length,kindness=state.kindness;
  assert.equal(api.haoConversation(state).turn,0);
  api.advanceHaoConversation(state,a,0);
  assert.equal(api.haoConversation(state).turn,1);
  assert.equal(state.events.length,before);
  assert.equal(state.kindness,kindness);
  api.advanceHaoConversation(state,b,1);
  const final=api.haoConversation(state);
  assert.equal(final.turn,2);
  assert.equal(final.history.length,2);
  assert.equal(final.choices.length,3);
  const expected=final.choices[c];
  const result=api.advanceHaoConversation(state,c,2,roll,1);
  assert.equal(result.complete,true);
  assert.equal(result.text,result.success?expected.warm:expected.rough);
  assert.equal(result.success,c<2&&roll===0);
  assert.equal(state.events.length,before+1);
  assert.equal(state.arcFlags.hao[chapter].turns.length,3);
  assert.equal(api.arcCount(state,'hao'),chapter);
  assert.equal(state.arcDrafts.hao,undefined);
  assert.throws(()=>api.advanceHaoConversation(state,c,2,roll,1));
 }
});

test('intermediate rounds do not draw random numbers and the final action awards kindness once',()=>{
 const {state,api,context}=setup();let rolls=0;
 context.LUMINA_RANDOM=()=>{rolls++;return 0};
 for(let day=1;day<=2;day++){state.day=day;api.resolveArcChoice(state,'hao',0,0,1)}
 state.day=3;
 api.advanceHaoConversation(state,0,0);
 api.advanceHaoConversation(state,0,1);
 assert.equal(rolls,0);
 assert.equal(state.kindness,0);
 api.advanceHaoConversation(state,0,2);
 assert.equal(rolls,2);
 assert.equal(state.kindness,1);
 assert.equal(state.links.filter(link=>link.from==='player').length,1);
 assert.equal(state.arcFlags.hao[3].turns.length,3);
});

test('invalid drafts and stale round submissions cannot skip dialogue or complete twice',()=>{
 for(const draft of [{chapter:1,day:1,choices:[0,9]},{chapter:1,day:1,choices:[0,0,0]},{chapter:7,day:1,choices:[0]},{chapter:1,day:2,choices:[0]}]){
  const {state,api}=setup();state.arcDrafts.hao=draft;
  assert.equal(api.haoConversation(state).turn,0);
  assert.equal(state.arcDrafts.hao,undefined);
 }
 const {state,api}=setup();
 assert.throws(()=>api.advanceHaoConversation(state,0,2));
 assert.throws(()=>api.advanceHaoConversation(state,-1,0));
 assert.throws(()=>api.advanceHaoConversation(state,1.5,0));
 api.advanceHaoConversation(state,0,0);
 assert.throws(()=>api.advanceHaoConversation(state,0,0));
 state.finished=true;
 assert.throws(()=>api.advanceHaoConversation(state,0,1));
 assert.equal(api.arcCount(state,'hao'),0);
});
