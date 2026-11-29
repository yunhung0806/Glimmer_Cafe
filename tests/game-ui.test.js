import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8');
class Element{
  constructor(tag='div'){this.tagName=tag.toUpperCase();this.id='';this.children=[];this.childNodes=this.children;this.dataset={};this.style={setProperty(){}};this.classes=new Set();this.classList={add:name=>this.classes.add(name),remove:name=>this.classes.delete(name),contains:name=>this.classes.has(name)};this.firstChild={textContent:''}}
  append(...items){this.children.push(...items);this.childNodes=this.children}
  prepend(...items){this.children.unshift(...items);this.childNodes=this.children}
  replaceChildren(...items){this.children=[...items];this.childNodes=this.children}
  before(){}after(){}remove(){this.removed=true}setAttribute(){}focus(){}click(){this.onclick?.()}
  showModal(){this.open=true}
  close(){this.open=false}
}
function boot(options={}){
  const elements=[],ids=new Map(),keyHandlers=[];
  for(const [,tag,id] of html.matchAll(/<([a-z][\w-]*)[^>]*\bid="([^"]+)"/g)){
    const e=new Element(tag);e.id=id;ids.set(id,e);elements.push(e);
  }
  ids.get('gameScreen').hidden=true;
  const controls=new Element(),aside=new Element(),document={getElementById:id=>ids.get(id)||elements.find(e=>e.id===id&&!e.removed)||null,createElement:tag=>{const e=new Element(tag);elements.push(e);return e},createElementNS:(_,tag)=>{const e=new Element(tag);elements.push(e);return e},querySelector:selector=>selector==='.controls'?controls:selector==='aside'?aside:null,addEventListener(type,handler){if(type==='keydown')keyHandlers.push(handler)}};
  const data=options.storage||new Map(),fetchImpl=options.fetch||(async path=>({json:async()=>path==='/api/config'?{mode:'離線備援'}:{mode:'離線備援',intent:'talk',emotion:'neutral',reply:'我聽見了。'}}));
  const context={document,location:{search:options.search??'?test=1',reload(){this.reloaded=(this.reloaded||0)+1}},URLSearchParams,URL:{createObjectURL:()=> 'blob:backup',revokeObjectURL(){}},Blob,setTimeout:callback=>callback(),localStorage:{getItem:key=>data.get(key)||null,setItem:(key,value)=>data.set(key,value),removeItem:key=>data.delete(key)},fetch:fetchImpl,requestAnimationFrame(){},confirm:()=>true};
  context.window=context;vm.createContext(context);
  for(const file of ['src/world.js','src/life-events.js','src/story.js','src/arcs.js','src/joint-stories.js','src/week.js','src/npc-actions.js','src/endings.js','src/atlas.js','src/save-tools.js','src/offline.js','src/conversation.js','src/tilemap.js','src/interiors.js','game.js'])vm.runInContext(fs.readFileSync(new URL(`../${file}`,import.meta.url),'utf8'),context,{filename:file});
  if(!options.withPrelude){
    vm.runInContext("const showTestPrelude=showDialoguePrelude;showDialoguePrelude=(...args)=>{showTestPrelude(...args);$('beginConversation').click()}",context);
  }
  function pressKey(key,options={}){
    const event={key,target:ids.get('map'),preventDefault(){this.defaultPrevented=true},...options};
    for(const handler of keyHandlers)handler(event);
    return event;
  }
  return {context,ids,elements,pressKey};
}
function dialogueText(ids){
 const flatten=node=>[node.textContent,...node.children.map(flatten)].filter(Boolean).join('\n');
 return [ids.get('speech').textContent,flatten(ids.get('conversation'))].filter(Boolean).join('\n');
}
test('game boots, shows a story marker, and records an NPC memory through the scene flow',()=>{
  const {context,ids}=boot();assert.equal(ids.get('sceneName').textContent,'微光小鎮');assert.equal(ids.get('map').children[0].tagName,'CANVAS');
  vm.runInContext("enter('cafe')",context);assert.equal(ids.get('sceneName').textContent,'微光咖啡館');
  assert.equal(vm.runInContext("objects().find(o=>o.id==='scene-event').name",context),'雨天借傘');
  vm.runInContext("openChoiceEvent('rain')",context);assert.equal(ids.get('speaker').textContent,'許浩');
  vm.runInContext("LUMINA_STORY.resolveStoryChoice(state,'rain',0,.1,.1);render()",context);
  assert.equal(vm.runInContext("state.npcMemory.hao[0].title",context),'雨天借傘');
  assert.equal(ids.has('journal'),false);
  assert.equal(ids.has('principles'),false);
});
test('pixel interiors render a tile canvas, move the player, and keep click interactions',()=>{
 const {context,ids,pressKey}=boot();vm.runInContext("enter('cafe');showGame(true)",context);
 const canvas=ids.get('map').children.find(child=>child.className==='indoor-canvas');assert.ok(canvas);
 assert.equal(canvas.width,context.LUMINA_INTERIORS.width);
 const start=vm.runInContext('state.x',context);ids.get('moveRight').onclick();assert.ok(vm.runInContext('state.x',context)>start);
 assert.equal(ids.get('movePad').hidden,false);assert.equal(ids.get('interact').hidden,false);
 assert.equal(pressKey('d').defaultPrevented,true);
 ids.get('map').children.find(child=>child.dataset.objectId==='window').click();assert.equal(ids.get('speaker').textContent,'玻璃門上的字');
 vm.runInContext('close()',context);
 vm.runInContext("state.storyFlags['rain-after']={day:2,success:true};render()",context);
 assert.match(ids.get('sceneState').children.map(child=>child.textContent).join(' '),/回信已寄出/);
});
test('every daytime and evening indoor marker can be approached from its entrance',()=>{
 const {context}=boot();const unreachable=vm.runInContext(`(()=>{const missing=[];for(const scene of ['cafe','school','bakery','shop','park','memory']){
  const [sx,sy]=scenes[scene].spawn,queue=[[sx,sy]],seen=new Set([sx+','+sy]);let head=0;
  while(head<queue.length){const [x,y]=queue[head++];for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){const nx=x+dx,ny=y+dy,key=nx+','+ny;if(!seen.has(key)&&LUMINA_INTERIORS.canWalk(scene,nx,ny)){seen.add(key);queue.push([nx,ny])}}}
  for(let day=1;day<=7;day++)for(const time of day>=3&&day<7?[9,18]:[9]){state.day=day;state.time=time;state.scene=scene;for(const {name,x,y} of objects())if(!queue.some(([px,py])=>Math.hypot(px-x,py-y)<16))missing.push(scene+':'+day+':'+time+':'+name)}
 }return missing})()`,context);assert.equal(unreachable.length,0,unreachable.join(', '));
});

