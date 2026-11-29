import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context={};context.window=context;
for(const file of ['world.js','arcs.js','story.js','endings.js'])vm.runInNewContext(fs.readFileSync(new URL(`../src/${file}`,import.meta.url),'utf8'),context);
const arcs=context.LUMINA_ARCS,story=context.LUMINA_STORY,endings=context.LUMINA_ENDINGS;
const fresh=()=>({day:1,scene:'cafe',energy:100,events:[],eventSerial:0,npcMemory:{},kindness:0,principles:[],links:[],community:0,met:[]});

test('six residents have seven playable authored chapters',()=>{
  assert.equal(Object.keys(arcs.definitions).length,6);
  for(const [id,definition] of Object.entries(arcs.definitions)){
    assert.equal(definition.chapters.length,7,id);
    for(const [index,chapter] of definition.chapters.entries()){
      assert.equal(chapter.day,index+1);
      assert.equal(chapter.choices.length,3);
      assert.ok(chapter.choices.every(choice=>choice.label&&choice.warm&&choice.rough));
    }
  }
});

test('uninitialized resident records are created, saved, and guarded against duplicate choices',()=>{
  const state=fresh();
  const result=arcs.resolveArcChoice(state,'hao',0,.1,.9);
  assert.equal(result.title,'扣在桌上的手機');
  assert.equal(state.arcFlags.hao[1].choice,arcs.definitions.hao.chapters[0].choices[0].label);
  assert.equal(state.arcToday.hao,1);
  assert.equal(state.npcMemory.hao[0].arc,true);
  assert.equal(state.events[0].arc,true);
  assert.equal(arcs.arcStatus(state,'hao'),'done-today');
  assert.throws(()=>arcs.resolveArcChoice(state,'hao',1,.1,.9));
  state.day=2;
  assert.equal(arcs.arcStatus(state,'hao'),'ready');
  assert.match(arcs.arcLead(state,'hao'),/下班後第一個念頭/);
});

test('previous day choice and outcome change the following dialogue and chapter',()=>{
  const helped=fresh(),left=fresh();
  for(const state of [helped,left])state.day=3;
  arcs.resolveArcChoice(helped,'hao',0,.1,.9);
  arcs.resolveArcChoice(left,'hao',2,.1,.9);
  helped.day=4;left.day=4;
  assert.notEqual(arcs.arcLead(helped,'hao'),arcs.arcLead(left,'hao'));
  assert.match(arcs.arcFor(helped,'hao').text,/真的去了河堤/);
  assert.match(arcs.arcFor(left,'hao').text,/沒能空出完整夜晚/);
  assert.equal(arcs.arcLatest(helped,'hao').day,3);
});

test('a setback is remembered distinctly from progress on the next day',()=>{
  const progress=fresh(),setback=fresh();
  arcs.resolveArcChoice(progress,'ning',0,.1,.9);
  arcs.resolveArcChoice(setback,'ning',0,.99,.9);
  progress.day=2;setback.day=2;
  assert.notEqual(arcs.arcLead(progress,'ning'),arcs.arcLead(setback,'ning'));
  assert.match(arcs.arcLead(setback,'ning'),/明天再看剩下的/);
});

test('arc choices keep the separate scene event available',()=>{
  const state=fresh();
  assert.equal(story.storyOffer(state,'cafe').id,'rain');
  arcs.resolveArcChoice(state,'hao',0,.1,.9);
  assert.equal(story.storyOffer(state,'cafe').id,'rain');
});

test('old and malformed saves initialize and validate arc records',()=>{
  const old=fresh();
  arcs.restoreArc(old);
  assert.equal(arcs.arcStatus(old,'mei'),'ready');
  const saved=fresh();arcs.resolveArcChoice(saved,'mei',0,.1,.9);
  const reloaded=JSON.parse(JSON.stringify(saved));
  reloaded.arcFlags.hao=[];reloaded.arcFlags.mei[2]={day:2,choice:'made up',success:true};
  reloaded.arcToday={mei:7};
  arcs.restoreArc(reloaded);
  assert.equal(reloaded.arcFlags.mei[1].outcome,saved.arcFlags.mei[1].outcome);
  assert.equal(reloaded.arcFlags.mei[2],undefined);
  assert.equal(reloaded.arcToday.mei,1);
  assert.equal(arcs.arcStatus(reloaded,'hao'),'ready');
});

test('recorded choices affect ending summary, resident epilogue, and ending family',()=>{
  const state=fresh();
  for(const [i,id] of ['hao','ning','yu','an'].entries()){
    state.day=1;arcs.resolveArcChoice(state,id,0,.1,.9);
    state.day=2;arcs.resolveArcChoice(state,id,0,.1,.9);
  }
  const ending=endings.storyEnding(state);
  assert.equal(ending.metrics.arcPeople,4);
  assert.equal(ending.metrics.arcSuccess,8);
  assert.equal(ending.id,'friends');
  assert.match(ending.text,/8 段故事/);
  assert.ok(ending.epilogues.some(line=>line.includes('許浩')));
  assert.match(ending.impact.join(' '),/選擇「/);
});
