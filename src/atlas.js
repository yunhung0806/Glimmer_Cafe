/* A separate collection survives a new seven-day game without changing its save. */
const ATLAS_KEY='lumina-story-atlas-v1';
const ATLAS_LIMIT=5000;
const ATLAS_PEOPLE={hao:'許浩',ning:'子寧',yu:'雨柔',an:'陳安',mei:'美玲',gran:'周奶奶'};
const atlasText=(value,max=360)=>typeof value==='string'?value.slice(0,max):'';
function atlasRead(storage){
 try{const raw=JSON.parse(storage.getItem(ATLAS_KEY)||'[]');if(!Array.isArray(raw))return [];
  return raw.slice(-ATLAS_LIMIT).filter(item=>item&&typeof item==='object'&&typeof item.id==='string'&&typeof item.title==='string'&&typeof item.choice==='string').map(item=>({id:atlasText(item.id,64),title:atlasText(item.title,100),scene:atlasText(item.scene,20),owner:atlasText(item.owner,20),partner:atlasText(item.partner,20),choice:atlasText(item.choice,240),outcome:atlasText(item.outcome),success:item.success===true,day:Number.isInteger(item.day)?Math.min(7,Math.max(1,item.day)):1,kind:atlasText(item.kind,16)}));
 }catch{return []}
}
function atlasCapture(state,storage){
 const signature=item=>JSON.stringify([item.kind,item.id,item.choice,item.success,item.outcome]),entries=atlasRead(storage),seen=new Set(entries.map(signature)),definitions=globalThis.LUMINA_STORY?.storyDefinitions()||{};
 const add=item=>{const key=signature(item);if(!seen.has(key)){entries.push(item);seen.add(key)}};
 for(const [id,flag] of Object.entries(state.storyFlags||{})){
  const def=definitions[id];if(!def||!flag||typeof flag.choice!=='string'||!Number.isInteger(flag.day)||flag.day<1||flag.day>7)continue;
  const event=(state.events||[]).find(record=>record.title===def.title&&record.day===flag.day&&record.owner===def.owner&&record.choice===flag.choice);
  add({id,title:def.title,scene:def.scene,owner:def.owner,choice:flag.choice,outcome:atlasText(event?.outcome||''),success:flag.success===true,day:flag.day,kind:'event'});
 }
 for(const [owner,days] of Object.entries(state.arcFlags||{})){
  if(!ATLAS_PEOPLE[owner]||!days||typeof days!=='object')continue;
  Object.values(days).filter(record=>record&&Number.isInteger(record.day)&&typeof record.title==='string'&&typeof record.choice==='string').sort((a,b)=>a.day-b.day).forEach((record,index)=>add({id:`arc-${owner}-${index+1}`,title:record.title,scene:'',owner,choice:record.choice,outcome:atlasText(record.text||''),success:record.success===true,day:record.day,kind:'arc'}));
 }
 for(const owner of Object.keys(ATLAS_PEOPLE)){
  const record=state.npcActionFlags?.[`confidence-${owner}`],def=globalThis.LUMINA_NPC_ACTIONS?.confidences[owner];
  if(record&&def)add({id:`confidence-${owner}`,title:`${ATLAS_PEOPLE[owner]}願意說出的心事`,scene:'',owner,choice:def.label,outcome:atlasText(def.reply),success:true,day:record.day,kind:'confidence'});
 }
 for(const [id,record] of Object.entries(state.jointFlags||{}))if(globalThis.LUMINA_JOINT?.stories[id]&&record&&typeof record.choice==='string'&&Number.isInteger(record.day)&&record.day>=1&&record.day<=7)add({id:`joint-${id}`,title:record.title,scene:'cafe',owner:record.people?.[0]||'',partner:record.people?.[1]||'',choice:record.choice,outcome:atlasText(record.outcome),success:record.success===true,day:record.day,kind:'joint'});
 const ending=state.ending;
 if(state.finished&&ending&&globalThis.LUMINA_ENDINGS?.rules.some(rule=>rule.id===ending.id&&rule.title===ending.title))add({id:`ending-${ending.id}`,title:ending.title,scene:'',owner:'',choice:'完成七日故事',outcome:atlasText(ending.text),success:true,day:7,kind:'ending'});
 const saved=entries.slice(-ATLAS_LIMIT);
 try{storage.setItem(ATLAS_KEY,JSON.stringify(saved))}catch{}
 return saved;
}
function atlasProgress(entries){
 const events=Object.keys(globalThis.LUMINA_STORY?.storyDefinitions()||{}),arcIds=Object.keys(ATLAS_PEOPLE).flatMap(owner=>Array.from({length:7},(_,index)=>`arc-${owner}-${index+1}`)),jointIds=Object.keys(globalThis.LUMINA_JOINT?.stories||{}).map(id=>`joint-${id}`),endingIds=(globalThis.LUMINA_ENDINGS?.rules||[]).map(rule=>`ending-${rule.id}`);
 const count=(kind,ids)=>{const known=new Set(ids);return {seen:new Set(entries.filter(item=>item.kind===kind&&known.has(item.id)).map(item=>item.id)).size,total:ids.length}};
 const event=count('event',events);
 return {seen:event.seen,total:event.total,branches:entries.length,events:event,arcs:count('arc',arcIds),joints:count('joint',jointIds),endings:count('ending',endingIds)};
}
function atlasClearHistory(state,storage){try{storage.setItem(ATLAS_KEY,'[]')}catch{}return atlasCapture(state,storage)}
window.LUMINA_ATLAS={key:ATLAS_KEY,read:atlasRead,capture:atlasCapture,progress:atlasProgress,clearHistory:atlasClearHistory};