test('an old indoor save inside new furniture moves to the nearest open tile',()=>{
 const storage=new Map([['lumina-cafe-v2',JSON.stringify({scene:'cafe',x:80,y:25,day:2})]]);
 const {context}=boot({storage});
 assert.equal(vm.runInContext('LUMINA_INTERIORS.canWalk(state.scene,state.x,state.y)',context),true);
 assert.notEqual(vm.runInContext('state.x',context),80);
 assert.equal(vm.runInContext('state.scene',context),'cafe');
});
test('the main quest guides the player and gates the day while optional stories remain',()=>{
 const {context,ids,elements}=boot();let prompt='';
 const rest=()=>ids.get('rest').onclick();
 const hint=()=>ids.get('questObjective').textContent;
 const count=()=>ids.get('questSideCount').textContent;
 context.confirm=message=>{prompt=message;return false};
 assert.equal(hint(),'到咖啡館尋找許浩');
 assert.match(count(),/^今日尚可觸發支線 \d+ 件$/);
 rest();assert.equal(vm.runInContext('state.day',context),1);
 assert.equal(prompt,'');
 assert.match(ids.get('speech').textContent,/到咖啡館/);
 vm.runInContext("close();enter('cafe');openPerson('hao');document.getElementById('arcNavigation').click()",context);
 assert.equal(hint(),'與許浩對話');
 const choose=index=>elements.filter(e=>e.id==='eventChoices').at(-1).children[index].onclick();
 choose(2);assert.match(hint(),/手機/);
 choose(2);assert.match(hint(),/想怎麼度過/);
 choose(2);assert.match(hint(),/今日主線已完成/);
 const sideCount=count();
 vm.runInContext('close()',context);
 rest();assert.equal(vm.runInContext('state.day',context),1);
 assert.match(prompt,/還有 \d+ 件支線可以探索/);
 assert.equal(count(),sideCount);
 context.confirm=()=>true;rest();
 assert.equal(vm.runInContext('state.day',context),2);
 assert.equal(hint(),'和許浩看看舊速寫簿');
});
test('three manual save slots preserve the game and atlas and require confirmation to load',()=>{
 const storage=new Map(),{context,ids}=boot({storage});vm.runInContext('state.day=3;save();render()',context);
 ids.get('saveSlots').children[0].children[1].onclick();assert.ok(storage.get('lumina-cafe-slot-1'));
 vm.runInContext('state.day=5;save();render()',context);context.confirm=()=>false;
 ids.get('saveSlots').children[0].children[2].onclick();assert.equal(context.location.reloaded,undefined);
 context.confirm=()=>true;ids.get('saveSlots').children[0].children[2].onclick();assert.equal(context.location.reloaded,1);
 assert.equal(JSON.parse(storage.get('lumina-cafe-v2')).day,3);
});
test('a shared resident dialogue survives a middle turn reload and reaches the atlas',()=>{
 const storage=new Map();let run=boot({storage});
 vm.runInContext("state.day=4;state.scene='cafe';for(const id of ['hao','ning'])state.arcFlags[id]={1:{day:1,title:'第一段',choice:'聽',success:true},2:{day:2,title:'第二段',choice:'聽',success:true}};save();render()",run.context);
 assert.ok(vm.runInContext("objects().some(o=>o.id==='joint-board')",run.context));
 vm.runInContext('openJointBoard()',run.context);run.elements.filter(el=>el.id==='eventChoices').at(-1).children[0].onclick();run.elements.filter(el=>el.id==='eventChoices').at(-1).children[1].onclick();
 run=boot({storage});assert.equal(vm.runInContext("state.jointDrafts['hao-ning'].first",run.context),1);
 vm.runInContext("openJoint('hao-ning')",run.context);run.elements.filter(el=>el.id==='eventChoices').at(-1).children[0].onclick();
 assert.equal(vm.runInContext("state.jointFlags['hao-ning'].people.length",run.context),2);
 assert.equal(vm.runInContext("LUMINA_STORY.storyChoiceToday(state,'cafe')",run.context),false);
 assert.ok(vm.runInContext("LUMINA_ATLAS.read(localStorage).some(entry=>entry.id==='joint-hao-ning')",run.context));
 vm.runInContext("state.day=7;state.scene='cafe';LUMINA_WEEK.resolveGathering(state,0);state.ending=LUMINA_ENDINGS.storyEnding(state);save()",run.context);
 assert.match(vm.runInContext("state.gathering.lines.join(' ')",run.context),/窗邊的第一步/);
 assert.match(vm.runInContext("state.ending.epilogues.join(' ')",run.context),/窗邊的第一步/);
});
test('a scene offers another undiscovered story after the first one is resolved',()=>{
 const storage=new Map(),{context,ids,elements}=boot({storage});
 vm.runInContext("enter('cafe');interact(objects().find(o=>o.id==='scene-event'))",context);
 assert.equal(ids.has('storyBoard'),true);
 assert.equal(ids.get('speaker').textContent,'許浩');
 const initial=Number(ids.get('questSideCount').textContent.match(/\d+/)[0]);
 const choose=()=>elements.filter(e=>e.id==='eventChoices').at(-1).children[2].onclick();
 choose();
 assert.ok(vm.runInContext('state.storyFlags.rain',context));
 assert.equal(Number(ids.get('questSideCount').textContent.match(/\d+/)[0]),initial-1);
 const next=vm.runInContext("objects().find(o=>o.id==='scene-event').eventId",context);
 assert.notEqual(next,'rain');assert.notEqual(next,'rain-after');
 const loaded=boot({storage});
 assert.equal(vm.runInContext("objects().find(o=>o.id==='scene-event').eventId",loaded.context),next);
 vm.runInContext("close();interact(objects().find(o=>o.id==='scene-event'))",context);
 choose();
 assert.equal(Number(ids.get('questSideCount').textContent.match(/\d+/)[0]),initial-2);
 assert.equal(vm.runInContext('Object.keys(state.storyFlags).length',context),2);
});
test('evening meetup opens every resident pair and carries a declined choice into the next day',()=>{
 const storage=new Map();let run=boot({storage});
 vm.runInContext("state.day=3;state.time=9;state.scene='cafe';for(const id of ['hao','yu'])state.arcFlags[id]={1:{day:1,title:'第一段',choice:'聽',success:true},2:{day:2,title:'第二段',choice:'聽',success:true}};save();render()",run.context);
 assert.ok(vm.runInContext("objects().some(item=>item.id==='evening-meetup')",run.context));
 assert.equal(vm.runInContext("LUMINA_JOINT.available(state,'hao-yu',Object.entries(residentSchedule(state.day,state.time)).filter(([,scene])=>scene==='cafe').map(([id])=>id))",run.context),false);
 vm.runInContext("interact(objects().find(item=>item.id==='evening-meetup'));close()",run.context);
 assert.equal(vm.runInContext('state.time',run.context),18);
 assert.ok(vm.runInContext("Object.values(residentSchedule(state.day,state.time)).every(scene=>scene==='cafe')",run.context));
 assert.equal(vm.runInContext("new Set(objects().filter(item=>item.type==='npc').map(item=>Math.round(item.x)+','+Math.round(item.y))).size",run.context),6);
 assert.ok(vm.runInContext("objects().some(item=>item.id==='joint-board')",run.context));
 vm.runInContext("openJoint('hao-yu')",run.context);
 run.elements.filter(el=>el.id==='eventChoices').at(-1).children[1].onclick();
 run=boot({storage});
 assert.equal(vm.runInContext("state.jointDrafts['hao-yu'].first",run.context),1);
 vm.runInContext("openJoint('hao-yu')",run.context);
 run.elements.filter(el=>el.id==='eventChoices').at(-1).children[2].onclick();
 assert.equal(vm.runInContext("state.jointFlags['hao-yu'].acted",run.context),false);
 assert.ok(vm.runInContext("LUMINA_ATLAS.read(localStorage).some(item=>item.id==='joint-hao-yu')",run.context));
 vm.runInContext("state.day=4;state.time=9;state.scene='bakery';save();render()",run.context);
 assert.ok(vm.runInContext("objects().some(item=>item.id==='joint-trace')",run.context));
 assert.match(vm.runInContext("LUMINA_ARCS.residentConversation(state,'yu').text",run.context),/沒有寫公開的取用名單/);
});
test('each shared story can be met on its advertised first day',()=>{
 const {context}=boot();
 const missing=vm.runInContext(`(()=>{const missing=[];for(const id of Object.keys(people))state.arcFlags[id]={1:{day:1,title:'第一段',choice:'聽',success:true},2:{day:2,title:'第二段',choice:'聽',success:true}};
  for(const [id,story] of Object.entries(LUMINA_JOINT.stories)){state.day=story.day;state.time=story.day===7?9:18;state.scene='cafe';const present=Object.entries(residentSchedule(state.day,state.time)).filter(([,scene])=>scene==='cafe').map(([person])=>person);if(!LUMINA_JOINT.available(state,id,present))missing.push(id)}return missing})()`,context);
 assert.equal(missing.length,0,missing.join(', '));
});
test('the seven-day map and event board let the player follow a different cafe story',()=>{
 const storage=new Map(),{context,ids}=boot({storage});
 assert.equal(ids.get('storyWeekMap').children.length,7);
 assert.match(ids.get('storyWeekMap').children[6].textContent,/許浩在微光咖啡館.*周奶奶在微光咖啡館/);
 const cafe=ids.get('storyBoard').children[1],choice=cafe.children.find(row=>row.children?.[0]?.textContent?.includes('客人失眠'));cafe.open=true;
 assert.ok(choice);choice.children[0].onclick();
 assert.equal(vm.runInContext("state.storyOffer['1-cafe']",context),'life-26');
 assert.equal(ids.get('storyBoard').children[1].open,true);
 vm.runInContext("enter('cafe')",context);
 assert.equal(vm.runInContext("objects().find(object=>object.id==='scene-event').eventId",context),'life-26');
 const loaded=boot({storage});vm.runInContext("enter('cafe')",loaded.context);
 assert.equal(vm.runInContext("objects().find(object=>object.id==='scene-event').eventId",loaded.context),'life-26');
});
test('today event search and type filters preserve tracked choices',()=>{
 const {context,ids}=boot();const board=ids.get('storyBoard'),search=ids.get('storySearch'),type=ids.get('storyType');
 search.value='客人失眠';search.oninput();
 let cafe=board.children[1],match=cafe.children.find(row=>row.children?.[0]?.textContent?.includes('客人失眠'));
 assert.ok(match);assert.match(cafe.children[0].textContent,/1 \/ \d+ 件/);
 assert.equal(board.children[0].children.some(row=>row.children?.[0]?.textContent?.includes('客人失眠')),false);
 match.children[0].onclick();
 search.value='';search.oninput();type.value='tracked';type.onchange();
 cafe=board.children[1];assert.match(cafe.children[0].textContent,/1 \/ \d+ 件/);
 assert.match(cafe.children[1].children[0].textContent,/正在追蹤 · 客人失眠/);
 type.value='after';type.onchange();assert.match(board.children[1].children[1].textContent,/此篩選下沒有事件/);
 assert.equal(vm.runInContext("state.storyOffer['1-cafe']",context),'life-26');
});
test('the quest route warns about expiring stories without presenting missed follow-ups as playable',()=>{
 const {context,ids}=boot();
 assert.match(ids.get('storyOutlook').children.map(line=>line.textContent).join(' '),/今日最後機會：雨天借傘/);
 assert.match(ids.get('storyOutlook').children.map(line=>line.textContent).join(' '),/今天先完成「雨天借傘」/);
 vm.runInContext("enter('cafe');LUMINA_STORY.resolveStoryChoice(state,'rain',2,.1,.9);state.day=3;save();render()",context);
 assert.doesNotMatch(ids.get('residentPlan').children.at(-1).textContent,/雨後的回信/);
 assert.match(ids.get('storyOutlook').children.map(line=>line.textContent).join(' '),/本週已錯過/);
 assert.match(ids.get('storyWeekMap').children[1].textContent,/雨後的回信/);
});
test('a seven-day main route survives a midweek reload and records its ending in the collection',()=>{
 const storage=new Map();let run=boot({storage});
 for(let day=1;day<=7;day++){
  vm.runInContext("state.scene='cafe';for(let turn=0;turn<3;turn++)LUMINA_ARCS.advanceResidentConversation(state,'hao',0,turn,.1,.9);save();render()",run.context);
  assert.equal(vm.runInContext('state.arcToday.hao===state.day',run.context),true);
  if(day===4){run=boot({storage});assert.equal(vm.runInContext('state.day',run.context),4)}
  run.ids.get('rest').onclick();
  if(day<7)assert.equal(vm.runInContext('state.day',run.context),day+1);
 }
 assert.equal(vm.runInContext('state.finished',run.context),true);
 assert.equal(vm.runInContext("LUMINA_ATLAS.progress(LUMINA_ATLAS.read(localStorage)).endings.seen",run.context),1);
 assert.match(run.ids.get('collectionSummary').textContent,/居民章節 7 \/ 42.*結局 1 \/ 13/);
 assert.equal(run.ids.get('residentCollection').children.length,6);
 assert.equal(run.ids.get('jointCollection').children.length,15);
 assert.match(run.ids.get('residentCollection').children.find(line=>line.textContent.includes('許浩')).textContent,/七章已讀完/);
 assert.equal(run.ids.get('endingCollection').children.length,13);
 assert.equal(run.ids.get('endingCollection').children.filter(line=>line.textContent.includes('已解鎖')).length,1);
 const loaded=boot({storage});
 assert.equal(vm.runInContext('state.finished',loaded.context),true);
 assert.match(loaded.ids.get('collectionSummary').textContent,/結局 1 \/ 13/);
 vm.runInContext('restartGame()',loaded.context);
 assert.equal(vm.runInContext('state.day',loaded.context),1);
 assert.match(loaded.ids.get('collectionSummary').textContent,/居民章節 7 \/ 42.*結局 1 \/ 13/);
});
test('a low-intervention seven-day route reaches an honest ending without fabricating help',()=>{
 const {context,ids}=boot();
 for(let day=1;day<=7;day++){
  vm.runInContext("state.scene='cafe';LUMINA_ARCS.advanceResidentConversation(state,'hao',0,0);LUMINA_ARCS.advanceResidentConversation(state,'hao',0,1);LUMINA_ARCS.advanceResidentConversation(state,'hao',null,2);save();render()",context);
  ids.get('rest').onclick();
 }
 assert.equal(vm.runInContext('state.ending.id',context),'dawn');
 assert.equal(vm.runInContext('state.kindness',context),0);
 assert.equal(vm.runInContext('state.community',context),0);
 assert.match(ids.get('collectionSummary').textContent,/結局 1 \/ 13/);
});
test('the weekly timeline reads saved outcomes, preparation, and gathering choices',()=>{
 const storage=new Map();let run=boot({storage});
 vm.runInContext("enter('cafe');LUMINA_STORY.resolveStoryChoice(state,'rain',0,.9,.9);state.weekProjects.hao={choice:0,day:3};state.day=7;LUMINA_WEEK.resolveGathering(state,1);save();render()",run.context);
 const expected=vm.runInContext("state.events.find(event=>event.title==='雨天借傘').outcome",run.context);
 assert.ok(expected);assert.equal(run.ids.get('storyTimeline').children.length,3);
 assert.match(run.ids.get('storyTimeline').children[0].textContent,/雨天借傘/);
 assert.ok(run.ids.get('storyTimeline').children[0].textContent.includes(expected));
 assert.match(run.ids.get('storyTimeline').children[1].textContent,/窗邊畫展/);
 assert.match(run.ids.get('storyTimeline').children[2].textContent,/微光開放夜[\s\S]*安靜相聚/);
 run=boot({storage});assert.equal(run.ids.get('storyTimeline').children.length,3);
 assert.ok(run.ids.get('storyTimeline').children[0].textContent.includes(expected));
});
test('all 34 event pairs can be reached with the actual resident schedule',()=>{
 const {context}=boot();
 const missing=vm.runInContext(`(()=>{const defs=LUMINA_STORY.storyDefinitions(),missing=[];
  for(const root of Object.values(defs).filter(event=>!event.after&&defs[event.id+'-after'])){
   let reachable=false;
   for(let day=1;day<7&&!reachable;day++){
    const first={day,events:[],storyFlags:{},storyOffer:{}},present=Object.entries(residentSchedule(day)).filter(([,scene])=>scene===root.scene).map(([id])=>id);
    if(!LUMINA_STORY.storyCandidates(first,root.scene,present).some(event=>event.id===root.id))continue;
    for(let later=day+1;later<=7;later++){
     const second={day:later,events:[],storyFlags:{[root.id]:{day,choice:root.choices[0][0],success:true,kind:true}},storyOffer:{}},here=Object.entries(residentSchedule(later)).filter(([,scene])=>scene===root.scene).map(([id])=>id);
     if(LUMINA_STORY.storyCandidates(second,root.scene,here).some(event=>event.id===root.id+'-after')){reachable=true;break}
    }
   }
   if(!reachable)missing.push(root.id)
  }
  return missing})()`,context);
 assert.equal(missing.length,0,`unreachable event pairs: ${missing.join(', ')}`);
});
test('the atlas filter shows only a selected resident and leaves progress intact',()=>{
 const {context,ids}=boot();
 vm.runInContext("enter('cafe');LUMINA_STORY.resolveStoryChoice(state,'rain',0,.1,.9);save();render()",context);
 assert.match(ids.get('atlasCount').textContent,/1 \/ 68/);
 ids.get('atlasFilter').value='an';ids.get('atlasFilter').onchange();
 assert.match(ids.get('storyAtlas').children[0].textContent,/顯示 0 個/);
 ids.get('atlasFilter').value='hao';ids.get('atlasFilter').onchange();
 assert.match(ids.get('storyAtlas').children[0].textContent,/顯示 1 個/);
 assert.match(ids.get('atlasCount').textContent,/1 \/ 68/);
});
test('backup export and import reject damage and only replace progress after confirmation',async()=>{
 const storage=new Map(),{context,ids,elements}=boot({storage});
 vm.runInContext("enter('cafe');LUMINA_STORY.resolveStoryChoice(state,'rain',0,.1,.9);save()",context);
 ids.get('exportSave').onclick();
 assert.match(ids.get('backupStatus').textContent,/已下載/);
 assert.match(elements.find(element=>element.tagName==='A').download,/lumina-cafe-day-1.json/);
 const backup=vm.runInContext('LUMINA_SAVE_TOOLS.createBackup(state,LUMINA_ATLAS.read(localStorage))',context);
 vm.runInContext('restartGame()',context);
 const input=ids.get('importSave'),file=text=>({size:text.length,text:async()=>text});
 await input.onchange({target:{files:[file('{')],value:''}});
 assert.match(ids.get('backupStatus').textContent,/不是有效的 JSON/);
 assert.equal(JSON.parse(storage.get('lumina-cafe-v2')).storyFlags.rain,undefined);
 context.confirm=()=>false;
 await input.onchange({target:{files:[file(backup)],value:''}});
 assert.equal(JSON.parse(storage.get('lumina-cafe-v2')).storyFlags.rain,undefined);
 context.confirm=()=>true;
 await input.onchange({target:{files:[file(backup)],value:''}});
 assert.equal(JSON.parse(storage.get('lumina-cafe-v2')).storyFlags.rain.success,true);
 assert.equal(context.location.reloaded,1);
});
test('Chen An can share a memory and the clue survives reload',()=>{
 const storage=new Map(),{context,ids}=boot({storage});
 vm.runInContext("enter('park');openPerson('an');scriptedDialogue('an','可以聊聊你的過去嗎？','memory')",context);
 assert.equal(vm.runInContext('state.scene',context),'memory');
 assert.equal(ids.get('speaker').textContent,'父親的工具箱');
 assert.equal(vm.runInContext("state.principles.includes('存好心')",context),true);
 vm.runInContext("close();interact(objects().find(o=>o.id==='clue-0'))",context);
 assert.equal(vm.runInContext("state.memoryClues.includes('an-0')",context),true);
 const resumed=boot({storage});
 assert.equal(vm.runInContext("state.memoryClues.includes('an-0')",resumed.context),true);
});
test('a recipient names a propagated act in the next-day dialogue after reload',()=>{
 const storage=new Map(),{context}=boot({storage});
 vm.runInContext("enter('cafe');LUMINA_STORY.resolveStoryChoice(state,'rain',0,.1,.1);state.day=2;state.scene='bakery';save()",context);
 const resumed=boot({storage,withPrelude:true});
 vm.runInContext("openPerson('yu')",resumed.context);
 assert.match(dialogueText(resumed.ids),/雨天借傘/);
 assert.match(dialogueText(resumed.ids),/預留了一份小麵包/);
});

