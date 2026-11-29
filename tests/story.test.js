import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context={};context.window=context;
for(const file of ['world.js','life-events.js','story.js','npc-actions.js','week.js','endings.js'])vm.runInNewContext(fs.readFileSync(new URL(`../src/${file}`,import.meta.url),'utf8'),context);
const story=context.LUMINA_STORY;
const fresh=()=>({day:1,scene:'cafe',energy:100,events:[],eventSerial:0,kindness:0,principles:[],links:[],community:0});
test('the route outlook distinguishes today, tomorrow, flexible follow-ups, and expired stories',()=>{
 const state=fresh();
 const skipped=fresh();skipped.day=3;
 assert.equal(story.storyOutlook(skipped).missed.some(event=>event.id==='rain'),true);
 assert.equal(story.storyOutlook(skipped).missed.some(event=>event.id==='rain-after'),false);
 assert.equal(story.storyOutlook(state).today.some(event=>event.id==='rain'),true);
 assert.equal(story.storyOutlook(state).tomorrow.find(event=>event.id==='rain-after').unlockBy,'rain');
 story.resolveStoryChoice(state,'rain',2,.1,.9);
 state.day=2;
 assert.equal(story.storyOutlook(state).today.some(event=>event.id==='rain-after'),true);
 state.day=3;
 assert.equal(story.storyOutlook(state).pending.some(event=>event.id==='rain-after'),false);
 assert.equal(story.storyOutlook(state).missed.some(event=>event.id==='rain-after'),true);
 state.day=1;story.resolveStoryChoice(state,'life-26',2,.1,.9);state.day=2;
 assert.equal(story.storyOutlook(state).pending.some(event=>event.id==='life-26-after'),true);
});
test('completed NPC event stays completed and unlocks a later follow-up',()=>{
  const state=fresh();assert.equal(story.storyOffer(state,'cafe').id,'rain');
  story.resolveStoryChoice(state,'rain',0,.1,.1);
  assert.equal(state.npcMemory.hao[0].eventId,'rain');
  assert.match(story.npcStoryLine(state,'hao','原本台詞'),/謝謝你陪我走過那段路/);
  assert.ok(story.storyOffer(state,'cafe')&&!/^rain/.test(story.storyOffer(state,'cafe').id));
  state.day=2;assert.equal(story.storyOffer(state,'cafe').id,'rain-after');
  story.resolveStoryChoice(state,'rain-after',0,.1,.1);
  assert.ok(story.storyOffer(state,'cafe')&&!/^rain/.test(story.storyOffer(state,'cafe').id));
  assert.throws(()=>story.resolveStoryChoice(state,'rain',0,.1,.1));
});
test('a scripted NPC help leaves the scheduled scene story available',()=>{
  const state=fresh();
  assert.equal(story.storyOffer(state,'cafe').id,'rain');
  context.LUMINA_NPC_ACTIONS.resolveNpcAction(state,'hao','help',.1,.1);
  assert.equal(story.storyOffer(state,'cafe').id,'rain');
  story.resolveStoryChoice(state,'rain',0,.1,.1);
  assert.ok(state.events.some(e=>e.title==='聽見疲憊'&&e.npcAction));
  assert.ok(state.events.some(e=>e.title==='雨天借傘'&&!e.npcAction));
});
test('all authored life situations have choices and later outcomes',()=>{
  const definitions=story.storyDefinitions(),generic=Object.keys(definitions).filter(id=>id.startsWith('life-')&&!id.endsWith('-after'));
  assert.equal(generic.length,29);
  for(const id of generic){assert.equal(definitions[id].choices.length,3);assert.ok(definitions[`${id}-after`])}
});
test('every authored follow-up names the saved choice and its real result',()=>{
 const definitions=story.storyDefinitions(),roots=Object.values(definitions).filter(event=>!event.after&&definitions[`${event.id}-after`]);
 assert.equal(roots.length,34);
 for(const root of roots)for(const [choice,roll] of [[0,.1],[1,.9],[2,.1]]){
  const state=fresh();state.scene=root.scene;state.day=root.day??1;
  story.resolveStoryChoice(state,root.id,choice,roll,.9);
  const record=state.events.find(event=>event.title===root.title&&event.choice===root.choices[choice][0]);
  state.day=definitions[root.id+'-after'].day??state.day+1;
  const next=story.storyEvent(state,`${root.id}-after`).description;
  assert.ok(next.includes(root.choices[choice][0]),`${root.id} should remember choice ${choice}`);
  if(record.outcome)assert.ok(next.includes(record.outcome),`${root.id} should remember the actual result`);
 }
});
test('resolving a selected scene story leaves other eligible events',()=>{
 const state=fresh(),all=story.storyCandidates(state,'cafe',['hao']);
 assert.ok(all.some(event=>event.id==='rain'));
 assert.ok(all.some(event=>event.id==='life-26'));
 story.selectStoryOffer(state,'cafe','life-26',['hao']);
 assert.equal(story.storyOffer(state,'cafe',['hao']).id,'life-26');
 assert.throws(()=>story.selectStoryOffer(state,'park','rain',['an']));
 story.resolveStoryChoice(state,'life-26',2,.1,.9);
 assert.ok(story.storyCandidates(state,'cafe',['hao']).some(event=>event.id==='rain'));
 assert.ok(!story.storyCandidates(state,'cafe',['hao']).some(event=>event.id==='life-26'||event.id==='life-26-after'));
 state.day=2;
 assert.ok(story.storyCandidates(state,'cafe',['hao']).some(event=>event.id==='life-26-after'));
});
test('free dialogue can refer back to the remembered event',()=>{
  const state=fresh();story.resolveStoryChoice(state,'rain',1,.9,.9);
  assert.match(story.npcRememberedReply(state,'hao','上次之後你還好嗎？','一般回覆'),/那封信還在我口袋裡/);
  state.day=2;assert.match(story.storyEvent(state,'rain-after').description,/未寄出的信/);
});
test('rain and letter tell a complete story when both actions succeed',()=>{
  const state=fresh();
  const rain=story.resolveStoryChoice(state,'rain',0,.1,.9);
  assert.match(rain.text,/陪他走過積水的街角/);
  assert.match(story.npcStoryLine(state,'hao','原本台詞'),/還想再想想要怎麼寫/);
  state.day=2;
  assert.match(story.storyEvent(state,'rain-after').description,/終於把信寫完/);
  const letter=story.resolveStoryChoice(state,'rain-after',0,.1,.9);
  assert.match(letter.text,/親手把信投入郵筒/);
  assert.match(story.npcStoryLine(state,'hao','原本台詞'),/信已經寄出去了/);
  assert.equal(state.storyFlags['rain-after'].success,true);
});
test('rain letter stays unsent after an unsuccessful attempt or a personal decision',()=>{
  const state=fresh();
  const rain=story.resolveStoryChoice(state,'rain',1,.9,.9);
  assert.match(rain.text,/信仍留在他的口袋裡/);
  state.day=2;
  assert.match(story.storyEvent(state,'rain-after').description,/未寄出的信/);
  const letter=story.resolveStoryChoice(state,'rain-after',1,.9,.9);
  assert.match(letter.text,/把信還給他/);
  assert.doesNotMatch(story.npcStoryLine(state,'hao','原本台詞'),/信已經寄出去了/);
  assert.equal(state.storyFlags['rain-after'].success,false);
  const other=fresh();
  story.resolveStoryChoice(other,'rain',2,.1,.1);
  other.day=2;
  assert.match(story.storyEvent(other,'rain-after').description,/許浩一個人在雨中離開/);
  assert.match(story.resolveStoryChoice(other,'rain-after',2,.1,.1).text,/自己走到郵筒/);
  assert.equal(other.kindness,0);
});
test('grocery dispute changes the next scene, Mei dialogue, and the notice board outcome',()=>{
  const state=fresh();state.scene='shop';state.day=4;
  assert.equal(story.storyOffer(state,'shop',['mei']).id,'neighbors');
  const dispute=story.resolveStoryChoice(state,'neighbors',0,.1,.9);
  assert.match(dispute.text,/輪流預留的辦法/);
  assert.match(story.npcStoryLine(state,'mei','原本台詞'),/聽完每個人的話/);
  state.day=5;
  assert.equal(story.storyOffer(state,'shop',['mei']).id,'neighbors-after');
  assert.match(story.storyEvent(state,'neighbors-after').description,/變成了對話/);
  const board=story.resolveStoryChoice(state,'neighbors-after',0,.1,.9);
  assert.match(board.text,/我可以/);
  assert.match(story.npcStoryLine(state,'mei','原本台詞'),/留言板上又多了一張便條/);
  assert.equal(state.storyFlags['neighbors-after'].success,true);
});
test('grocery story remembers when the player leaves the dispute to Mei',()=>{
  const state=fresh();state.scene='shop';state.day=4;
  const dispute=story.resolveStoryChoice(state,'neighbors',2,.1,.9);
  assert.match(dispute.text,/一個能開口的地方/);
  assert.equal(state.kindness,0);
  state.day=5;
  assert.match(story.storyEvent(state,'neighbors-after').description,/美玲獨自處理爭執/);
  const board=story.resolveStoryChoice(state,'neighbors-after',2,.1,.9);
  assert.match(board.text,/找到願意寫第一張便條的人/);
  assert.equal(state.storyFlags['neighbors-after'].success,false);
});
test('Ning exam and answer have authored success, setback, and personal paths',()=>{
  const state=fresh();state.scene='school';state.day=2;
  const exam=story.resolveStoryChoice(state,'exam',0,.1,.9);
  assert.match(exam.text,/紅字也能告訴我下一步/);
  assert.match(story.npcStoryLine(state,'ning','原本台詞'),/先改一題/);
  state.day=3;
  assert.match(story.storyEvent(state,'exam-after').description,/錯題當成線索/);
  const answer=story.resolveStoryChoice(state,'exam-after',0,.1,.9);
  assert.match(answer.text,/下一位害怕的人/);
  assert.match(story.npcRememberedReply(state,'ning','上次之後呢？','原本回覆'),/共用筆記/);
  const setback=fresh();setback.scene='school';setback.day=2;
  assert.match(story.resolveStoryChoice(setback,'exam',1,.9,.9).text,/怕同學的眼光/);
  setback.day=3;
  assert.match(story.storyEvent(setback,'exam-after').description,/沒能看完考卷/);
  const personal=fresh();personal.scene='school';personal.day=2;
  story.resolveStoryChoice(personal,'exam',2,.1,.1);
  personal.day=3;
  assert.match(story.storyEvent(personal,'exam-after').description,/留給子寧一點空間/);
  assert.match(story.resolveStoryChoice(personal,'exam-after',2,.1,.1).text,/準備好了/);
  assert.equal(personal.kindness,0);
});
test('park bench follow-up respects repair, delay, and An choosing maintenance',()=>{
  const repaired=fresh();repaired.scene='park';repaired.day=3;
  assert.match(story.resolveStoryChoice(repaired,'bench',0,.1,.9).text,/換好鬆動的木板/);
  repaired.day=4;
  assert.match(story.storyEvent(repaired,'bench-after').description,/長椅已經固定好/);
  assert.match(story.resolveStoryChoice(repaired,'bench-after',0,.1,.9).text,/每週巡看長椅/);
  assert.match(story.npcRememberedReply(repaired,'an','上次之後呢？','一般回覆'),/小聚真好/);
  const delayed=fresh();delayed.scene='park';delayed.day=3;
  assert.match(story.resolveStoryChoice(delayed,'bench',0,.9,.9).text,/木板內側還有裂痕/);
  delayed.day=4;
  assert.match(story.storyEvent(delayed,'bench-after').description,/仍有裂痕/);
  assert.match(story.resolveStoryChoice(delayed,'bench-after',1,.9,.9).text,/沒能在天黑前送到/);
  const waiting=fresh();waiting.scene='park';waiting.day=3;
  story.resolveStoryChoice(waiting,'bench',2,.1,.1);
  waiting.day=4;
  assert.match(story.storyEvent(waiting,'bench-after').description,/維修人員/);
  assert.match(story.resolveStoryChoice(waiting,'bench-after',2,.1,.1).text,/值日簿留下一句/);
  assert.equal(waiting.kindness,0);
});
test('an event is only offered when its owner is present',()=>{
  const state=fresh();state.day=2;state.scene='school';
  assert.equal(story.storyOffer(state,'school',[]),null);
  assert.equal(story.storyOffer(state,'school',['ning']).id,'exam');
});
test('legacy choice records migrate for every authored story',()=>{
  const state=fresh();state.choiceSeen=['1-exam'];state.events=[{day:1,title:'考卷上的紅字',choice:'陪她找出不懂的題目',success:true}];
  story.ensureStory(state);
  assert.ok(state.storyFlags.exam);assert.equal(state.storyFlags.exam.owner,'ning');
});
test('all six residents have distinct three-clue memories and the same dialogue entry',()=>{
 const memories=context.LUMINA_MEMORIES,ids=['ning','yu','hao','an','mei','gran'];
 assert.equal(Object.keys(memories).length,6);
 assert.equal(new Set(ids.map(id=>memories[id].title)).size,6);
 for(const id of ids){assert.equal(memories[id].clues.length,3);assert.equal(context.LUMINA_NPC_ACTIONS.npcActionPrompts(fresh(),id)[2].id,'memory');assert.equal(context.LUMINA_NPC_ACTIONS.matchNpcAction(fresh(),id,'我想聽你的過去'),'memory')}
});
test('six life events have authored choices, outcomes, and different next-day premises',()=>{
 const titles=['歸還錢包','遺失筆記','迷路小孩','生日訂單','受傷小鳥','客人失眠'];
 for(const title of titles){const root=Object.values(story.storyDefinitions()).find(event=>event.title===title),state=fresh();state.scene=root.scene;state.day=root.day??1;
  assert.ok(root.outcomes);assert.equal(root.choices.length,3);assert.match(root.description,/。/);
  const first=story.resolveStoryChoice(state,root.id,0,.1,.9);assert.match(first.text,new RegExp(root.outcomes[0][0].slice(0,4)));
  assert.match(story.npcStoryRecap(state,root.owner,'居民').narration,new RegExp(root.outcomes[0][0].slice(0,4)));
  assert.doesNotMatch(story.npcRememberedReply(state,root.owner,'上次之後呢？','原本回覆'),/你當時選擇/);
  const followup=story.storyDefinitions()[root.id+'-after'];state.day=followup.day??state.day+1;const after=story.storyEvent(state,followup.id);assert.ok(after.outcomes);assert.notEqual(after.description,story.storyDefinitions()[`${root.id}-after`].description);
  assert.match(story.resolveStoryChoice(state,after.id,0,.1,.9).text,new RegExp(after.outcomes[0][0].slice(0,4)));
  const delayed=fresh();delayed.scene=root.scene;delayed.day=root.day??1;assert.match(story.resolveStoryChoice(delayed,root.id,0,.99,.9).text,new RegExp(root.outcomes[0][1].slice(0,4)));delayed.day=state.day;assert.notEqual(story.storyEvent(delayed,after.id).description,after.description);
  const personal=fresh();personal.scene=root.scene;personal.day=root.day??1;assert.match(story.resolveStoryChoice(personal,root.id,2,.1,.9).text,new RegExp(root.outcomes[2][0].slice(0,4)));personal.day=state.day;assert.notEqual(story.storyEvent(personal,after.id).description,after.description);
 }
});
test('a propagated action changes the recipient next day and is preserved at the gathering',()=>{
 const state=fresh();story.resolveStoryChoice(state,'rain',0,.1,.1);
 const link=state.links.find(item=>item.from==='hao');assert.ok(link);
 assert.equal(story.townRippleLine(state,link.to),'');
 state.day=2;state.scene={ning:'school',yu:'bakery',an:'park',mei:'shop',hao:'cafe',gran:'town'}[link.to];
 const line=story.townRippleLine(state,link.to);assert.match(line,/雨天借傘/);assert.match(line,/我/);
 assert.match(story.storyOffer(state,state.scene,[link.to]).description,/雨天借傘/);
 assert.match(context.LUMINA_NPC_ACTIONS.resolveNpcAction(state,link.to,'checkin').narration,/雨天借傘/);
 state.day=7;assert.match(context.LUMINA_WEEK.gatheringLines(state).join(' '),/雨天借傘/);
 assert.match(context.LUMINA_ENDINGS.storyEnding(state).epilogues.join(' '),/雨天借傘/);
});
test('all 29 ordinary situations have distinct authored beginnings and follow-ups',()=>{
 const definitions=story.storyDefinitions(),ordinary=Object.values(definitions).filter(event=>/^life-\d+$/.test(event.id));
 assert.equal(ordinary.length,29);
 assert.equal(new Set(ordinary.map(event=>event.description)).size,29);
 for(const root of ordinary){const after=definitions[`${root.id}-after`];assert.equal(root.choices.length,3);assert.equal(after.choices.length,3);assert.equal(root.outcomes.length,3);assert.equal(after.outcomes.length,3);assert.equal(after.followupDescriptions.length,3);assert.ok(root.outcomes[0][0]);assert.ok(root.outcomes[0][1]);assert.ok(root.outcomes[2][0]);assert.ok(after.outcomes[0][0]);assert.ok(after.outcomes[0][1]);assert.ok(after.outcomes[2][0]);}
});
test('an ordinary event leaves a saved scene trace and exact ending consequence',()=>{
 const root=Object.values(story.storyDefinitions()).find(event=>event.title==='烤箱故障'),state=fresh();state.scene='bakery';
 const result=story.resolveStoryChoice(state,root.id,0,.9,.9);
 assert.match(result.text,/停止使用烤箱/);
 assert.match(story.sceneEcho(state,'bakery').text,/停止使用烤箱/);
 assert.equal(story.sceneEcho(state,'cafe'),null);
 assert.match(context.LUMINA_ENDINGS.endingImpact(state).join(' '),/停止使用烤箱/);
 state.day=2;assert.match(story.storyEvent(state,`${root.id}-after`).description,/還不能用/);
});

