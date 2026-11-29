import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function setup(){
 const context={LUMINA_ARCS:{arcCount:(state,id)=>state.counts[id]||0}};context.window=context;vm.createContext(context);
 for(const file of ['src/interiors.js','src/joint-stories.js'])vm.runInContext(fs.readFileSync(new URL(`../${file}`,import.meta.url),'utf8'),context,{filename:file});
 const state={day:7,scene:'cafe',finished:false,gathering:null,counts:{hao:2,ning:2,yu:2,an:2,mei:2,gran:2},jointFlags:{},jointDrafts:{},events:[],eventSerial:0,npcMemory:{},links:[],principles:[],kindness:0,community:0,energy:100,time:9};
 return {interiors:context.LUMINA_INTERIORS,joint:context.LUMINA_JOINT,state};
}

test('all interiors have traversable floors, meaningful collision, and sliding movement',()=>{
 const {interiors}=setup();for(const scene of ['cafe','school','bakery','shop','park','memory']){
  assert.equal(interiors.canWalk(scene,15,75),true,`${scene} entrance`);
  assert.equal(interiors.canWalk(scene,1,60),false,`${scene} wall`);
  assert.equal(interiors.canWalk(scene,2,78),true,`${scene} door tile`);
  assert.equal(interiors.canWalk(scene,50,75),true,`${scene} main aisle`);
 }
 assert.equal(interiors.canWalk('cafe',80,25),false);
 assert.equal(interiors.canWalk('park',80,53),false);
 assert.equal(interiors.rooms.cafe.solid[4][25],true);
 let sliding=false;
 for(let y=18;y<85&&!sliding;y+=2)for(let x=8;x<92&&!sliding;x+=2){
  if(!interiors.canWalk('cafe',x,y))continue;
  const [nextX,nextY]=interiors.move('cafe',x,y,1,1,.05);
  sliding=(nextX===x&&nextY>y)||(nextY===y&&nextX>x);
 }
 assert.equal(sliding,true,'the actor can slide along furniture');
});

test('each scene paints pixel floor and furnishings from its tile layout',()=>{
 const {interiors}=setup();
 for(const scene of ['cafe','school','bakery','shop','park','memory']){
  const colors=new Set(),rectangles=[];
  const context={fillRect(x,y,w,h){rectangles.push([x,y,w,h]);colors.add(this.fillStyle)}};
  interiors.draw({getContext:()=>context},scene,15,75,'down',-1);
  assert.ok(rectangles.length>interiors.cols*interiors.rows,scene);
  assert.ok(colors.has(interiors.rooms[scene].colors.floor),scene);
  assert.ok(colors.has(interiors.rooms[scene].colors.edge),scene);
  assert.ok(interiors.rooms[scene].furniture.length>=5,scene);
 }
});

test('shared-story trace labels sit on walkable indoor tiles',()=>{
 const {interiors}=setup();
 for(const [scene,x,y] of [['cafe',48,68],['school',50,76],['bakery',50,76],['shop',51,75],['park',45,70]])
  assert.equal(interiors.canWalk(scene,x,y),true,`${scene} trace marker`);
});

test('six memory rooms have distinct furniture, safe entrances, and reachable clues',()=>{
 const {interiors}=setup(),signatures=new Set();
 for(const id of ['hao','ning','yu','an','mei','gran']){
  const world={memoryOwner:id},room=interiors.roomFor('memory',world);
  signatures.add(JSON.stringify(room.furniture));
  assert.equal(interiors.canWalk('memory',15,75,world),true,id);
  const queue=[[15,75]],seen=new Set(['15,75']);let head=0;
  while(head<queue.length){
   const [x,y]=queue[head++];
   for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){
    const nx=x+dx,ny=y+dy,key=nx+','+ny;
    if(!seen.has(key)&&interiors.canWalk('memory',nx,ny,world)){seen.add(key);queue.push([nx,ny])}
   }
  }
  for(const [index,point] of interiors.memoryCluePositions[id].entries()){
   assert.ok(queue.some(([x,y])=>Math.hypot(x-point[0],y-point[1])<16),`${id} clue ${index+1}`);
  }
 }
 assert.equal(signatures.size,6);
});

test('story results paint distinct pixels and resident patrols stay on open tiles',()=>{
 const {interiors}=setup();
 const paint=(scene,world)=>{
  const pixels=[];
  const context={fillRect(x,y,w,h){pixels.push([this.fillStyle,x,y,w,h])}};
  interiors.draw({getContext:()=>context},scene,15,75,'down',-1,[],world);
  return pixels;
 };
 const initial=paint('cafe',{storyFlags:{},weekProjects:{}});
 const after=paint('cafe',{storyFlags:{rain:{success:true},'rain-after':{success:true}},weekProjects:{hao:{choice:0}}});
 assert.ok(after.length>initial.length);
 assert.ok(after.some(([color])=>color==='#6b9c8c'));
 const repaired=paint('park',{storyFlags:{bench:{success:true}}});
 const unsafe=paint('park',{storyFlags:{bench:{success:false}}});
 assert.notDeepEqual(repaired,unsafe);
 for(const [scene,id,x,y] of [['cafe','hao',55,47],['school','ning',67,48],['bakery','yu',67,48],['shop','mei',63,74],['park','an',67,48]]){
  const points=Array.from({length:33},(_,i)=>interiors.residentPosition(scene,id,x,y,i/4,{}));
  assert.ok(points.every(([px,py])=>interiors.canWalk(scene,px,py)),`${scene} patrol`);
  assert.ok(points.some(point=>Math.hypot(point[0]-points[0][0],point[1]-points[0][1])>0.5),`${scene} moves`);
 }
});