test('main talk button disappears after the daily conversation and returns only for a new chapter',()=>{
 const {context,elements}=boot();
 const hasMainTalk=()=>Boolean(context.document.getElementById('arcNavigation'));
 vm.runInContext("enter('cafe');openPerson('hao')",context);
 assert.equal(hasMainTalk(),true);
 vm.runInContext("openResidentArc('hao')",context);
 for(let round=0;round<3;round++)elements.filter(e=>e.id==='eventChoices').at(-1).children[0].onclick();
 vm.runInContext("close();openPerson('hao')",context);
 assert.equal(hasMainTalk(),false);
 vm.runInContext("close();nextDay();openPerson('hao')",context);
 assert.equal(hasMainTalk(),true);
 vm.runInContext("close();for(let day=2;day<=7;day++){state.day=day;LUMINA_ARCS.resolveArcChoice(state,'hao',0,0,1)}openPerson('hao')",context);
 assert.equal(hasMainTalk(),false);
 assert.equal(elements.filter(e=>e.id==='dialogChoices').at(-1).children.length,3);
});

test('main menu restart confirms replacement, starts day one, and saves the new game',()=>{
 const storage=new Map(),{context,ids}=boot({storage});
 vm.runInContext("state.day=5;state.money=999;state.weekProjects.hao={choice:0,day:3};save();showGame(false)",context);
 const previous=storage.get('lumina-cafe-v2');
 context.confirm=()=>false;
 ids.get('menuRestart').onclick();
 assert.equal(storage.get('lumina-cafe-v2'),previous);
 assert.equal(vm.runInContext('state.day',context),5);
 assert.equal(ids.get('gameScreen').hidden,true);
 context.confirm=()=>true;
 ids.get('menuRestart').onclick();
 assert.equal(ids.get('mainMenu').hidden,true);
 assert.equal(ids.get('gameScreen').hidden,false);
 assert.equal(vm.runInContext('state.day',context),1);
 assert.equal(vm.runInContext('state.money',context),60);
 assert.equal(vm.runInContext('Object.keys(state.weekProjects).length',context),0);
 const loaded=boot({storage});
 assert.equal(vm.runInContext('state.day',loaded.context),1);
 assert.equal(vm.runInContext('state.money',loaded.context),60);
});

test('ending restart is at the end of the review and resets story progress after confirmation',()=>{
 const {context,ids,elements}=boot();
 ids.get('startGame').onclick();
 vm.runInContext("enter('cafe');LUMINA_ARCS.resolveArcChoice(state,'hao',0,0,1);state.day=7;nextDay()",context);
 const button=elements.filter(e=>e.id==='endingRestart').at(-1);
 assert.equal(ids.get('conversation').children.at(-1),button);
 assert.equal(button.textContent,'重新開始');
 context.confirm=()=>false;
 button.onclick();
 assert.equal(vm.runInContext('state.finished',context),true);
 assert.equal(ids.get('dialog').classList.contains('hidden'),false);
 context.confirm=()=>true;
 button.onclick();
 assert.equal(vm.runInContext('state.finished',context),false);
 assert.equal(vm.runInContext('state.ending',context),null);
 assert.equal(vm.runInContext('state.day',context),1);
 assert.equal(vm.runInContext("LUMINA_ARCS.arcCount(state,'hao')",context),0);
 assert.equal(ids.get('dialog').classList.contains('hidden'),true);
 assert.equal(ids.get('gameScreen').hidden,false);
});

test('six resident stories play through seven days, projects, a gathering, and a saved ending',()=>{
 const storage=new Map(),{context,ids,elements}=boot({storage});
 vm.runInContext('globalThis.LUMINA_RANDOM=()=>.1',context);
 for(let day=1;day<=7;day++){
  for(const id of ['hao','ning','yu','mei','an','gran']){
   vm.runInContext(`enter(residentSchedule(state.day)['${id}']);interact(objects().find(o=>o.type==='npc'&&o.id==='${id}'))`,context);
   const entry=context.document.getElementById('arcNavigation');
   assert.match(entry.textContent,/故事|談心/);
   entry.onclick();
   for(let turn=0;turn<3;turn++){
    const panel=elements.filter(e=>e.id==='eventChoices').at(-1);
    panel.children[0].onclick();
    if(turn<2){
     assert.equal(vm.runInContext(`LUMINA_ARCS.arcCount(state,'${id}')`,context),day-1);
     assert.equal(vm.runInContext(`state.arcDrafts['${id}'].choices.length`,context),turn+1);
    }
   }
   assert.equal(vm.runInContext(`LUMINA_ARCS.arcCount(state,'${id}')`,context),day);
   const panel=elements.filter(e=>e.id==='eventChoices').at(-1);
   panel.children[0].onclick();
   assert.equal(vm.runInContext(`LUMINA_ARCS.arcCount(state,'${id}')`,context),day);
   vm.runInContext('close()',context);
  }
  if(day===3){
   for(const id of ['hao','ning','yu']){
    vm.runInContext(`enter(LUMINA_WEEK.projects['${id}'].scene);openWeekProject('${id}')`,context);
    elements.filter(e=>e.id==='eventChoices').at(-1).children[1].onclick();
    assert.equal(vm.runInContext(`state.weekProjects['${id}'].choice`,context),1);
    vm.runInContext('close()',context);
   }
  }
  if(day<7)vm.runInContext('nextDay()',context);
 }
 vm.runInContext("enter('cafe');openGathering()",context);
 elements.filter(e=>e.id==='eventChoices').at(-1).children[1].onclick();
 assert.match(dialogueText(ids),/匿名提示卡/);
 assert.match(dialogueText(ids),/預留便條/);
 assert.match(dialogueText(ids),/原畫仍收在畫簿/);
 assert.equal(vm.runInContext('state.finished',context),false);
 vm.runInContext('close();nextDay()',context);
 assert.equal(ids.get('conversation').children[0].children.filter(p=>p.textContent.includes('走過 7 / 7 段')).length,6);
 const loaded=boot({storage});
 assert.equal(vm.runInContext('state.finished',loaded.context),true);
 assert.equal(vm.runInContext('state.gathering.choice',loaded.context),1);
 assert.equal(vm.runInContext("LUMINA_ARCS.arcCount(state,'hao')",loaded.context),7);
 assert.match(vm.runInContext('state.ending.epilogues.join("\\n")',loaded.context),/匿名提示卡/);
});
test('a full six-resident week keeps every chapter, follow-up, project, and ending across a midweek reload',()=>{
 const storage=new Map(),residents=['hao','ning','yu','an','mei','gran'];let run=boot({storage});
 for(let day=1;day<=7;day++){
  for(const id of residents){
   vm.runInContext(`state.scene=residentSchedule(state.day)['${id}'];save()`,run.context);
   for(let turn=0;turn<3;turn++){
    vm.runInContext(`LUMINA_ARCS.advanceResidentConversation(state,'${id}',0,${turn},.1,.9);save()`,run.context);
    if(day===3&&id==='ning'&&turn===0){run=boot({storage});assert.equal(vm.runInContext('state.arcDrafts.ning.choices.length',run.context),1)}
   }
  }
  if(day===1)vm.runInContext("state.scene='cafe';LUMINA_STORY.resolveStoryChoice(state,'rain',0,.1,.9);save()",run.context);
  if(day===2)vm.runInContext("state.scene='cafe';LUMINA_STORY.resolveStoryChoice(state,'rain-after',0,.1,.9);save()",run.context);
  if(day===3){for(const id of residents)vm.runInContext(`state.scene=LUMINA_WEEK.projects['${id}'].scene;LUMINA_WEEK.resolveProject(state,'${id}',0);save()`,run.context)}
  if(day<7)vm.runInContext('nextDay()',run.context);
 }
 vm.runInContext("state.scene='cafe';LUMINA_WEEK.resolveGathering(state,0);save();nextDay()",run.context);
 const loaded=boot({storage});
 assert.equal(vm.runInContext('state.finished',loaded.context),true);
 assert.equal(vm.runInContext('Object.keys(state.weekProjects).length',loaded.context),6);
 assert.equal(vm.runInContext("state.storyFlags['rain-after'].success",loaded.context),true);
 for(const id of residents)assert.equal(vm.runInContext(`LUMINA_ARCS.arcCount(state,'${id}')`,loaded.context),7);
 assert.ok(vm.runInContext('LUMINA_ATLAS.read(localStorage).length',loaded.context)>=44);
 assert.match(vm.runInContext('state.ending.epilogues.join("\\n")',loaded.context),/微光開放夜/);
});

test('all six projects are reachable, saved, and read at the gathering and ending',()=>{
 const storage=new Map(),{context,ids,elements}=boot({storage});
 vm.runInContext("state.day=3;for(const id of Object.keys(LUMINA_WEEK.projects)){state.arcFlags[id]={1:{day:1,title:'第一段',choice:'留下',success:true},2:{day:2,title:'第二段',choice:'留下',success:true}}}save()",context);
 for(const id of ['hao','ning','yu','an','mei','gran']){
  vm.runInContext(`enter(LUMINA_WEEK.projects['${id}'].scene)`,context);
  assert.equal(vm.runInContext(`LUMINA_WEEK.projectStatus(state,'${id}')`,context),'ready');
  assert.ok(vm.runInContext(`objects().some(object=>object.id==='project-${id}')`,context));
  vm.runInContext(`openWeekProject('${id}')`,context);
  elements.filter(element=>element.id==='eventChoices').at(-1).children[1].onclick();
  assert.equal(vm.runInContext(`state.weekProjects.${id}.choice`,context),1);
  vm.runInContext('close()',context);
 }
 assert.equal(vm.runInContext('Object.keys(state.weekProjects).length',context),6);
 vm.runInContext("state.day=7;enter('cafe');openGathering()",context);
 assert.match(dialogueText(ids),/6 \/ 6 項/);
 elements.filter(element=>element.id==='eventChoices').at(-1).children[1].onclick();
 assert.match(dialogueText(ids),/散步路線卡/);
 assert.match(dialogueText(ids),/匿名的「我可以」清單/);
 assert.match(dialogueText(ids),/空白相框/);
 assert.match(dialogueText(ids),/六份準備/);
 vm.runInContext('close();nextDay()',context);
 const loaded=boot({storage});
 assert.equal(vm.runInContext('Object.keys(state.weekProjects).length',loaded.context),6);
 assert.match(vm.runInContext('state.ending.epilogues.join("\\n")',loaded.context),/空白相框/);
});

