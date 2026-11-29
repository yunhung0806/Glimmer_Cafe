import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context={};context.window=context;
vm.runInNewContext(fs.readFileSync(new URL('../src/endings.js',import.meta.url),'utf8'),context);
const endings=context.LUMINA_ENDINGS;
test('all thirteen ending families are reachable and distinct',()=>{
  const seen=new Set();for(const rule of endings.rules){const result=endings.storyEnding(endings.endingTestState(rule.id));assert.equal(result.id,rule.id);seen.add(result.title)}assert.equal(seen.size,13);
});
test('character epilogues reflect actual event outcomes',()=>{
  const success=endings.storyEnding({storyFlags:{rain:{success:true}}});
  const uncertain=endings.storyEnding({storyFlags:{rain:{success:false}}});
  assert.notEqual(success.epilogues[0],uncertain.epilogues[0]);
  const unfinished=endings.storyEnding({storyFlags:{rain:{success:true},'rain-after':{success:false}}});
  assert.match(unfinished.epilogues[0],/仍在練習/);
});
test('the letter ending names the player action, the changed resident, and the next person helped',()=>{
  const ending=endings.storyEnding(endings.endingTestState('letter'));
  assert.equal(ending.id,'letter');
  assert.match(ending.impact.join(' '),/借出自己的傘/);
  assert.match(ending.impact.join(' '),/許浩終於寄出那封信/);
  assert.match(ending.impact.join(' '),/雨柔/);
});
test('a failed attempt is remembered without claiming success',()=>{
  const ending=endings.storyEnding({events:[{id:'a',day:1,title:'一起整理錯題',choice:'陪子寧整理錯題',owner:'ning',success:false}],links:[{from:'player',to:'ning',origin:'a'}]});
  assert.match(ending.impact[0],/還需要時間/);
  assert.doesNotMatch(ending.impact[0],/看見自己能練習的下一步/);
});
test('only successful follow-ups count toward community endings',()=>{
  const failed=endings.storyEnding({storyFlags:{'rain-after':{success:false}}});
  assert.equal(failed.id,'dawn');
  assert.equal(failed.metrics.after,0);
  assert.equal(endings.storyEnding(endings.endingTestState('commons')).metrics.after,4);
});
test('main follow-ups outrank propagated NPC actions in the impact review',()=>{
  const events=Array.from({length:4},(_,i)=>({id:`n${i}`,day:i+1,title:'一起整理錯題',choice:'陪子寧整理錯題',owner:'ning',success:true}));
  events.push({id:'follow',day:5,title:'雨後的回信',choice:'陪他確認想說的話',owner:'hao',success:true});
  const links=events.map(e=>({from:e.owner,to:'an',origin:e.id}));
  const impact=endings.storyEnding({events,links}).impact;
  assert.match(impact.join(' '),/雨後的回信/);
  assert.ok(impact.filter(line=>line.includes('一起整理錯題')).length<=3);
});
test('the gathering mode and earned trust can affect the main ending',()=>{
 const arcFlags=Object.fromEntries(['hao','ning','yu'].map(id=>[id,{1:{day:1,title:'第一段',choice:'留下',success:false}}]));
 const prepared={hao:{choice:0,day:3},ning:{choice:0,day:3},yu:{choice:0,day:3},an:{choice:0,day:3}};
 const publicResult=endings.storyEnding({arcFlags,weekProjects:prepared,gathering:{choice:0,lines:['公開相聚']}});
 assert.equal(publicResult.id,'friends');
 const quietResult=endings.storyEnding({npcActionFlags:{'confidence-hao':{day:1},'confidence-ning':{day:1},'confidence-yu':{day:1}},gathering:{choice:1,lines:['安靜相聚']}});
 assert.equal(quietResult.id,'ripple');
 assert.equal(endings.storyEnding({npcActionFlags:{'confidence-hao':{day:1}}}).id,'dawn');
});
test('a successful park gathering never claims the old bench was repaired',()=>{
 const result=endings.storyEnding({storyFlags:{bench:{success:false},'bench-after':{success:true}}});
 assert.equal(result.id,'garden');
 assert.doesNotMatch(`${result.text}\n${result.epilogues.join('\n')}`,/修好的長椅|修好[的了]長椅/);
});
test('unfinished first acts keep their unresolved follow-ups out of the epilogue',()=>{
 const ending=endings.storyEnding({storyFlags:{bench:{success:true},neighbors:{success:true}}});
 assert.match(ending.epilogues.join(' '),/小聚還沒有發生/);
 assert.match(ending.epilogues.join(' '),/等待第一張回覆/);
 assert.doesNotMatch(ending.epilogues.join(' '),/重新迎來居民|店成了居民願意開口的地方/);
});