test('limited side stories reject early, late, repeated, and missing-parent resolutions',()=>{
 const definitions=story.storyDefinitions();
 const scheduled=Object.values(definitions).filter(event=>Number.isInteger(event.day));
 assert.equal(scheduled.length,18);
 for(const event of scheduled){
  const state=fresh();state.scene=event.scene;
  if(event.requires)assert.ok(definitions[event.requires].day<event.day);
  for(let day=1;day<=7;day++){
   state.day=day;
   const visible=()=>story.storyCandidates(state,event.scene,[event.owner]).some(item=>item.id===event.id);
   assert.equal(visible(),!event.requires&&day===event.day,event.title+' day '+day);
   if(day!==event.day||event.requires)assert.throws(()=>story.resolveStoryChoice(state,event.id,2,.1,.9),/目前無法選擇/);
  }
  assert.equal(state.events.length,0);
  if(event.requires){
   const parent=definitions[event.requires];
   state.day=parent.day;
   story.resolveStoryChoice(state,parent.id,2,.1,.9);
  }
  state.day=event.day;
  assert.equal(story.storyCandidates(state,event.scene,[event.owner]).some(item=>item.id===event.id),true);
  story.resolveStoryChoice(state,event.id,2,.1,.9);
  assert.equal(state.storyFlags[event.id].day,event.day);
  assert.throws(()=>story.resolveStoryChoice(state,event.id,2,.1,.9),/目前無法選擇/);
 }
});

test('missing a limited follow-up preserves the earlier outcome and keeps flexible stories available',()=>{
 const state=fresh();
 story.resolveStoryChoice(state,'rain',0,.1,.9);
 state.day=3;
 const titles=story.storyCandidates(state,'cafe',['hao']).map(event=>event.title);
 assert.ok(!titles.includes('雨後的回信'));
 assert.ok(titles.includes('客人失眠'));
 assert.equal(state.storyFlags.rain.success,true);
 assert.equal(state.storyFlags['rain-after'],undefined);
});