test('the ending remembers prepared work even when opening night is skipped',()=>{
 const {context}=boot();
 vm.runInContext("state.day=7;state.weekProjects.an={day:3,choice:0};state.weekProjects.gran={day:3,choice:1}",context);
 const ending=vm.runInContext('LUMINA_ENDINGS.storyEnding(state)',context);
 assert.match(ending.epilogues.join('\n'),/安全繞行處/);
 assert.match(ending.epilogues.join('\n'),/空白相框/);
 assert.match(ending.epilogues.join('\n'),/沒有舉辦微光開放夜/);
});

test('saved life event result leaves an inspectable trace in its scene',()=>{
 const storage=new Map(),{context,ids}=boot({storage});
 vm.runInContext("enter('bakery');const life=Object.values(LUMINA_STORY.storyDefinitions()).find(event=>event.title==='烤箱故障');LUMINA_STORY.resolveStoryChoice(state,life.id,0,.9,.9);save();render()",context);
 assert.ok(vm.runInContext("objects().some(object=>object.id==='scene-echo')",context));
 vm.runInContext("interact(objects().find(object=>object.id==='scene-echo'))",context);
 assert.match(dialogueText(ids),/停止使用烤箱/);
 const loaded=boot({storage});
 assert.ok(vm.runInContext("objects().some(object=>object.id==='scene-echo')",loaded.context));
 assert.match(vm.runInContext('LUMINA_ENDINGS.endingImpact(state).join("\\n")',loaded.context),/停止使用烤箱/);
});

test('a trusted resident remembers a private concern after reload and the next day',()=>{
 const storage=new Map(),{context}=boot({storage});
 vm.runInContext("enter('park');state.npcTrust.an=2;save();openPerson('an')",context);
 const menu=context.document.getElementById('dialogChoices');
 const confidence=menu.children.find(button=>button.textContent.includes('為何總先檢查安全'));
 assert.ok(confidence);
 confidence.onclick();
 assert.equal(vm.runInContext('state.npcActionFlags["confidence-an"].day',context),1);
 const loaded=boot({storage,withPrelude:true});
 vm.runInContext("state.day=2;save();openPerson('an')",loaded.context);
 assert.match(dialogueText(loaded.ids),/未確認的地方標在巡園圖上/);
 assert.equal(vm.runInContext('state.npcMemory.an.filter(record=>record.eventId==="confidence-an").length',loaded.context),1);
});

test('the quest panel tracks all residents and the atlas survives a new week',()=>{
 const storage=new Map(),{context,ids}=boot({storage});
 vm.runInContext("enter('cafe');LUMINA_STORY.resolveStoryChoice(state,'rain',0,.1,.9);save();state.day=2;save();render()",context);
 assert.equal(ids.get('residentPlan').children.length,7);
 assert.match(ids.get('residentPlan').children[0].textContent,/許浩.*0 \/ 7/);
 assert.match(ids.get('atlasCount').textContent,/1 \/ 68 事件/);
 vm.runInContext('restartGame()',context);
 assert.equal(vm.runInContext('Object.keys(state.storyFlags).length',context),0);
 assert.match(ids.get('atlasCount').textContent,/1 \/ 68 事件/);
 const loaded=boot({storage});
 assert.match(loaded.ids.get('atlasCount').textContent,/1 \/ 68 事件/);
});

test('clearing old atlas branches keeps the current week and asks first',()=>{
 const storage=new Map(),{context,ids}=boot({storage});
 vm.runInContext("enter('cafe');LUMINA_STORY.resolveStoryChoice(state,'rain',0,.1,.9);save();restartGame();enter('cafe');LUMINA_STORY.resolveStoryChoice(state,'rain',2,.1,.9);save()",context);
 assert.equal(vm.runInContext("LUMINA_ATLAS.read(localStorage).filter(entry=>entry.id==='rain').length",context),2);
 context.confirm=()=>false;ids.get('clearAtlas').onclick();
 assert.equal(vm.runInContext("LUMINA_ATLAS.read(localStorage).filter(entry=>entry.id==='rain').length",context),2);
 context.confirm=()=>true;ids.get('clearAtlas').onclick();
 assert.equal(vm.runInContext("LUMINA_ATLAS.read(localStorage).filter(entry=>entry.id==='rain').length",context),1);
 assert.equal(vm.runInContext('state.storyFlags.rain.kind',context),false);
});

test('a confidence changes the next chapter and leaves a public scene trace',()=>{
 const storage=new Map(),{context,ids}=boot({storage});
 vm.runInContext("enter('park');state.npcTrust.an=2;LUMINA_NPC_ACTIONS.resolveNpcAction(state,'an','confidence');state.day=2;save();render()",context);
 assert.match(vm.runInContext("LUMINA_ARCS.arcFor(state,'an').text",context),/未確認的地方標在巡園圖上/);
 assert.ok(vm.runInContext("objects().some(object=>object.id==='scene-echo')",context));
 vm.runInContext("interact(objects().find(object=>object.id==='scene-echo'))",context);
 assert.match(dialogueText(ids),/巡園圖把尚未確認安全的位置圈出來/);
 const loaded=boot({storage});
 assert.match(vm.runInContext("LUMINA_ARCS.arcFor(state,'an').text",loaded.context),/未確認的地方標在巡園圖上/);
});

test('opening-night modes change each prepared resident response and keep a snapshot',()=>{
 const {context}=boot();
 vm.runInContext("state.day=7;state.scene='cafe';state.weekProjects.hao={choice:1,day:3};state.weekProjects.an={choice:0,day:3}",context);
 const publicLines=vm.runInContext('LUMINA_WEEK.gatheringLines(state,0).join("\\n")',context);
 const quietLines=vm.runInContext('LUMINA_WEEK.gatheringLines(state,1).join("\\n")',context);
 assert.match(publicLines,/許浩先在杯墊畫下/);assert.match(publicLines,/陳安帶大家核對/);
 assert.match(quietLines,/許浩把畫簿放在窗邊/);assert.match(quietLines,/陳安把地圖攤在門邊/);
 assert.notEqual(publicLines,quietLines);
 vm.runInContext('LUMINA_WEEK.resolveGathering(state,1);state.weekProjects.hao.choice=0',context);
 assert.equal(vm.runInContext('LUMINA_WEEK.gatheringLines(state).join("\\n")',context),quietLines);
 assert.match(vm.runInContext('LUMINA_ENDINGS.storyEnding(state).epilogues.join("\\n")',context),/沒有人需要當晚說完故事/);
});

test('a carried neighbor action survives a middle-round reload and reaches the ending',()=>{
 const storage=new Map(),first=boot({storage});
 vm.runInContext("state.day=2;state.events.push({id:'neighbor-act',day:1,title:'雨天借傘',owner:'hao'});state.links.push({id:'neighbor-link',origin:'neighbor-act',from:'hao',to:'ning'});enter('school');openResidentArc('ning')",first.context);
 first.elements.filter(element=>element.id==='eventChoices').at(-1).children[0].onclick();
 const loaded=boot({storage});vm.runInContext("openResidentArc('ning')",loaded.context);
 assert.match(loaded.elements.filter(element=>element.id==='eventChoices').at(-1).children[0].textContent,/可求助的提示/);
 loaded.elements.filter(element=>element.id==='eventChoices').at(-1).children[0].onclick();
 loaded.elements.filter(element=>element.id==='eventChoices').at(-1).children[0].onclick();
 assert.match(vm.runInContext('state.arcFlags.ning[2].crossImpact',loaded.context),/提示留在教室/);
 vm.runInContext("state.day=7;state.scene='cafe';save()",loaded.context);
 assert.match(vm.runInContext('LUMINA_WEEK.gatheringLines(state).join("\\n")',loaded.context),/可求助的提示留在教室/);
 assert.match(vm.runInContext('LUMINA_ENDINGS.storyEnding(state).epilogues.join("\\n")',loaded.context),/可求助的提示留在教室/);
});

test('main dialogue resumes after Escape and reload, then records all three responses once',()=>{
 const storage=new Map(),first=boot({storage});
 vm.runInContext("enter('cafe');openResidentArc('hao')",first.context);
 first.elements.filter(e=>e.id==='eventChoices').at(-1).children[1].onclick();
 assert.match(dialogueText(first.ids),/雲|抬頭/);
 assert.equal(vm.runInContext('state.events.length',first.context),0);
 assert.equal(vm.runInContext('state.kindness',first.context),0);
 vm.runInContext("close();openPerson('hao')",first.context);
 assert.match(first.context.document.getElementById('arcNavigation').textContent,/接著聊/);
 const loaded=boot({storage});
 vm.runInContext("openResidentArc('hao')",loaded.context);
 assert.match(loaded.ids.get('speakerRole').textContent,/第 2 \/ 3 輪/);
 loaded.elements.filter(e=>e.id==='eventChoices').at(-1).children[1].onclick();
 assert.match(dialogueText(loaded.ids),/河堤|速寫簿/);
 const last=loaded.elements.filter(e=>e.id==='eventChoices').at(-1);
 last.children[0].onclick();last.children[0].onclick();
 assert.equal(vm.runInContext("state.arcFlags.hao[1].turns.length",loaded.context),3);
 assert.equal(vm.runInContext('state.events.filter(e=>e.arc&&e.owner).length',loaded.context),1);
 vm.runInContext("close();openResidentArc('hao')",loaded.context);
 assert.match(dialogueText(loaded.ids),/杯墊/);
 assert.match(dialogueText(loaded.ids),/河堤/);
 assert.equal(vm.runInContext('state.arcDrafts.hao',loaded.context),undefined);
});

test('Ning resumes a saved middle round and the closing choice changes her next reply',()=>{
 const storage=new Map(),first=boot({storage});
 vm.runInContext("enter('cafe');openResidentArc('ning')",first.context);
 first.elements.filter(e=>e.id==='eventChoices').at(-1).children[0].onclick();
 assert.equal(vm.runInContext('state.arcDrafts.ning.choices.length',first.context),1);
 assert.equal(vm.runInContext('state.events.filter(e=>e.arc&&e.owner===\"ning\").length',first.context),0);
 vm.runInContext('close()',first.context);
 const loaded=boot({storage});
 vm.runInContext("openPerson('ning')",loaded.context);
 assert.match(loaded.context.document.getElementById('arcNavigation').textContent,/接著聊/);
 vm.runInContext("openResidentArc('ning')",loaded.context);
 assert.match(loaded.ids.get('speakerRole').textContent,/第 2 \/ 3 輪/);
 loaded.elements.filter(e=>e.id==='eventChoices').at(-1).children[0].onclick();
 loaded.elements.filter(e=>e.id==='eventChoices').at(-1).children[1].onclick();
 assert.equal(vm.runInContext('state.arcFlags.ning[1].finalIndex',loaded.context),1);
 assert.equal(vm.runInContext('state.arcFlags.ning[1].turns.length',loaded.context),3);
 vm.runInContext("close();nextDay();enter('school');openResidentArc('ning')",loaded.context);
 loaded.elements.filter(e=>e.id==='eventChoices').at(-1).children[0].onclick();
 assert.match(dialogueText(loaded.ids),/分數以外的努力/);
});

test('an unfinished main conversation survives a new day without skipping its chapter',()=>{
 const {context,elements,ids}=boot();
 vm.runInContext("enter('cafe');openResidentArc('hao')",context);
 elements.filter(e=>e.id==='eventChoices').at(-1).children[0].onclick();
 vm.runInContext("close();nextDay();openResidentArc('hao')",context);
 assert.equal(vm.runInContext('liveDialogue.view.title',context),'扣在桌上的手機');
 assert.match(ids.get('speakerRole').textContent,/第 2 \/ 3 輪/);
 elements.filter(e=>e.id==='eventChoices').at(-1).children[2].onclick();
 elements.filter(e=>e.id==='eventChoices').at(-1).children[2].onclick();
 assert.equal(vm.runInContext('state.arcFlags.hao[2].turns.length',context),3);
 assert.equal(vm.runInContext("LUMINA_ARCS.arcStatus(state,'hao')",context),'done-today');
 assert.equal(vm.runInContext('state.arcFlags.hao[1]',context),undefined);
});

test('a missed day resumes the next chapter and preserves the preceding branch',()=>{
 const {context}=boot();
 vm.runInContext(`enter('cafe');LUMINA_ARCS.resolveArcChoice(state,'hao',0,.1,1);nextDay();nextDay();LUMINA_ARCS.resolveArcChoice(state,'hao',0,.1,1);nextDay();LUMINA_ARCS.resolveArcChoice(state,'hao',0,.99,1);nextDay()`,context);
 assert.equal(vm.runInContext("LUMINA_ARCS.arcFor(state,'hao').title",context),'河堤的風');
 assert.match(vm.runInContext("LUMINA_ARCS.arcFor(state,'hao').text",context),/沒能空出完整夜晚/);
});

