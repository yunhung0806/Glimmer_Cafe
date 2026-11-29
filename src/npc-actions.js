/* Scripted choices and matching free text share the same offline state transition. */
const actionDice=()=>globalThis.LUMINA_RANDOM?.()??Math.random;
const NPC_ACTIONS={
 ning:{label:'陪子寧整理錯題',title:'一起整理錯題',energy:5,principles:['給人信心','做好事'],success:'子寧把錯題分成三類，第一次說出「我知道下一步要練什麼了」。',failure:'子寧今天還無法專心，但把考卷留在桌上，答應明天再一起看。',next:'an',keywords:/錯題|考卷|複習|讀書|陪.*念|幫.*考試/},
 yu:{label:'陪雨柔規劃剩食分享',title:'規劃剩食分享',energy:5,principles:['存好心','給人方便'],success:'雨柔寫下分享時間，開始把剩餘麵包留給需要的人。',failure:'雨柔擔心保存與衛生，決定先試一小批，再聽居民回饋。',next:'gran',keywords:/麵包|剩食|分享|烘焙|幫.*店/},
 an:{label:'協助陳安檢查長椅',title:'檢查公園長椅',energy:6,principles:['做好事','給人方便'],success:'陳安確認鬆動的木板，先立起提醒牌，再找居民一起修理。',failure:'木板比預想更舊，陳安先封住座位，避免有人受傷。',next:'gran',keywords:/長椅|公園|木板|修理|修.*椅/},
 mei:{label:'陪美玲寫社區公告',title:'寫下社區公告',energy:4,principles:['說好話','給人希望'],success:'美玲把互助公告貼在店門口，第一張回應很快出現。',failure:'美玲覺得措辭還不夠溫和，留下草稿，想再聽聽鄰居的意見。',next:'yu',keywords:/公告|留言|鄰居|社區|店門/},
 hao:{label:'聽許浩說工作與那封信',title:'聽見疲憊',energy:3,principles:['存好心','給人希望'],success:'許浩終於把沒說出口的擔心講完，決定今晚準時回家。',failure:'許浩還沒準備好說完，但願意下次再來喝一杯咖啡。',next:'ning',keywords:/加班|工作|疲憊|那封信|傾聽|聽.*說/},
 gran:{label:'陪周奶奶整理老照片',title:'整理小鎮舊照',energy:4,principles:['給人歡喜','做好事'],success:'周奶奶找出咖啡館開張那年的照片，決定把故事分享給年輕居民。',failure:'照片有些模糊，周奶奶先把記得的名字寫在背面。',next:'mei',keywords:/奶奶|照片|以前|老街|陪.*聊/}
};
const NPC_CONFIDENCES={
 ning:{label:'聽聽子寧不敢說的擔心',reply:'子寧把筆記翻到最後一頁：「我最怕的不是寫錯，是大家覺得我只會寫錯。」她請你先不要替她回答。',next:'子寧先向同學問了一道自己不懂的題；她說開口時手還會抖，但沒有再把筆記合上。',gathering:'子寧把一張寫著「我也會問問題」的卡放到桌邊。'},
 yu:{label:'聽聽雨柔對分享的顧慮',reply:'雨柔說以前答應過每天留麵包，忙起來卻做不到；她不想讓等候的人再失望。',next:'雨柔把能做到的份量和時間寫清楚，先試一週；晚到的人也看得懂下一次何時能來。',gathering:'雨柔只帶來承諾能照顧好的麵包，取用時間寫在小卡上。'},
 an:{label:'聽聽陳安為何總先檢查安全',reply:'陳安說自己曾急著把椅子修好，差點讓人坐上尚未固定的木板；他不想再用熱心掩蓋風險。',next:'陳安把未確認的地方標在巡園圖上，邀志工先一起檢查，再決定何時開放。',gathering:'陳安指著地圖說明仍不能坐的地方，居民也知道哪些路可以安心走。'},
 mei:{label:'聽聽美玲不敢貼出的便條',reply:'美玲留著一張求助紙條，擔心張貼後大家會猜出是誰寫的；她想先問寫紙條的人。',next:'美玲徵得同意，只把能公開的需要改寫在公告上；原紙條收進櫃台抽屜。',gathering:'美玲帶來匿名的互助清單，沒有替任何人公開求助的原因。'},
 hao:{label:'聽聽許浩沒畫完的那頁',reply:'許浩說那頁空白不是忘了畫，而是還不知道要不要把車站裡的人畫進去。你們決定先讓它保持空白。',next:'許浩在空白頁角落寫下日期，沒有急著補完那個人；他願意再把畫簿帶來。',gathering:'許浩把畫簿放在窗邊，只展示自己願意讓大家看的那一頁。'},
 gran:{label:'聽聽周奶奶照片背面的空白',reply:'周奶奶說有些舊照片背面沒寫名字，是因為當年不知道對方願不願被記下；她希望先問過人。',next:'周奶奶把照片分成可分享和只留給自己的兩盒，空白的背面仍等主人自己決定。',gathering:'周奶奶帶來取得同意的照片，請新朋友自己選要不要留下名字。'}
};
const NPC_CONFIDENCE_TRACES={
 ning:'共用筆記多了一道標著「可以問我」的題，子寧沒有再把那一頁合上。',
 yu:'分享桌旁寫清楚今天能留下的份量與時間，沒有讓晚到的人白等。',
 an:'巡園圖把尚未確認安全的位置圈出來，居民知道先繞行。',
 mei:'櫃台只放著經同意公開的互助資訊，私人便條仍收在抽屜。',
 hao:'窗邊畫簿留著那一頁空白，許浩自己決定何時再畫。',
 gran:'老照片分成可分享與私藏兩盒，背面的名字留給主人決定。'
};
function confidenceLine(state,id){const record=state.npcActionFlags?.[`confidence-${id}`],later=Object.values(state.arcFlags?.[id]||{}).some(arc=>arc?.day>record?.day);return record?.day<state.day&&!later?NPC_CONFIDENCES[id]?.next||'':''}
const ACTION_MEMORY_LINES={
 ning:['我把錯題分好了。下次複習時，我知道要先看哪一類。','我今天有點讀不下去。我把考卷先留著，明天再看一題。'],
 yu:['我寫好分享時間了。這幾份先留給有需要的人。','保存的事我還得想一想。先試一小批，我比較放心。'],
 an:['提醒牌已經立好了。我再找人一起檢查木板，確定安全才開放。','木板比我想的還舊。我先把座位封起來，免得有人受傷。'],
 mei:['公告一貼上去就有人回應了。改天讓我跟你說是誰先開口的。','公告我先留了草稿。想再聽幾個街坊怎麼說，才知道哪句該改。'],
 hao:['話說出口之後，我鬆了一口氣。今晚想試試準時回家。','我那天還有些話沒說出口。你有空的話，我們下次再坐一會兒。'],
 gran:['我找著咖啡館開張那年的照片啦。下次想帶給年輕人瞧瞧。','有幾張照片模糊了。我先把想得起來的名字寫在背面。']
};
function actionMemoryLine(id,success){return ACTION_MEMORY_LINES[id][success?0:1]}
function npcActionPrompts(state,id){const action=NPC_ACTIONS[id],done=state.npcActionFlags?.[id],trust=state.npcTrust?.[id]||0,items=[{id:'checkin',label:trust>=2?'最近願意多說一點了嗎？':'你最近怎麼樣？'},{id:done?'reflect':'help',label:done?'上次一起做的事，後來怎麼樣？':action.label},{id:'memory',label:'可以聊聊你的過去嗎？'}];if(trust>=2&&!state.npcActionFlags?.[`confidence-${id}`])items.push({id:'confidence',label:NPC_CONFIDENCES[id].label});return items}
function matchNpcAction(state,id,text){if(/記憶|回憶|過去|故事/.test(text))return 'memory';if(/心事|不敢說|顧慮/.test(text))return (state.npcTrust?.[id]||0)>=2?'confidence':'checkin';if(/上次|後來|之後/.test(text)&&state.npcActionFlags?.[id])return 'reflect';if(/最近|還好|怎麼樣|需要我|可以幫|能幫|怎麼幫/.test(text))return 'checkin';if(NPC_ACTIONS[id]?.keywords.test(text)||/我會幫|我來幫|我會陪|我陪你|我願意陪|一起做|陪你做|協助你/.test(text))return 'help';if(/希望|未來|接下來/.test(text))return 'vision';return null}
function resolveNpcAction(state,id,actionId,roll=actionDice(),propagationRoll=actionDice()){
  const action=NPC_ACTIONS[id];if(!action||!['checkin','help','reflect','memory','vision','confidence'].includes(actionId))throw Error('無效的對話行動');state.npcActionFlags??={};state.npcTrust??={};state.npcMemory??={};state.npcTalk??={};state.helped??=[];const done=state.npcActionFlags[id];
 if(actionId==='memory')return {type:'memory',text:'對方同意你聽聽那段往事。'};
 if(actionId==='confidence'){const key=`confidence-${id}`,record=state.npcActionFlags[key];if(record)return {type:'talk',text:confidenceLine(state,id)||NPC_CONFIDENCES[id].reply};if((state.npcTrust[id]||0)<2)return {type:'talk',text:'謝謝你願意聽。這件事我還想再想想，過幾天我們再聊。'};state.npcActionFlags[key]={day:state.day};state.npcMemory[id]??=[];state.npcMemory[id].push({eventId:key,title:'願意說出的心事',day:state.day,choice:NPC_CONFIDENCES[id].label,success:true,kind:false});return {type:'talk',text:NPC_CONFIDENCES[id].reply}}
 if(actionId==='checkin'){
  const key=`checkin-${id}-${state.day}`;
  const narration=globalThis.LUMINA_STORY?.townRippleLine(state,id)||'';
  const reply=done?actionMemoryLine(id,done.success):'我會慢慢想清楚自己需要什麼。';
  if(state.npcActionFlags[key])return {type:'talk',text:`謝謝你今天又問我。${reply}`,narration};
  state.npcActionFlags[key]=true;
  state.npcTrust[id]=(state.npcTrust[id]||0)+1;
  return {type:'talk',text:done?`謝謝你還記得。${reply}`:'謝謝你先停下來聽我說。今天能有人問一句「還好嗎」，我就有力氣往前走一點。',narration};
 }
 if(actionId==='vision'){const key=`vision-${id}`;if(!state.npcActionFlags[key]){state.npcActionFlags[key]=true;state.npcTrust[id]=(state.npcTrust[id]||0)+1;state.npcMemory[id]??=[];state.npcMemory[id].push({eventId:key,title:'小鎮的願望',day:state.day,choice:'問起未來的願望',success:true,kind:false})}return {type:'talk',text:`我希望小鎮的人在需要時，能像今天這樣願意先開口問一句。${done?actionMemoryLine(id,done.success):''}`}};
 if(actionId==='reflect')return {type:'talk',text:done?`上次「${action.title}」後，${actionMemoryLine(id,done.success)}`:'我們還沒有一起處理那件事；也許可以先聽聽彼此需要什麼。'};
 if(done)return {type:'talk',text:`我記得你上次陪我「${action.title}」。那份心意我還留著，今天可以把心力留給下一件需要處理的事。`};
 if(state.energy<action.energy)return {type:'talk',text:'你今天看起來很累，先休息，再一起做這件事吧。'};
   const success=roll<.8,eventId=`event-${++state.eventSerial}`,outcome=success?action.success:action.failure;state.energy-=action.energy;state.time=Math.min(20,(state.time||9)+1);state.kindness++;if(!state.helped.includes(id))state.helped.push(id);state.principles=[...new Set([...(state.principles||[]),...action.principles])];state.npcActionFlags[id]={day:state.day,success,title:action.title};state.npcTrust[id]=(state.npcTrust[id]||0)+1;state.events.push({id:eventId,title:action.title,day:state.day,scene:state.scene,choice:action.label,success,outcome,parent:null,owner:id,npcAction:true});state.npcMemory[id]??=[];state.npcMemory[id].push({eventId:`npc-${id}`,title:action.title,day:state.day,choice:action.label,success,kind:true,outcome});state.links.push({from:'player',to:id,action:action.title,origin:eventId,id:eventId});let propagated=false;if(success&&propagationRoll<.65){const nextId=`event-${++state.eventSerial}`;state.links.push({from:id,to:action.next,action:`${action.title}後主動互助`,origin:eventId,id:nextId});state.events.push({id:nextId,title:'居民傳遞善意',day:state.day,scene:state.scene,success:true,parent:eventId,npcAction:true});state.community++;propagated=true}return {type:'action',text:outcome,success,propagated,title:action.title}
}
window.LUMINA_NPC_ACTIONS={definitions:NPC_ACTIONS,actionMemoryLine,confidences:NPC_CONFIDENCES,confidenceTraces:NPC_CONFIDENCE_TRACES,npcActionPrompts,matchNpcAction,resolveNpcAction,confidenceLine};
