/* Five resident pairs share authored, resumable two-turn scenes. */
(function(root){
 const names={hao:'許浩',ning:'子寧',yu:'雨柔',an:'陳安',mei:'美玲',gran:'周奶奶'};
 const stories={
  'hao-ning':{day:4,people:['hao','ning'],title:'窗邊的第一步',opening:'子寧攤開錯題，許浩拿著空白紙，兩人都在等對方先說話。',prompt:'你想先讓他們談哪件事？',first:[['請子寧說一題最難開始的題目','子寧指著第一行：「這裡我總是不敢寫。」許浩把紙轉過來，願意先聽。'],['請許浩說說工作卡住的時候','許浩說起改了三次的企劃。子寧笑了：「原來大人也會重寫。」'],['先讓兩人安靜坐一會兒','兩人先喝完半杯熱茶，才各自把紙推到桌子中央。']],closing:'他們想留一張能讓下一位來客也敢開始的紙。',choices:[['陪他們寫下「先做一小步」',4],['幫忙把題目和企劃分成小段',6],['讓兩人自己決定要不要留下',0]],outcomes:[['子寧寫下第一步提示，許浩也留下一張重寫計畫。窗邊多了兩張可以借看的紙。','寫到一半時兩人仍找不到合適的開頭，決定各自帶回去修改。窗邊只留下空白紙。'],['他們各自圈出能先完成的一段，約好下次來看彼此進展。','兩人的時間沒有對上，紙張先收進資料夾，約好改天再一起整理。'],['子寧把一張空白紙留在桌上；許浩說，誰想開始時都可以用。']]},
  'hao-an':{day:5,people:['hao','an'],title:'下班後的散步路',opening:'許浩說最近下班後只想坐著，陳安拿來一張公園路線圖。',prompt:'怎麼讓邀請聽起來像陪伴？',first:[['問許浩願意走多遠','許浩說只想走到第一棵樹。陳安把那一段畫成一條短短的線。'],['問陳安路上哪裡能歇腳','陳安標出安全的休息處，也提醒長椅要依當天維修狀態使用。'],['不替他們決定路線','許浩與陳安各自看著地圖，慢慢找出都願意去的地方。']],closing:'一條短路線已經畫好，兩人正想決定是否邀街坊同行。',choices:[['陪他們試走並標出休息點',4],['幫忙寫一張安全散步邀請',6],['讓兩人先自己走一次',0]],outcomes:[['三人走到樹下就回頭。許浩說這樣的距離剛好，陳安把休息點記在值日簿。','天色轉暗，這次沒走完。陳安保留路線，許浩說下回早一點出門。'],['邀請貼在公園公告旁，寫明安全路線與休息處；許浩願意下週帶一位同事來。','公告還缺一處安全確認，陳安先收起邀請，等巡園完成再張貼。'],['許浩和陳安走了短短一段，是否邀請別人，由他們下次再決定。']]},
  'hao-mei':{day:6,people:['hao','mei'],title:'街角的求助便條',opening:'美玲帶來一張沒有署名的求助便條。許浩想幫忙，卻擔心替人說了太多。',prompt:'這張便條需要先守住什麼？',first:[['先問能不能公開需求','美玲把能公開的部分圈起來；許浩也同意先等本人點頭。'],['先找能提供幫助的人','許浩想到幾位願意輪流幫忙的鄰居，美玲提醒他先保護求助者的隱私。'],['讓便條暫時留在店裡','美玲把紙收進抽屜，等本人回來再問一次。']],closing:'美玲和許浩準備回覆，但不會公開求助者的身份。',choices:[['陪兩人寫匿名回覆',4],['幫忙確認可提供的實際協助',6],['交給他們私下處理',0]],outcomes:[['一張不寫姓名的回覆貼上留言板，求助者知道可以到店裡私下詢問。','求助者今天沒有回來，回覆先留在抽屜，沒有人擅自貼出她的事。'],['許浩確認了可用的時間，美玲只寫下能提供的協助；兩人留下安全的聯絡方式。','可提供的協助還沒確認好，美玲把便條收好，答應明天再查。'],['美玲把便條收在店裡，許浩尊重當事人，由兩人私下等候回覆。']]},
  'yu-gran':{day:7,people:['yu','gran'],title:'一份剛好的麵包',opening:'雨柔問周奶奶想帶哪種麵包回家。周奶奶說，份量剛好、有人願意坐著聊一會兒就很好。',prompt:'你想先聽誰的需要？',first:[['先問周奶奶合適的份量','周奶奶說明自己的口味，也提醒雨柔別替所有長者做同一份決定。'],['先聽雨柔的烘焙想法','雨柔想做小份麵包，方便大家先試吃，再說出喜歡與不喜歡。'],['讓她們直接交換意見','兩人從鹹甜談到保存方式，發現要問清楚才能送得貼心。']],closing:'她們想試一份小份量的分享。',choices:[['陪她們確認口味與保存方式',4],['幫忙整理試吃意見',6],['讓兩人自己試做',0]],outcomes:[['周奶奶選了合適的口味，雨柔寫下保存提醒，小份麵包留給真正想試的人。','麵包還要調整份量，雨柔把試作記下來，沒有急著送出。'],['兩人的試吃意見貼在麵包店，下一批會依實際回饋調整。','試吃的人還不夠，雨柔保留意見紙，下次再問。'],['雨柔和周奶奶約好自己試做，這次沒有把麵包送給其他人。']]},
  'ning-mei':{day:7,people:['ning','mei'],title:'留言板上的練習卡',opening:'子寧看見美玲的留言板，想留一張「遇到不懂的題目可以問」的卡片，又擔心自己也會答錯。',prompt:'哪句話能讓她安心？',first:[['說明卡片可以一起修改','美玲拿來可替換的紙，子寧說這樣就不用假裝自己總是答對。'],['請美玲說明留言板的用法','美玲說留言板是讓人互相找到，不是替誰評分。子寧把筆拿了起來。'],['先陪子寧看別人的便條','子寧讀到一張求助與一張回覆，開始想自己能留下什麼。']],closing:'卡片寫好了第一行，是否張貼還要由子寧決定。',choices:[['陪她寫出可修改的提示',4],['幫忙邀請同學留下自己的方法',6],['讓子寧自己決定何時貼上',0]],outcomes:[['一張可以補充的提示卡貼上留言板，子寧說寫錯也能一起改。','卡片還缺一段說明，子寧先帶回學校修改，沒有貼上。'],['同學們留下幾種不同解法，美玲把卡片放在容易找到的位置。','今天沒有同學來，邀請留在店裡，子寧準備下次再問。'],['子寧把卡片收進資料夾，等她準備好會自己決定是否張貼。']]}
 };
 function ensure(state){
  const object=value=>value&&typeof value==='object'&&!Array.isArray(value);
  if(!object(state.jointFlags))state.jointFlags={};if(!object(state.jointDrafts))state.jointDrafts={};
  for(const [id,flag] of Object.entries(state.jointFlags))if(!stories[id]||!object(flag)||!Number.isInteger(flag.day)||flag.day<stories[id].day||flag.day>state.day||typeof flag.title!=='string'||typeof flag.first!=='string'||typeof flag.choice!=='string'||typeof flag.outcome!=='string'||typeof flag.success!=='boolean'||typeof flag.acted!=='boolean'||!Array.isArray(flag.people)||flag.people.length!==2||!flag.people.every((person,index)=>person===stories[id].people[index]))delete state.jointFlags[id];
  for(const [id,draft] of Object.entries(state.jointDrafts))if(!stories[id]||!object(draft)||state.jointFlags[id]||!Number.isInteger(draft.day)||draft.day<stories[id].day||draft.day>state.day||(Object.hasOwn(draft,'first')&&draft.first!==null&&(!Number.isInteger(draft.first)||draft.first<0||draft.first>2)))delete state.jointDrafts[id];
  return state
 }
 function available(state,id,present){ensure(state);const story=stories[id];return !!story&&!state.finished&&!state.gathering&&state.day>=story.day&&state.scene==='cafe'&&!state.jointFlags[id]&&story.people.every(person=>present.includes(person)&&globalThis.LUMINA_ARCS.arcCount(state,person)>=2)}
 function candidates(state,present){return Object.keys(stories).filter(id=>available(state,id,present))}
 function view(state,id,present){
  if(!available(state,id,present))return null;
  const story=stories[id],draft=state.jointDrafts[id],turn=draft&&Object.hasOwn(draft,'first')?1:0;
  const beat=turn===0?story.opening+'\n\n'+story.prompt:story.closing;
  const text=[turn&&story.first[draft.first]?.[1],beat].filter(Boolean).join('\n\n');
  const choices=turn===0?story.first.map(([label])=>({label})):
   story.choices.map(([label,cost])=>({label,cost,disabled:state.energy<cost}));
  return {id,title:story.title,people:story.people,turn,text,beat,nextBeat:turn===0?story.closing:'',choices};
 }
 function saveExchange(state,id,exchange){
  const draft=state.jointDrafts[id]??{day:state.day};
  const exchanges=Array.isArray(draft.exchanges)?draft.exchanges:[];
  draft.exchanges=[...exchanges.slice(-7),exchange];
  state.jointDrafts[id]=draft;
 }
 function advance(state,id,index,turn,present,roll=globalThis.LUMINA_RANDOM?.()??Math.random()){
  const current=view(state,id,present);if(!current||current.turn!==turn||(index!==null&&(!Number.isInteger(index)||index<0||index>=current.choices.length)))throw Error('這段對話目前無法接續');
  const story=stories[id];if(turn===0){state.jointDrafts[id]={...state.jointDrafts[id],day:state.day,first:index,offeredChoice:null};return {complete:false,reply:story.first[index]?.[1]||''}}
  if(index===null)index=2;
  const [choice,cost]=story.choices[index];if(state.energy<cost)throw Error('體力不足，請先休息');const acted=index<2,success=acted&&roll<.75,outcome=story.outcomes[index][acted?(success?0:1):0],recordId=`event-${++state.eventSerial}`;
  state.energy-=cost;state.time=Math.min(21,state.time+1);state.jointFlags[id]={day:state.day,people:story.people,first:story.first[state.jointDrafts[id].first]?.[0]||'聽兩位居民聊聊',choice,success,acted,outcome,title:story.title};delete state.jointDrafts[id];
  state.events.push({id:recordId,title:story.title,day:state.day,scene:'cafe',owner:story.people[0],partner:story.people[1],people:story.people,choice,outcome,success,joint:true});
  for(const person of story.people){state.npcMemory[person]??=[];state.npcMemory[person].push({eventId:`joint-${id}`,title:story.title,day:state.day,choice,success,kind:acted,outcome})}
  if(acted){state.kindness++;state.principles=[...new Set([...state.principles,'存好心','給人方便'])];for(const person of story.people)state.links.push({from:'player',to:person,action:choice,origin:recordId,id:`${recordId}-${person}`});if(success){state.links.push({from:story.people[0],to:story.people[1],action:story.title,origin:recordId,id:`${recordId}-shared`});state.community++}}
  return {complete:true,title:story.title,choice,success,outcome,people:story.people,reply:outcome}
 }
 function recap(state){ensure(state);return Object.values(state.jointFlags).sort((a,b)=>a.day-b.day).map(record=>`第 ${record.day} 天，${record.people.map(id=>names[id]).join('和')}在「${record.title}」選擇「${record.choice}」。${record.outcome}`)}
 root.LUMINA_JOINT={stories,ensure,available,candidates,view,saveExchange,advance,recap};
})(typeof window==='undefined'?globalThis:window);