test('the park, grocery, and street residents have saved seven-day dialogue entries',()=>{
 const storage=new Map(),{context,ids,elements}=boot({storage});
 vm.runInContext('globalThis.LUMINA_RANDOM=()=>0',context);
 for(const id of ['an','mei','gran']){
  vm.runInContext(`state.scene=residentSchedule(state.day)['${id}'];openPerson('${id}')`,context);
  const entry=context.document.getElementById('arcNavigation');
  assert.ok(entry,id);
  entry.onclick();
  const options=elements.filter(e=>e.id==='eventChoices').at(-1).children;
  assert.equal(options.length,3);
  for(let turn=0;turn<3;turn++){
   elements.filter(e=>e.id==='eventChoices').at(-1).children[0].onclick();
  }
  assert.equal(vm.runInContext(`LUMINA_ARCS.arcCount(state,'${id}')`,context),1);
  assert.equal(vm.runInContext(`LUMINA_ARCS.arcStatus(state,'${id}')`,context),'done-today');
  vm.runInContext('close()',context);
 }
 assert.equal(JSON.parse(storage.get('lumina-cafe-v2')).arcFlags.gran[1].day,1);
 vm.runInContext("nextDay();state.scene='park';openPerson('an')",context);
 assert.match(dialogueText(ids),/長椅我還會再巡一遍/);
 assert.match(vm.runInContext("LUMINA_ARCS.arcFor(state,'an').text",context),/先安全，再談好看/);
 const loaded=boot({storage});
 assert.equal(vm.runInContext("LUMINA_ARCS.arcCount(state,'mei')",loaded.context),1);
 assert.equal(vm.runInContext("LUMINA_ARCS.arcStatus(state,'mei')",loaded.context),'ready');
 assert.ok(vm.runInContext("LUMINA_ENDINGS.storyEnding(state).epilogues.some(line=>line.includes('周奶奶'))",loaded.context));
});

test('old and damaged saves load story defaults and project costs cannot be bypassed',()=>{
 const storage=new Map([['lumina-cafe-v2',JSON.stringify({day:3,scene:'cafe',arcFlags:{hao:{1:null}},arcToday:{hao:3},weekProjects:{hao:{choice:99,day:3}},gathering:{day:7,choice:0}})]]);
 const {context}=boot({storage});
 assert.equal(vm.runInContext("LUMINA_ARCS.arcFor(state,'hao').title",context),'扣在桌上的手機');
 assert.equal(vm.runInContext('state.gathering',context),null);
 assert.equal(vm.runInContext('Object.keys(state.weekProjects).length',context),0);
 assert.throws(()=>vm.runInContext("LUMINA_WEEK.resolveProject(state,'hao',0)",context));
 vm.runInContext("state.day=1;LUMINA_ARCS.resolveArcChoice(state,'hao',0,0,1);nextDay();LUMINA_ARCS.resolveArcChoice(state,'hao',0,0,1);nextDay();state.energy=0",context);
 assert.throws(()=>vm.runInContext("LUMINA_WEEK.resolveProject(state,'hao',0)",context),/體力/);
 vm.runInContext("state.energy=100;LUMINA_WEEK.resolveProject(state,'hao',0)",context);
 assert.equal(vm.runInContext('state.energy',context),94);
 assert.throws(()=>vm.runInContext("LUMINA_WEEK.resolveProject(state,'hao',1)",context));
});

test('the open night records missing preparations honestly and freezes its memory',()=>{
 const {context,ids,elements}=boot();
 vm.runInContext("state.day=7;enter('cafe');openGathering()",context);
 elements.filter(e=>e.id==='eventChoices').at(-1).children[0].onclick();
 assert.match(dialogueText(ids),/尚未試辦/);
 const text=vm.runInContext('state.gathering.lines.join("\\n")',context);
 vm.runInContext("state.storyFlags['rain-after']={success:true};close();openGathering()",context);
 assert.equal(vm.runInContext('LUMINA_WEEK.gatheringLines(state).join("\\n")',context),text);
 assert.equal(vm.runInContext("LUMINA_WEEK.projectStatus(state,'hao')",context),'locked');
 assert.throws(()=>vm.runInContext('LUMINA_WEEK.resolveGathering(state,0)',context));
});
test('rain chapter shows Xu Hao, action costs, and its next chapter',()=>{
  const {context,ids,elements}=boot();
  vm.runInContext("enter('cafe');globalThis.LUMINA_RANDOM=()=>.1;openChoiceEvent('rain')",context);
  const panel=elements.find(e=>e.id==='eventChoices');
  assert.equal(ids.get('dialog').classList.contains('story-scene'),true);
  assert.match(ids.get('speakerRole').textContent,/許浩的故事 · 雨天借傘/);
  assert.match(panel.children[0].textContent,/體力 6/);
  panel.children[0].onclick();
  assert.match(dialogueText(ids),/陪他走過積水的街角/);
  assert.match(dialogueText(ids),/隔天再來咖啡館/);
  assert.equal(vm.runInContext('state.storyFlags.rain.success',context),true);
});
test('rain chapter disables actions the player cannot afford',()=>{
  const {context,elements}=boot();
  vm.runInContext("enter('cafe');state.energy=2;openChoiceEvent('rain')",context);
  const choices=elements.find(e=>e.id==='eventChoices').children;
  assert.equal(choices[0].disabled,true);
  assert.equal(choices[1].disabled,true);
  assert.equal(choices[2].disabled,false);
});
test('returning from a house appears where the player entered it',()=>{
  const {context}=boot();
  vm.runInContext("state.x=71;state.y=40;interact({id:'school',name:'學校',type:'object',x:71,y:37})",context);
  vm.runInContext("interact(objects().find(o=>o.name==='回到街道'))",context);
  assert.equal(vm.runInContext('state.scene',context),'town');
  assert.equal(vm.runInContext('state.x',context),71);
  assert.equal(vm.runInContext('state.y',context),40);
});
test('returning to an old blocked door uses that building entrance',()=>{
  const {context}=boot();
  vm.runInContext("state.x=71;state.y=28;interact({id:'school',name:'學校',type:'object',x:71,y:37});interact(objects().find(o=>o.name==='回到街道'))",context);
  assert.equal(vm.runInContext('state.scene',context),'town');
  assert.equal(vm.runInContext('walkable(state.x,state.y)',context),true);
  assert.equal(vm.runInContext('state.y',context),40);
});
test('player can walk away immediately after returning to a door',()=>{
  const {context,ids}=boot();
  ids.get('startGame').onclick();
  vm.runInContext("state.x=71;state.y=40;interact({id:'school',name:'學校',type:'object',x:71,y:37});interact(objects().find(o=>o.name==='回到街道'))",context);
  const before=vm.runInContext('state.y',context);
  vm.runInContext("keys.add('s');loop(1000);loop(1016)",context);
  assert.ok(vm.runInContext('state.y',context)>before);
});
test('memory return keeps the house door available afterward',()=>{
  const {context}=boot();
  vm.runInContext("state.x=71;state.y=40;enter('school');state.x=42;state.y=35;enterDialogueMemory('ning','好')",context);
  vm.runInContext('close()',context);
  vm.runInContext("interact({id:'back',name:'回到現實',type:'object'})",context);
  assert.equal(vm.runInContext('state.scene',context),'school');
  assert.ok(Math.abs(vm.runInContext('state.x',context)-42)<8);
  assert.ok(Math.abs(vm.runInContext('state.y',context)-35)<8);
  vm.runInContext("interact(objects().find(o=>o.name==='回到街道'))",context);
  assert.equal(vm.runInContext('state.scene',context),'town');
  assert.ok(Math.abs(vm.runInContext('state.x',context)-71)<8);
  assert.equal(vm.runInContext('state.y',context),40);
});
test('town markers are walkable and E enters the intended scene',()=>{
  const {context}=boot();
  for(const id of ['cafe','school','bakery','shop','park']){
    assert.equal(vm.runInContext(`(()=>{const o=scenes.town.objects.find(o=>o[0]==='${id}');return walkable(o[3],o[4])})()`,context),true);
    vm.runInContext(`(()=>{const o=scenes.town.objects.find(o=>o[0]==='${id}');state.scene='town';state.x=o[3];state.y=o[4]})()`,context);
    assert.equal(vm.runInContext('nearest()?.id',context),id);
    vm.runInContext('interact()',context);
    assert.equal(vm.runInContext('state.scene',context),id);
    vm.runInContext('leave()',context);
    assert.equal(vm.runInContext('state.scene',context),'town');
  }
  for(const [id,x,y] of [['bakery',87,69],['park',72,76]]){
    vm.runInContext(`state.scene='town';state.x=${x};state.y=${y}`,context);
    assert.equal(vm.runInContext('nearest()?.id',context),id);
  }
});
test('an indoor save from the earlier map returns to its saved town position',()=>{
  const storage=new Map([['lumina-cafe-v2',JSON.stringify({scene:'school',townReturn:{scene:'school',x:72,y:42}})]]);
  const {context}=boot({storage});
  vm.runInContext("interact(objects().find(o=>o.id==='town'))",context);
  assert.equal(vm.runInContext('state.scene',context),'town');
  assert.equal(vm.runInContext('state.x',context),72);
  assert.equal(vm.runInContext('state.y',context),42);
});
test('entering the park at 20:00 does not advance the day',()=>{
  const {context}=boot();
  vm.runInContext("state.x=72;state.y=76;state.time=20;interact()",context);
  assert.equal(vm.runInContext('state.scene',context),'park');
  assert.equal(vm.runInContext('state.time',context),20);
  vm.runInContext('leave()',context);
  assert.equal(vm.runInContext('state.time',context),20);
});
test('offline everyday conversation has three replies and keeps a saved backlog',async()=>{
 const {context,ids}=boot();
 vm.runInContext("enter('cafe');openPerson('hao')",context);
 const choose=()=>context.document.getElementById('dialogChoices').children[0].onclick();
 assert.equal(context.document.getElementById('dialogChoices').children.length,3);
 assert.equal(ids.get('talkForm').classList.contains('hidden'),true);
 choose();
 assert.equal(context.document.getElementById('dialogChoices').children.length,3);
 assert.equal(ids.get('talkForm').classList.contains('hidden'),true);
 choose();
 assert.equal(vm.runInContext('state.npcTalk.hao.length',context),2);
 assert.equal(ids.get('dialogueBacklogList').children.length,2);
 vm.runInContext("close();openPerson('hao')",context);
 assert.equal(ids.get('dialogueBacklogList').children.length,2);
});
test('a suggested action gives an immediate outcome and is remembered',()=>{
  const {context,ids,elements}=boot();vm.runInContext("enter('cafe');openPerson('hao')",context);
  const suggestions=elements.find(e=>e.id==='dialogChoices');suggestions.children[1].onclick();
  assert.match(dialogueText(ids),/許浩|準時回家|下次再來/);
  assert.equal(ids.get('talkForm').classList.contains('hidden'),true);
  assert.match(ids.get('dialogHelp').textContent,/對話已結束/);
  assert.equal(vm.runInContext('state.npcActionFlags.hao.title',context),'聽見疲憊');
  assert.equal(vm.runInContext('state.links.some(l=>l.from===\'player\'&&l.to===\'hao\')',context),true);
});
test('background controls are ignored while a dialog is open',()=>{
  const {context,ids}=boot();
  vm.runInContext("LUMINA_ARCS.resolveArcChoice(state,'hao',2);openSystem('記事','內容')",context);
  ids.get('rest').onclick();
  assert.equal(vm.runInContext('state.day',context),1);
  vm.runInContext('close()',context);
  ids.get('rest').onclick();
  assert.equal(vm.runInContext('state.day',context),2);
});
test('the seventh day displays and preserves the earned ending',()=>{
  const {context,ids,elements}=boot();assert.equal(elements.some(e=>e.id==='endingLab'),false);
  for(let i=0;i<7;i++)vm.runInContext('nextDay()',context);
  assert.equal(vm.runInContext('state.finished',context),true);
  assert.equal(ids.get('speaker').textContent,vm.runInContext('state.ending.title',context));
  assert.equal(ids.get('rest').textContent,'查看結局');
});
test('an NPC event is offered only where that resident is present',()=>{
  const {context}=boot();vm.runInContext("enter('school')",context);
  assert.equal(vm.runInContext("objects().some(o=>o.id==='scene-event')",context),false);
  vm.runInContext('nextDay();enter(\'school\')',context);
  assert.equal(vm.runInContext("objects().find(o=>o.id==='scene-event').name",context),'考卷上的紅字');
});
test('the day-seven ending is not overwritten by a later action',()=>{
  const {context,ids}=boot();
  vm.runInContext("state.day=7;state.time=20;state.energy=100;state.scene='cafe';render()",context);
  vm.runInContext("interact({id:'coffee',name:'咖啡機',type:'object'})",context);
  assert.equal(ids.get('speaker').textContent,'今日點單');
  vm.runInContext("serveCafeOrder('classic')",context);
  assert.equal(vm.runInContext('state.finished',context),false);
  assert.equal(vm.runInContext('state.time',context),21);
  vm.runInContext('close();nextDay()',context);
  assert.equal(ids.get('speaker').textContent,vm.runInContext('state.ending.title',context));
  const served=vm.runInContext('state.coffeeServed',context);
  vm.runInContext("interact({id:'coffee',name:'咖啡機',type:'object'})",context);
  assert.equal(vm.runInContext('state.coffeeServed',context),served);
  vm.runInContext("interact({id:'school',name:'學校',type:'object'})",context);
  assert.equal(vm.runInContext('state.scene',context),'cafe');
  assert.equal(vm.runInContext("state.journal.filter(x=>x.includes('七天結束')).length",context),1);
});
test('free-text help shares the scripted action flags and cannot be counted twice',async()=>{
  const fetch=async()=>({ok:true,json:async()=>({mode:'離線備援',intent:'help',emotion:'happy',reply:'謝謝你願意幫忙。'})});
  const {context}=boot({fetch});
  vm.runInContext("enter('cafe');openPerson('hao')",context);
  await vm.runInContext("speak('我願意聽你說工作與那封信')",context);
  assert.equal(vm.runInContext('state.kindness',context),1);
  assert.equal(vm.runInContext("state.helped.includes('hao')",context),true);
  assert.ok(vm.runInContext('!!state.npcActionFlags.hao',context));
  await vm.runInContext("speak('我會幫你處理工作上的事了')",context);
  assert.equal(vm.runInContext('state.kindness',context),1);
  assert.equal(vm.runInContext('state.npcTalk.hao.length',context),1);
});
test('free-text help uses the scripted action energy cost',async()=>{
  const fetch=async()=>({ok:true,json:async()=>({mode:'離線備援',intent:'help',emotion:'happy',reply:'謝謝你願意幫忙。'})});
  const {context}=boot({fetch});
  vm.runInContext("enter('cafe');openPerson('hao');state.energy=5",context);
  await vm.runInContext("speak('我願意聽你說工作與那封信')",context);
  assert.equal(vm.runInContext('state.npcActionFlags.hao.title',context),'聽見疲憊');
  assert.equal(vm.runInContext('state.kindness',context),1);
});
test('harm intent is not rewritten by a remembered event',async()=>{
  const fetch=async()=>({ok:true,json:async()=>({mode:'離線備援',intent:'harm',emotion:'angry',reply:'這樣做會傷害人。我需要先保持距離。'})});
  const {context,ids}=boot({fetch});
  vm.runInContext("state.npcMemory.hao=[{title:'雨天借傘',day:1,choice:'借出自己的傘',success:true,kind:true}];enter('cafe');openPerson('hao')",context);
  await vm.runInContext("speak('記得我要打他')",context);
  assert.match(dialogueText(ids),/保持距離|先離你遠一點/);
  assert.doesNotMatch(dialogueText(ids),/還記得「雨天借傘」/);
});
test('merely opening a dialogue does not mark an NPC as familiar',async()=>{
  const {context}=boot();
  vm.runInContext("enter('cafe');openPerson('hao')",context);
  assert.equal(vm.runInContext("state.met.includes('hao')",context),false);
  await vm.runInContext("speak('今天天氣如何？')",context);
  assert.equal(vm.runInContext("state.met.includes('hao')",context),true);
});
test('a damaged save falls back to valid state shapes',()=>{
  const storage=new Map([['lumina-cafe-v2',JSON.stringify({scene:'cafe',events:null,links:null,kindness:'x',cafeSpecialDays:[1,1,'x',9]})]]);
  const {context}=boot({storage});
  assert.equal(vm.runInContext('Array.isArray(state.events)',context),true);
  assert.equal(vm.runInContext('Array.isArray(state.links)',context),true);
  assert.equal(vm.runInContext('typeof state.kindness',context),'number');
  assert.equal(vm.runInContext('typeof state.seed',context),'number');
  assert.equal(vm.runInContext('state.cafeSpecialDays.join(",")',context),'1');
});
test('an out-of-range saved day falls back instead of crashing the map',()=>{
  const storage=new Map([['lumina-cafe-v2',JSON.stringify({day:0,scene:'cafe',money:-99})]]);
  const {context}=boot({storage});
  assert.equal(vm.runInContext('state.day',context),1);
  assert.equal(vm.runInContext('state.money',context),60);
  assert.equal(vm.runInContext("objects().some(o=>o.name.includes('undefined'))",context),false);
});

