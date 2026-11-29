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

test('an incoming resident action changes the middle choice and leaves a saved consequence for all six',()=>{
 for(const id of ['hao','ning','yu','an','mei','gran']){
  const {state,api}=setup(),from=id==='hao'?'ning':'hao';state.day=2;
  state.events.push({id:'neighbor-act',day:1,title:'一起照顧街角',owner:from});
  state.links.push({id:'neighbor-link',origin:'neighbor-act',from,to:id});
  assert.match(api.residentConversation(state,id).text,/一起照顧街角/);
  api.advanceResidentConversation(state,id,0,0);
  const middle=api.residentConversation(state,id);
  assert.notEqual(middle.choices[0].label,api.definitions[id].chapters[0].title);
  assert.match(middle.choices[0].label,/陪|問|整理|核對|分享/);
  const loaded=JSON.parse(JSON.stringify(state));api.ensureArc(loaded);
  assert.equal(api.residentConversation(loaded,id).choices[0].label,middle.choices[0].label);
  api.advanceResidentConversation(loaded,id,0,1);api.advanceResidentConversation(loaded,id,0,2,0,1);
  assert.ok(loaded.arcFlags[id][2].crossImpact);
  assert.match(loaded.arcFlags[id][2].turns[1].reply,/一起照顧街角/);
  assert.match(loaded.events.find(event=>event.owner===id&&event.arc).arcOutcome,/。/);
 }
});

test('a conversation without an incoming action keeps its saved middle choices',()=>{
 const {state,api}=setup();state.day=2;api.advanceResidentConversation(state,'ning',0,0);
 const original=api.residentConversation(state,'ning').choices[0].label;
 state.events.push({id:'late',day:1,title:'新消息',owner:'hao'});state.links.push({id:'link',origin:'late',from:'hao',to:'ning'});
 assert.equal(api.residentConversation(state,'ning').choices[0].label,original);
});

test('a draft saved before cross-story support retains its original middle response',()=>{
 const {state,api}=setup();state.day=2;state.arcDrafts.ning={chapter:1,day:2,choices:[0,0]};
 state.events.push({id:'older',day:1,title:'街角幫忙',owner:'hao'});state.links.push({id:'link',origin:'older',from:'hao',to:'ning'});
 const view=api.residentConversation(state,'ning');
 assert.equal(view.turn,2);assert.doesNotMatch(view.history[1].reply,/街角幫忙/);
});

test('the resident may hear a neighbor and still decline a concrete follow-through',()=>{
 const {state,api}=setup();state.day=2;state.events.push({id:'neighbor',day:1,title:'街角幫忙',owner:'hao'});state.links.push({id:'link',origin:'neighbor',from:'hao',to:'ning'});
 api.advanceResidentConversation(state,'ning',0,0);api.advanceResidentConversation(state,'ning',0,1);api.advanceResidentConversation(state,'ning',2,2,0,1);
 assert.equal(state.arcFlags.ning[2].crossImpact,undefined);
});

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

test('all six residents have seven authored chapters and initialized records',()=>{
 const {state,api}=setup();
 assert.equal(Object.keys(api.definitions).length,6);
 for(const [id,definition] of Object.entries(api.definitions)){
  assert.equal(definition.chapters.length,7,id);
  assert.ok(state.arcFlags[id]);
  assert.equal(api.arcStatus(state,id),'ready');
  assert.ok(definition.chapters.every(chapter=>chapter.choices.length===3));
 }
});

test('saved choices change the following dialogue and cannot be chosen twice',()=>{
 const {state,api}=setup();
 const result=api.resolveArcChoice(state,'an',0,0,1);
 assert.equal(state.arcFlags.an[1].text,result.text);
 assert.equal(state.events[0].arcOutcome,result.text);
 assert.equal(api.arcStatus(state,'an'),'done-today');
 assert.throws(()=>api.resolveArcChoice(state,'an',1,0,1));
 state.day=2;
 assert.match(api.arcLead(state,'an'),/鬆動的木板/);
 assert.match(api.arcFor(state,'an').text,/先安全，再談好看/);
 const reloaded=JSON.parse(JSON.stringify(state));
 api.ensureArc(reloaded);
 assert.equal(api.arcLatest(reloaded,'an').choice,state.arcFlags.an[1].choice);
});

test('broken resident records are repaired without losing valid choices',()=>{
 const {state,api}=setup();
 api.resolveArcChoice(state,'mei',0,0,1);
 state.arcFlags.hao=[];
 state.arcFlags.mei[2]={day:2,title:'虛構章節',choice:'虛構選項',success:'yes'};
 state.arcToday.mei=7;
 api.ensureArc(state);
 assert.equal(state.arcFlags.mei[2],undefined);
 assert.equal(state.arcToday.mei,1);
 assert.equal(api.arcStatus(state,'hao'),'ready');
});

test('five residents keep two draft rounds and resolve each authored chapter only at the closing choice',()=>{
 for(const id of ['ning','yu','an','mei','gran'])for(let day=1;day<=7;day++){
  const {state,api}=setup();
  for(let earlier=1;earlier<day;earlier++){state.day=earlier;api.resolveArcChoice(state,id,0,0,1)}
  state.day=day;
  const before=state.events.length,kindness=state.kindness;
  const opening=api.residentConversation(state,id);
  assert.equal(opening.chapter,day);
  assert.equal(opening.choices.length,3);
  api.advanceResidentConversation(state,id,1,0);
  assert.equal(state.events.length,before);
  assert.equal(state.kindness,kindness);
  const reloaded=JSON.parse(JSON.stringify(state));api.ensureArc(reloaded);
  assert.equal(api.residentConversation(reloaded,id).turn,1);
  api.advanceResidentConversation(reloaded,id,2,1);
  assert.equal(api.residentConversation(reloaded,id).turn,2);
  assert.equal(reloaded.events.length,before);
  const result=api.advanceResidentConversation(reloaded,id,0,2,0,1);
  assert.equal(result.complete,true);
  assert.equal(api.arcCount(reloaded,id),day);
  assert.equal(reloaded.events.length,before+1);
  assert.equal(reloaded.arcFlags[id][day].turns.length,3);
  assert.equal(reloaded.arcFlags[id][day].finalIndex,0);
  assert.equal(reloaded.arcDrafts[id],undefined);
  assert.throws(()=>api.advanceResidentConversation(reloaded,id,0,2));
 }
});

test('each closing choice changes the next spoken reply for all five resident stories',()=>{
 for(const id of ['ning','yu','an','mei','gran'])for(let day=1;day<7;day++){
  const replies=[];
  for(let finalIndex=0;finalIndex<3;finalIndex++){
   const {state,api}=setup();
   for(let earlier=1;earlier<day;earlier++){state.day=earlier;api.resolveArcChoice(state,id,0,0,1)}
   state.day=day;
   api.advanceResidentConversation(state,id,0,0);
   api.advanceResidentConversation(state,id,0,1);
   api.advanceResidentConversation(state,id,finalIndex,2,.999,1);
   state.day=day+1;
   api.advanceResidentConversation(state,id,0,0);
   const reply=api.residentConversation(state,id).history[0].reply;
   assert.ok(reply.length>30,`${id} day ${day}`);
   replies.push(reply);
  }
  assert.equal(new Set(replies).size,3,`${id} day ${day+1}`);
 }
});