test('all fifteen distinct pair scenes unlock only when residents meet and have talked',()=>{
 const {joint,state}=setup();assert.equal(joint.candidates(state,Object.keys(state.counts)).length,15);
 const pairs=Object.values(joint.stories).map(story=>[...story.people].sort().join('-'));
 assert.equal(new Set(pairs).size,15);
 for(const [id,story] of Object.entries(joint.stories)){
  assert.equal(story.first.length,3,id);
  assert.equal(story.choices.length,3,id);
  assert.equal(story.outcomes.length,3,id);
  assert.equal(story.outcomes[0].length,2,id);
  assert.equal(story.outcomes[1].length,2,id);
  assert.equal(story.outcomes[2].length,1,id);
  state.day=story.day;
  assert.equal(joint.view(state,id,story.people).choices.length,3);
  state.day=story.day-1;assert.equal(joint.available(state,id,story.people),false);
  state.day=story.day;assert.equal(joint.available(state,id,story.people),true);
  assert.equal(joint.available(state,id,[story.people[0]]),false);
  state.counts[story.people[1]]=1;assert.equal(joint.available(state,id,story.people),false);state.counts[story.people[1]]=2;
 }
});

test('every pair outcome leaves a scene trace and an authored next encounter',()=>{
 const scenes=['cafe','school','bakery','shop','park'];
 for(const [id,story] of Object.entries(setup().joint.stories))for(const [choice,roll] of [[0,.1],[0,.9],[1,.1],[1,.9],[2,.1]]){
  const {joint,state,interiors}=setup();state.day=story.day;
  joint.advance(state,id,0,0,story.people);
  joint.advance(state,id,choice,1,story.people,roll);
  const trace=scenes.flatMap(scene=>joint.traces(state,scene).map(item=>({...item,scene}))).find(item=>item.id===id);
  assert.ok(trace,`${id} choice ${choice} trace`);
  assert.equal(trace.acted,choice!==2);
  assert.equal(trace.success,choice!==2&&roll<.75);
  const pixels=[];const context={fillRect(x,y,w,h){pixels.push([this.fillStyle,x,y,w,h])}};
  interiors.draw({getContext:()=>context},trace.scene,15,75,'down',-1,[],state);
  assert.ok(pixels.some(([color])=>color===(choice===2?'#8ca2a1':roll<.75?'#79ae89':'#cd9a6b')),`${id} visible result`);
  if(story.day<7){
   state.day++;
   const first=joint.nextDayLines(state,story.people[0]),second=joint.nextDayLines(state,story.people[1]);
   assert.ok(first.length&&second.length,`${id} next encounter`);
   assert.notEqual(first[0],second[0],`${id} individual voices`);
   assert.notEqual(first[0],state.jointFlags[id].outcome,`${id} consequence beyond recap`);
  }
 }
});

test('a pair discussion resumes after serialization and carries success into both memories',()=>{
 const {joint,state}=setup(),id='hao-ning',present=['hao','ning'];state.day=4;
 const first=joint.advance(state,id,1,0,present);assert.equal(first.complete,false);assert.equal(state.events.length,0);
 const resumed=JSON.parse(JSON.stringify(state));assert.equal(joint.view(resumed,id,present).turn,1);
 const result=joint.advance(resumed,id,0,1,present,.1);assert.equal(result.success,true);
 assert.equal(resumed.jointFlags[id].first,joint.stories[id].first[1][0]);
 assert.match(resumed.npcMemory.hao.at(-1).outcome,/窗邊/);
 assert.equal(resumed.npcMemory.ning.at(-1).outcome,resumed.npcMemory.hao.at(-1).outcome);
 assert.equal(resumed.community,1);assert.equal(resumed.links.length,3);
 assert.equal(joint.view(resumed,id,present),null);
 assert.throws(()=>joint.advance(resumed,id,0,1,present));
});

test('the shared-story board offers a saved draft before new pair scenes',()=>{
 const {joint,state}=setup();
 joint.advance(state,'mei-gran',1,0,['mei','gran']);
 assert.equal(joint.candidates(state,Object.keys(state.counts))[0],'mei-gran');
});

test('failed and declined pair actions keep factual outcomes and do not invent mutual aid',()=>{
 const {joint,state}=setup();state.day=5;
 joint.advance(state,'hao-an',0,0,['hao','an']);joint.advance(state,'hao-an',1,1,['hao','an'],.9);
 assert.equal(state.jointFlags['hao-an'].success,false);assert.equal(state.community,0);
 assert.match(state.jointFlags['hao-an'].outcome,/安全確認/);
 state.day=7;joint.advance(state,'yu-gran',0,0,['yu','gran']);joint.advance(state,'yu-gran',2,1,['yu','gran'],.1);
 assert.equal(state.jointFlags['yu-gran'].acted,false);assert.equal(state.kindness,1);
 assert.equal(state.links.filter(link=>link.origin==='event-2').length,0);
 assert.match(joint.recap(state).join('\n'),/自己試做/);
 state.gathering={choice:0};assert.equal(joint.candidates(state,Object.keys(state.counts)).length,0);
});
test('damaged or stale shared-conversation drafts cannot skip a turn or block a route',()=>{
 const {joint,state}=setup();state.jointFlags=['broken'];state.jointDrafts={'hao-ning':{day:7,first:99},unknown:{day:7,first:0}};joint.ensure(state);
 assert.equal(Object.keys(state.jointFlags).length,0);assert.equal(Object.keys(state.jointDrafts).length,0);
 assert.equal(joint.view(state,'hao-ning',['hao','ning']).turn,0);
 assert.throws(()=>joint.advance(state,'hao-ning',0,1,['hao','ning']));
});