test('the title menu opens the guide and can resume the same game',()=>{
  const {context,ids}=boot();
  assert.equal(ids.get('gameScreen').hidden,true);
  ids.get('showGuide').onclick();
  assert.equal(ids.get('howToPlay').open,true);
  ids.get('howToPlay').open=false;
  ids.get('startGame').onclick();
  assert.equal(ids.get('mainMenu').hidden,true);
  assert.equal(ids.get('gameScreen').hidden,false);
  vm.runInContext("enter('cafe');LUMINA_ARCS.resolveArcChoice(state,'hao',2);nextDay()",context);
  ids.get('backToMenu').onclick();
  assert.equal(ids.get('mainMenu').hidden,false);
  ids.get('startGame').onclick();
  assert.equal(ids.get('progressDay').textContent,'第 2 天');
  assert.equal(ids.get('weekProgress').value,1);
  assert.equal(ids.get('questObjective').textContent,'和許浩看看舊速寫簿');
});

test('the inventory reflects coffee sales and restocking',()=>{
  const {context,ids}=boot();
  ids.get('startGame').onclick();
  vm.runInContext("enter('cafe');interact(objects().find(o=>o.id==='coffee'));serveCafeOrder('classic');close();interact(objects().find(o=>o.id==='stock'));close()",context);
  ids.get('showInventory').onclick();
  assert.equal(ids.get('inventory').open,true);
  assert.equal(ids.get('bagMoney').textContent,'66 元');
  assert.equal(ids.get('bagStock').textContent,'5 份');
});
test('cafe board, orders, and window visit form a coherent service flow',()=>{
  const {context,ids,elements}=boot({withPrelude:true});
  vm.runInContext("enter('cafe')",context);
  assert.equal(ids.get('cafeHud').hidden,false);
  assert.equal(ids.get('cafeSpecial').textContent,'晨光蜂蜜拿鐵');
  assert.equal(ids.get('cafeStock').textContent,'3 份');
  vm.runInContext("interact(objects().find(o=>o.id==='window'))",context);
  assert.match(dialogueText(ids),/窗邊/);
  assert.equal(vm.runInContext('state.time',context),9);
  vm.runInContext("close();interact(objects().find(o=>o.id==='coffee'))",context);
  const choices=elements.find(e=>e.id==='cafeChoices');
  assert.equal(choices.children.length,2);
  assert.match(choices.children[1].textContent,/收入 24 元/);
  choices.children[1].onclick();
  assert.equal(vm.runInContext('state.money',context),84);
  assert.equal(vm.runInContext('state.stock',context),2);
  assert.equal(vm.runInContext('state.energy',context),82);
  assert.equal(ids.get('cafeServed').textContent,'1 杯');
  assert.match(ids.get('cafeSpecial').textContent,/已完成/);
  assert.match(dialogueText(ids),/蜂蜜香/);
  vm.runInContext("close();openPerson('hao')",context);
  assert.match(dialogueText(ids),/今日特調/);
  vm.runInContext("close();openCafeOrder()",context);
  const secondMenu=elements.filter(e=>e.id==='cafeChoices').at(-1);
  assert.equal(secondMenu.children[0].disabled,false);
  assert.equal(secondMenu.children[1].disabled,true);
  assert.equal(vm.runInContext("serveCafeOrder('special')",context),false);
  assert.equal(vm.runInContext('state.money',context),84);
  vm.runInContext("close();leave()",context);
  assert.equal(ids.get('cafeHud').hidden,true);
});
test('cafe menu leaves resources unchanged when an order cannot be made',()=>{
  const {context,elements,ids}=boot();
  vm.runInContext("enter('cafe');state.stock=0;openCafeOrder()",context);
  const choices=elements.find(e=>e.id==='cafeChoices').children;
  assert.equal(choices[0].disabled,true);
  assert.equal(choices[1].disabled,true);
  assert.equal(vm.runInContext("serveCafeOrder('classic')",context),false);
  assert.equal(vm.runInContext('state.money',context),60);
  assert.equal(vm.runInContext('state.coffeeServed',context),0);
  assert.match(ids.get('dialogHelp').textContent,/原料不足/);
});

test('grocery board, daily goods, and care package keep their progress in the save',()=>{
  const storage=new Map(),{context,ids,elements}=boot({storage});
  vm.runInContext("enter('shop')",context);
  assert.equal(ids.get('shopHud').hidden,false);
  assert.equal(ids.get('shopFeatured').textContent,'烤地瓜');
  vm.runInContext("interact(objects().find(o=>o.id==='shelf'))",context);
  assert.match(dialogueText(ids),/鄰居的事/);
  assert.equal(vm.runInContext('state.time',context),9);
  vm.runInContext("close();state.energy=60;interact(objects().find(o=>o.id==='market'))",context);
  const firstMenu=elements.filter(e=>e.id==='shopChoices').at(-1);
  assert.equal(firstMenu.children[0].disabled,false);
  firstMenu.children[0].onclick();
  assert.equal(vm.runInContext('state.money',context),50);
  assert.equal(vm.runInContext('state.energy',context),76);
  assert.equal(vm.runInContext('state.time',context),10);
  assert.equal(ids.get('shopFoodStatus').textContent,'已購買');
  vm.runInContext("close();interact(objects().find(o=>o.id==='market'))",context);
  const secondMenu=elements.filter(e=>e.id==='shopChoices').at(-1);
  assert.equal(secondMenu.children[0].disabled,true);
  assert.equal(secondMenu.children[1].disabled,false);
  secondMenu.children[1].onclick();
  assert.equal(vm.runInContext('state.money',context),42);
  assert.equal(vm.runInContext('state.energy',context),72);
  assert.equal(vm.runInContext('state.kindness',context),1);
  assert.equal(vm.runInContext('state.links.at(-1).to',context),'mei');
  assert.equal(ids.get('shopCareStatus').textContent,'已備妥');
  const loaded=boot({storage});
  assert.equal(vm.runInContext('state.shopFoodDays.includes(1)',loaded.context),true);
  assert.equal(vm.runInContext('state.shopCareDays.includes(1)',loaded.context),true);
  assert.equal(loaded.ids.get('shopHud').hidden,false);
  vm.runInContext("openShopShelf()",loaded.context);
  const savedMenu=loaded.elements.filter(e=>e.id==='shopChoices').at(-1);
  assert.equal(savedMenu.children[0].disabled,true);
  assert.equal(savedMenu.children[1].disabled,true);
});

test('grocery actions reject missing money, energy, and duplicate requests',()=>{
  const {context,elements}=boot();
  vm.runInContext("enter('shop');state.money=7;state.energy=100;openShopShelf()",context);
  const poorMenu=elements.filter(e=>e.id==='shopChoices').at(-1);
  assert.equal(poorMenu.children[0].disabled,true);
  assert.equal(poorMenu.children[1].disabled,true);
  assert.equal(vm.runInContext("chooseShopAction('care')",context),false);
  assert.equal(vm.runInContext('state.time',context),9);
  vm.runInContext("close();state.money=20;state.energy=3;openShopShelf()",context);
  const tiredMenu=elements.filter(e=>e.id==='shopChoices').at(-1);
  assert.equal(tiredMenu.children[1].disabled,true);
  assert.equal(vm.runInContext("chooseShopAction('care')",context),false);
  assert.equal(vm.runInContext('state.kindness',context),0);
});
test('grocery self service remains coherent while Mei visits the cafe',()=>{
  const {context,ids,elements}=boot();
  vm.runInContext("state.day=3;enter('shop')",context);
  assert.equal(vm.runInContext("objects().some(o=>o.id==='mei')",context),false);
  assert.equal(ids.get('shopOpen').textContent,'自助選物');
  vm.runInContext("openShopShelf()",context);
  assert.match(dialogueText(ids),/投幣盒/);
  elements.filter(e=>e.id==='shopChoices').at(-1).children[1].onclick();
  assert.match(dialogueText(ids),/照著美玲留下的清單/);
  assert.equal(vm.runInContext('state.shopCareDays.includes(3)',context),true);
});

test('school lesson, practice card, and save reflect one daily choice',()=>{
  const storage=new Map(),{context,ids,elements}=boot({storage});
  vm.runInContext("enter('school')",context);
  assert.equal(ids.get('schoolHud').hidden,false);
  assert.equal(ids.get('sceneName').textContent,'小鎮小學');
  assert.equal(ids.get('schoolTopic').textContent,'讀懂題目');
  assert.equal(ids.get('schoolAttendance').textContent,'子寧去了咖啡館');
  vm.runInContext("interact(objects().find(o=>o.id==='school-board'))",context);
  assert.match(dialogueText(ids),/先圈出題目/);
  assert.equal(vm.runInContext('state.time',context),9);
  vm.runInContext("close();interact(objects().find(o=>o.id==='school-desk'))",context);
  const first=elements.filter(e=>e.id==='schoolChoices').at(-1);
  assert.match(first.children[0].textContent,/留一張練習卡/);
  first.children[0].onclick();
  assert.equal(vm.runInContext('state.energy',context),92);
  assert.equal(vm.runInContext('state.time',context),10);
  assert.equal(vm.runInContext('state.kindness',context),1);
  assert.equal(vm.runInContext('state.schoolReviewDays.includes(1)',context),true);
  assert.equal(ids.get('schoolWorkStatus').textContent,'已陪練');
  assert.equal(ids.get('schoolCardCount').textContent,'1 張');
  vm.runInContext("close();openSchoolDesk()",context);
  const again=elements.filter(e=>e.id==='schoolChoices').at(-1);
  assert.equal(again.children[0].disabled,true);
  assert.equal(again.children[1].disabled,true);
  assert.equal(vm.runInContext("chooseSchoolWork('class')",context),false);
  const loaded=boot({storage});
  assert.equal(loaded.ids.get('schoolWorkStatus').textContent,'已陪練');
  assert.equal(vm.runInContext('state.schoolReviewDays.includes(1)',loaded.context),true);
});

test('school class notes have a distinct result and need enough energy',()=>{
  const {context,ids,elements}=boot();
  vm.runInContext("state.day=2;enter('school');state.energy=7;openSchoolDesk()",context);
  assert.equal(ids.get('schoolAttendance').textContent,'子寧在教室');
  assert.equal(elements.filter(e=>e.id==='schoolChoices').at(-1).children[1].disabled,true);
  assert.equal(vm.runInContext("chooseSchoolWork('class')",context),false);
  assert.equal(vm.runInContext('state.time',context),9);
  vm.runInContext("close();state.energy=8;openSchoolDesk()",context);
  elements.filter(e=>e.id==='schoolChoices').at(-1).children[1].onclick();
  assert.equal(vm.runInContext('state.energy',context),0);
  assert.equal(vm.runInContext('state.schoolClassDays.includes(2)',context),true);
  assert.equal(vm.runInContext("state.principles.includes('給人方便')",context),true);
  assert.equal(vm.runInContext("state.principles.includes('給人信心')",context),false);
  vm.runInContext("close();interact(objects().find(o=>o.id==='school-notes'))",context);
  assert.match(dialogueText(ids),/1 張練習卡/);
});

test('Ning story changes the old exam and shared notes after the second chapter',()=>{
  const {context,ids,elements}=boot({withPrelude:true});
  vm.runInContext("state.day=2;enter('school');globalThis.LUMINA_RANDOM=()=>.1;openChoiceEvent('exam')",context);
  ids.get('beginConversation').click();
  assert.equal(ids.get('dialog').classList.contains('school-story'),true);
  assert.match(ids.get('speakerRole').textContent,/方子寧的故事 · 考卷上的紅字/);
  elements.filter(e=>e.id==='eventChoices').at(-1).children[0].onclick();
  assert.match(dialogueText(ids),/錯題分成/);
  vm.runInContext("close();openPerson('ning')",context);
  ids.get('beginConversation').click();
  assert.match(dialogueText(ids),/先改一題/);
  vm.runInContext("close();nextDay();enter('school');openChoiceEvent('exam-after')",context);
  assert.match(dialogueText(ids),/錯題當成線索/);
  ids.get('beginConversation').click();
  elements.filter(e=>e.id==='eventChoices').at(-1).children[0].onclick();
  assert.match(dialogueText(ids),/下一位害怕的人/);
  vm.runInContext("close();interact(objects().find(o=>o.id==='school-notes'))",context);
  assert.match(dialogueText(ids),/陪下一個人慢慢找答案/);
});

test('park care is a saved daily choice with distinct path and garden outcomes',()=>{
  const storage=new Map(),{context,ids,elements}=boot({storage});
  vm.runInContext("enter('park')",context);
  assert.equal(ids.get('parkHud').hidden,false);
  assert.equal(ids.get('parkTask').textContent,'清晨的落葉');
  vm.runInContext("interact(objects().find(o=>o.id==='bench'))",context);
  assert.match(dialogueText(ids),/暫時請勿坐/);
  assert.equal(vm.runInContext('state.time',context),9);
  vm.runInContext("close();interact(objects().find(o=>o.id==='park-work'))",context);
  const first=elements.filter(e=>e.id==='parkChoices').at(-1);
  assert.match(first.children[0].textContent,/清理步道/);
  first.children[0].onclick();
  assert.equal(vm.runInContext('state.energy',context),92);
  assert.equal(vm.runInContext('state.time',context),10);
  assert.equal(vm.runInContext('state.kindness',context),1);
  assert.equal(vm.runInContext('state.parkPathDays.includes(1)',context),true);
  assert.equal(vm.runInContext('state.links.at(-1).to',context),'an');
  assert.equal(ids.get('parkWorkStatus').textContent,'步道已整理');
  vm.runInContext("close();openParkWork()",context);
  const again=elements.filter(e=>e.id==='parkChoices').at(-1);
  assert.equal(again.children[0].disabled,true);
  assert.equal(again.children[1].disabled,true);
  assert.equal(vm.runInContext("chooseParkWork('garden')",context),false);
  const loaded=boot({storage});
  assert.equal(vm.runInContext('state.parkPathDays.includes(1)',loaded.context),true);
  assert.equal(loaded.ids.get('parkWorkStatus').textContent,'步道已整理');
});

test('park garden can be tended while An visits the cafe and respects energy',()=>{
  const {context,ids,elements}=boot();
  vm.runInContext("state.day=2;enter('park');state.energy=7;openParkWork()",context);
  assert.equal(ids.get('parkAttendance').textContent,'陳安去了咖啡館');
  assert.equal(vm.runInContext("objects().some(o=>o.id==='an')",context),false);
  assert.equal(elements.filter(e=>e.id==='parkChoices').at(-1).children[1].disabled,true);
  assert.equal(vm.runInContext("chooseParkWork('garden')",context),false);
  vm.runInContext("close();state.energy=8;openParkWork()",context);
  elements.filter(e=>e.id==='parkChoices').at(-1).children[1].onclick();
  assert.match(dialogueText(ids),/值日單/);
  assert.equal(vm.runInContext('state.energy',context),0);
  assert.equal(vm.runInContext('state.parkGardenDays.includes(2)',context),true);
  assert.equal(vm.runInContext("state.principles.includes('給人歡喜')",context),true);
  assert.equal(ids.get('parkCareCount').textContent,'1 天');
  vm.runInContext("close();interact(objects().find(o=>o.id==='park-garden'))",context);
  assert.match(dialogueText(ids),/花圃旁留著你今天用過的小水壺/);
});

test('park bench chapters update scene reading and Chen An dialogue',()=>{
  const {context,ids,elements}=boot({withPrelude:true});
  vm.runInContext("state.day=3;enter('park');globalThis.LUMINA_RANDOM=()=>.1;openChoiceEvent('bench')",context);
  ids.get('beginConversation').click();
  assert.equal(ids.get('dialog').classList.contains('park-story'),true);
  assert.match(ids.get('speakerRole').textContent,/陳安的故事 · 不能坐的長椅/);
  elements.filter(e=>e.id==='eventChoices').at(-1).children[0].onclick();
  assert.match(dialogueText(ids),/重新固定|換好鬆動的木板/);
  vm.runInContext("close();interact(objects().find(o=>o.id==='bench'))",context);
  assert.match(dialogueText(ids),/重新固定/);
  vm.runInContext("close();nextDay();enter('park');openChoiceEvent('bench-after')",context);
  assert.match(dialogueText(ids),/長椅已經固定好/);
  ids.get('beginConversation').click();
  elements.filter(e=>e.id==='eventChoices').at(-1).children[0].onclick();
  vm.runInContext("close();interact(objects().find(o=>o.id==='park-notice'))",context);
  assert.match(dialogueText(ids),/小聚已經約好/);
  vm.runInContext("close();openPerson('an')",context);
  ids.get('beginConversation').click();
  assert.match(dialogueText(ids),/小聚真好/);
});

test('a successful park gathering does not imply an unsafe bench was repaired',()=>{
  const {context,ids}=boot();
  vm.runInContext("state.storyFlags.bench={day:1,success:false,kind:true};state.storyFlags['bench-after']={day:2,success:true,kind:true};enter('park')",context);
  vm.runInContext("interact(objects().find(o=>o.id==='bench'))",context);
  assert.match(dialogueText(ids),/長椅仍圍著提醒繩/);
  vm.runInContext("close();interact(objects().find(o=>o.id==='park-notice'))",context);
  assert.match(dialogueText(ids),/暫停使用/);
});


test('B toggles the backpack during play without interrupting dialogue or typing',()=>{
  const {context,ids,pressKey}=boot();
  pressKey('b');
  assert.equal(Boolean(ids.get('inventory').open),false);
  ids.get('startGame').onclick();
  assert.equal(pressKey('B').defaultPrevented,true);
  assert.equal(ids.get('inventory').open,true);
  pressKey('b',{repeat:true});
  assert.equal(ids.get('inventory').open,true);
  pressKey('b');
  assert.equal(ids.get('inventory').open,false);
  pressKey('b',{ctrlKey:true});
  pressKey('b',{target:ids.get('talk')});
  assert.equal(ids.get('inventory').open,false);
  vm.runInContext("enter('cafe');openPerson('hao')",context);
  pressKey('b');
  assert.equal(ids.get('inventory').open,false);
});

test('M opens the town overview, reports the current position, and leaves other overlays closed',()=>{
  const {context,ids,pressKey}=boot();
  pressKey('m');
  assert.equal(Boolean(ids.get('worldMap').open),false);
  ids.get('startGame').onclick();
  assert.equal(ids.get('overviewLandmarks').children.length,5);
  pressKey('m');
  assert.equal(ids.get('worldMap').open,true);
  assert.equal(ids.get('overviewPlayer').style.left,'28%');
  assert.match(ids.get('overviewLocation').textContent,/微光小鎮/);
  pressKey('e');
  assert.equal(vm.runInContext('state.scene',context),'town');
  pressKey('b');
  assert.equal(Boolean(ids.get('inventory').open),false);
  pressKey('m');
  assert.equal(ids.get('worldMap').open,false);
  pressKey('e');
  assert.equal(vm.runInContext('state.scene',context),'cafe');
  ids.get('showWorldMap').onclick();
  assert.equal(ids.get('worldMap').open,true);
  assert.match(ids.get('overviewLocation').textContent,/微光咖啡館/);
  assert.equal(ids.get('overviewPlayer').style.left,'28%');
  assert.equal(ids.get('overviewPlayer').style.top,'43%');
});

test('the café window reveals each day in the world and the menu has no separate story launcher',()=>{
 const {context,ids}=boot();
 for(const id of ['readWeek','openLetter','letterRoom'])assert.equal(ids.has(id),false);
 ids.get('startGame').onclick();
 vm.runInContext("interact(objects().find(o=>o.id==='cafe'))",context);
 const titles=new Set();
 for(let day=1;day<=7;day++){
  vm.runInContext("interact(objects().find(o=>o.id==='window'))",context);
  assert.equal(ids.get('speakerRole').textContent,`第 ${day} 天 · 窗邊座位`);
  titles.add(ids.get('speaker').textContent);
  vm.runInContext('close()',context);
  if(day<7){
   vm.runInContext("LUMINA_ARCS.resolveArcChoice(state,'hao',2)",context);
   ids.get('rest').onclick();
  }
 }
 assert.equal(titles.size,7);
});

test('a café conversation leaves the rain story available and the letter can be asked about in person',async()=>{
 const {context,ids,elements}=boot();
 vm.runInContext("enter('cafe');LUMINA_ARCS.resolveArcChoice(state,'hao',0,0,1)",context);
 const visit=()=>vm.runInContext("interact(objects().find(o=>o.id==='scene-event'))",context);
 visit();
 assert.equal(ids.get('speaker').textContent,'許浩');
 elements.filter(e=>e.id==='eventChoices').at(-1).children[0].onclick();
 vm.runInContext('close();nextDay()',context);
 visit();
 assert.equal(ids.get('speaker').textContent,'許浩');
 elements.filter(e=>e.id==='eventChoices').at(-1).children[2].onclick();
 vm.runInContext("close();interact(objects().find(o=>o.id==='hao'))",context);
 await elements.filter(e=>e.id==='dialogChoices').at(-1).children.find(b=>b.textContent==='那封信後來怎麼了？').onclick();
 assert.match(dialogueText(ids),/還在我口袋/);
});

test('all six completed resident stories put the recorded choice in the recap and use a natural greeting',()=>{
 for(const id of ['hao','ning','yu','an','mei','gran']){
  const {context,ids}=boot({withPrelude:true});
  context.person=id;
  vm.runInContext("state.day=2;enter(residentSchedule(2)[person]);LUMINA_ARCS.resolveArcChoice(state,person,0,.1,.9);interact(objects().find(o=>o.id===person))",context);
  const completed=vm.runInContext('LUMINA_ARCS.arcLatest(state,person,state.day+1)',context);
  assert.equal(ids.get('speakerRole').textContent,'前情提要');
  assert.equal(ids.get('speaker').textContent,completed.title);
  assert.ok(ids.get('speech').textContent.includes(completed.choice));
  assert.equal(ids.get('conversation').children.length,0);
  ids.get('beginConversation').click();
  const conversation=dialogueText(ids);
  assert.doesNotMatch(conversation,/你選擇|我記得第 \d+ 天/);
  if(id==='an')assert.match(conversation,/那張長椅我還會再巡一遍/);
 }
});

test('Gemini accepts free text for each authored arc round and closes after the final round',async()=>{
 const requests=[];
 const fetch=async(path,req)=>{
  if(path==='/api/config')return {json:async()=>({mode:'Gemini'})};
  requests.push(JSON.parse(req.body));
  return {ok:true,json:async()=>({mode:'Gemini',reply:'好，就照你說的做。',intent:'help',emotion:'neutral',relevance:'related',proposedChoice:0})};
 };
 const {context,ids,elements}=boot({fetch,withPrelude:true});
 await vm.runInContext('dialogueModeReady',context);
 vm.runInContext("enter('cafe');openPerson('hao')",context);
 assert.equal(ids.get('speakerRole').textContent,'前情提要');
 ids.get('beginConversation').click();
 assert.equal(elements.filter(e=>e.id==='eventChoices').at(-1).hidden,true);
 for(const line of ['我陪你收起手機。','我們聊聊下班後的河堤。','我下次也能在這裡陪你。']){
  await vm.runInContext('speak('+JSON.stringify(line)+')',context);
 }
 assert.equal(requests.length,3);
 assert.ok(requests.every(request=>request.context.topicKind==='arc'&&request.context.choiceCount===3));
 assert.equal(vm.runInContext('state.arcFlags.hao[1].turns.length',context),3);
 assert.equal(ids.get('talkForm').classList.contains('hidden'),true);
 assert.match(ids.get('dialogHelp').textContent,/對話已結束/);
});

test('Gemini tells the umbrella outcome as narration after a free-text commitment',async()=>{
 const requests=[];
 const fetch=async(path,req)=>{
  if(path==='/api/config')return {json:async()=>({mode:'Gemini'})};
  requests.push(JSON.parse(req.body));
  return {ok:true,json:async()=>({mode:'Gemini',reply:'謝謝你陪我。',intent:'help',emotion:'neutral',relevance:'related',proposedChoice:0})};
 };
 const {context,ids}=boot({fetch,withPrelude:true});
 await vm.runInContext('dialogueModeReady',context);
 vm.runInContext("enter('cafe');globalThis.LUMINA_RANDOM=()=>.1;openChoiceEvent('rain')",context);
 assert.equal(ids.get('speakerRole').textContent,'前情提要');
 ids.get('beginConversation').click();
 await vm.runInContext("speak('傘借你，我陪你走到車站。')",context);
 assert.equal(requests[0].context.topicKind,'event');
 assert.equal(vm.runInContext('state.storyFlags.rain.success',context),true);
 const outcome=ids.get('conversation').children.find(line=>line.className==='chat-line chat-narrator');
 assert.match(outcome.children[1].textContent,/陪他走過積水/);
 assert.doesNotMatch(outcome.children[1].textContent,/你選擇/);
 assert.match(ids.get('dialogHelp').textContent,/對話已結束/);
});

test('all six residents resume open Gemini conversations and complete without invented actions',async()=>{
 for(const person of ['hao','ning','yu','an','mei','gran']){
  const storage=new Map(),requests=[];
  let response={};
  const fetch=async(path,req)=>{
   if(path==='/api/config')return {json:async()=>({mode:'Gemini'})};
   requests.push(JSON.parse(req.body));
   return {ok:true,json:async()=>({mode:'Gemini',reply:'我想把這件事慢慢說清楚。',intent:'talk',
    emotion:'neutral',relevance:'related',...response})};
  };
  let run=boot({fetch,storage});
  const evalGame=code=>vm.runInContext(code,run.context);
  const open=()=>evalGame("enter(residentSchedule(state.day)."+person+");openPerson('"+person+"')");
  const say=input=>evalGame('speak('+JSON.stringify(input)+')');
  await evalGame('dialogueModeReady');
  open();
  response={closeReason:'goal'};
  await say('我有時間，慢慢說吧。');
  assert.equal(evalGame('liveDialogue.ended'),false);
  assert.equal(evalGame('liveDialogue.view.turn'),0);
  assert.equal(evalGame('state.arcDrafts.'+person+'.choices.length'),0);
  evalGame('close()');
  run=boot({fetch,storage});
  await evalGame('dialogueModeReady');
  open();
  assert.match(dialogueText(run.ids),/我有時間，慢慢說吧/);
  response={arcProgress:'advance'};
  await say('當時最讓你在意的事情是什麼？');
  assert.ok(requests.at(-1).history.some(turn=>turn.content==='我有時間，慢慢說吧。'));
  assert.equal(requests.at(-1).context.arcTurn,0);
  assert.ok(requests.at(-1).context.arcNextBeat);
  assert.equal(evalGame('liveDialogue.view.turn'),1);
  assert.equal(run.context.document.getElementById('eventChoices').hidden,true);
  response={closeReason:'farewell',reply:'好，等一下再接著說。'};
  await say('我先去忙了');
  assert.equal(evalGame('liveDialogue.ended'),true);
  assert.equal(evalGame("LUMINA_ARCS.arcCount(state,'"+person+"')"),0);
  evalGame('close()');
  open();
  assert.equal(evalGame('liveDialogue.view.turn'),1);
  assert.match(dialogueText(run.ids),/好，等一下再接著說/);
  response={arcProgress:'advance'};
  await say('聽到這裡，我能理解你為什麼一直放在心上。');
  assert.equal(evalGame('liveDialogue.view.turn'),2);
  response={arcProgress:'complete',closeReason:'goal',reply:'謝謝你聽我說。我想先自己想想接下來。'};
  await say('今天能聊到這裡就很好，剩下的你可以慢慢想。');
  assert.equal(evalGame("LUMINA_ARCS.arcCount(state,'"+person+"')"),1);
  assert.equal(evalGame('state.arcFlags.'+person+'[1].finalIndex'),null);
  assert.equal(evalGame('state.arcFlags.'+person+'[1].kind'),false);
  assert.equal(evalGame('state.links.length'),0);
  assert.equal(evalGame('state.arcDrafts.'+person),undefined);
  assert.match(run.ids.get('dialogHelp').textContent,/對話已結束/);
  assert.match(dialogueText(run.ids),/我想先自己想想/);
 }
});

test('an old free-text draft is playable in the new chapter structure',()=>{
 const legacy={scene:'cafe',day:1,arcDialogue:{hao:{chapter:1,turns:1,exchanges:[{input:'我在聽。',reply:'我有點累。'}]}}};
 const {context,ids}=boot({storage:new Map([['lumina-cafe-v2',JSON.stringify(legacy)]])});
 vm.runInContext("openResidentArc('hao')",context);
 assert.equal(vm.runInContext('liveDialogue.view.turn',context),1);
 assert.match(dialogueText(ids),/我在聽/);
});

test('a Gemini interruption offers three offline replies at the same story beat',async()=>{
 const fetch=async path=>path==='/api/config'?{json:async()=>({mode:'Gemini'})}:{ok:false};
 const {context,ids}=boot({fetch});
 await vm.runInContext('dialogueModeReady',context);
 vm.runInContext("enter('cafe');openPerson('hao')",context);
 await vm.runInContext("speak('我願意陪你說一會兒。')",context);
 const options=context.document.getElementById('eventChoices');
 assert.equal(options.hidden,false);
 assert.equal(options.children.length,3);
 assert.equal(ids.get('talkForm').classList.contains('hidden'),true);
 assert.match(ids.get('dialogHelp').textContent,/已切換為離線選擇/);
 assert.equal(vm.runInContext('liveDialogue.view.turn',context),0);
 options.children[1].onclick();
 assert.equal(vm.runInContext('liveDialogue.view.turn',context),1);
 assert.equal(context.document.getElementById('eventChoices').children.length,3);
});

test('a resident pair can finish a shared story through free text',async()=>{
 const fetch=async(path,req)=>{
  if(path==='/api/config')return {json:async()=>({mode:'Gemini'})};
  const {context:contextData}=JSON.parse(req.body);
  assert.equal(contextData.topicKind,'joint');
  const progress=contextData.arcTurn===0?{arcProgress:'advance'}:{arcProgress:'complete',closeReason:'goal'};
  return {ok:true,json:async()=>({mode:'Gemini',reply:'我想先聽聽她怎麼想。',intent:'talk',
   emotion:'neutral',relevance:'related',...progress})};
 };
 const {context,ids}=boot({fetch});
 await vm.runInContext('dialogueModeReady',context);
 vm.runInContext("state.day=4;enter('cafe');for(const id of ['hao','ning'])state.arcFlags[id]={1:{day:1,title:'第一段',choice:'聽',success:true},2:{day:2,title:'第二段',choice:'聽',success:true}};openJoint('hao-ning')",context);
 assert.equal(context.document.getElementById('eventChoices').hidden,true);
 await vm.runInContext("speak('你們有遇到很像的困難嗎？')",context);
 assert.equal(vm.runInContext('liveDialogue.view.turn',context),1);
 await vm.runInContext("speak('今天就聊到這裡，紙怎麼用由你們決定吧。')",context);
 assert.equal(vm.runInContext("state.jointFlags['hao-ning'].acted",context),false);
 assert.match(ids.get('dialogHelp').textContent,/對話已結束/);
});

test('limited side stories match resident schedules and stay out of the marker and count on other days',()=>{
 const {context,ids}=boot({withPrelude:true});
 const run=code=>vm.runInContext(code,context);
 const impossible=run("Object.values(LUMINA_STORY.storyDefinitions()).filter(event=>event.day&&residentSchedule(event.day)[event.owner]!==event.scene)");
 assert.equal(impossible.length,0);
 const available=()=>run("LUMINA_STORY.storyCandidates(state,'cafe',['hao']).some(event=>event.id==='rain')");
 run("enter('cafe')");
 assert.equal(available(),true);
 assert.equal(run("objects().find(o=>o.id==='scene-event').eventId"),'rain');
 run("interact(objects().find(o=>o.id==='scene-event'))");
 assert.match(ids.get('dialogHelp').textContent,/今日限定/);
 run("close();nextDay();openChoiceEvent('rain')");
 assert.equal(available(),false);
 assert.equal(run("talking"),null);
 assert.equal(run("LUMINA_STORY.storyCandidates(state,'cafe',['hao']).some(event=>event.id==='rain-after')"),false);
 assert.match(ids.get('questSideCount').textContent,/^今日尚可觸發支線 \d+ 件$/);
 run("state.day=5;enter('cafe');openChoiceEvent('life-28')");
 assert.equal(run('talking'),null);
 run("nextDay();openChoiceEvent('life-28')");
 assert.equal(ids.get('speaker').textContent,'新客上門');
 run("close();nextDay();openChoiceEvent('life-28')");
 assert.equal(run('talking'),null);
});
