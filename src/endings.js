/* Thirteen main conclusions plus story-specific epilogues. First matching condition wins. */
const ENDING_RULES=[
 {id:'beacon',title:'滿街燈火',when:m=>m.kindness>=9&&m.community>=4&&m.principles>=6,text:'咖啡館成了居民互助的起點。你不必在場，善意也會沿著小鎮的關係繼續前進。'},
 {id:'archive',title:'記憶的守望者',when:m=>m.clues>=7&&m.after>=3,text:'你聽過許多人不願輕易說出的往事，也陪他們把故事帶進新的日子。'},
 {id:'commons',title:'一起生活的小鎮',when:m=>m.after>=4&&m.community>=2,text:'幾件事情有了後續，居民開始互相商量與分擔，小鎮逐漸有了自己的節奏。'},
 {id:'table',title:'分享的餐桌',when:m=>m.flags['bread-after']?.success&&m.coffee>=4&&m.kindness>=4,text:'麵包店與咖啡館的門口，總有人留下可以分享的食物與話語。'},
 {id:'letter',title:'寄出的信',when:m=>m.flags['rain-after']?.success&&m.kindness>=3,text:'許浩終於寄出那封信。雨仍會來，但他知道自己可以向人開口。'},
 {id:'study',title:'重新寫下答案',when:m=>m.flags['exam-after']?.success&&m.kindness>=3,text:'子寧不再只看考卷上的分數，也開始陪其他同學找自己的步調。'},
 {id:'garden',title:'長椅上的約定',when:m=>m.flags['bench-after']?.success,text:'長椅旁成了公園的約定地點；大家會先看安全提醒，再決定在哪裡坐一會兒。'},
 {id:'notice',title:'街角留言板',when:m=>m.flags['neighbors-after']?.success,text:'美玲的留言板漸漸貼滿便條，小小的求助與回應讓鄰里重新熟悉。'},
 {id:'home',title:'微光的日常',when:m=>m.coffee>=8&&m.money>=70,text:'你把咖啡館照顧得很好。穩定的日常，讓來客知道總有一盞燈為他們亮著。'},
 {id:'friends',title:'熟悉的名字',when:m=>(m.met>=5&&m.kindness>=3)||(m.arcPeople>=4&&m.arcSuccess>=6)||(m.gatheringChoice===0&&m.prepared>=4&&m.arcPeople>=3)||(m.jointSuccess>=2&&m.met>=4),text:'七天裡，你記住了許多人的名字；他們也開始把你當作小鎮的一員。'},
 {id:'cafe',title:'一杯又一杯',when:m=>m.coffee>=4,text:'咖啡館重新有了固定的香氣。故事尚未全數展開，但門每天都會打開。'},
 {id:'ripple',title:'溫柔的漣漪',when:m=>m.kindness>=2||m.arcSuccess>=3||(m.gatheringChoice===1&&m.confidences>=3),text:'幾個選擇已在他人的生活裡留下痕跡，往後仍有機會生出新的連結。'},
 {id:'dawn',title:'下一個清晨',when:()=>true,text:'這一週沒有照預想的方式發展。小鎮仍然生活著，你也可以在下一個清晨重新開始。'}
];
function endingMetrics(state){const flags=state.storyFlags||{},arcs=Object.values(state.arcFlags||{}).map(days=>Object.values(days||{}).filter(record=>record&&Number.isInteger(record.day)&&record.day>=1&&record.day<=7)),arcRecords=arcs.flat();return {flags,kindness:state.kindness||0,community:state.community||0,principles:(state.principles||[]).length,clues:(state.memoryClues||[]).length,after:Object.entries(flags).filter(([id,flag])=>id.endsWith('-after')&&flag?.success).length,coffee:state.coffeeServed||0,money:state.money||0,met:(state.met||[]).length,arcChapters:arcRecords.length,arcSuccess:arcRecords.filter(record=>record.success).length,arcPeople:arcs.filter(records=>records.length).length,prepared:Object.keys(state.weekProjects||{}).length,gatheringChoice:state.gathering?.choice??null,confidences:Object.keys(state.npcActionFlags||{}).filter(id=>id.startsWith('confidence-')).length,jointSuccess:Object.values(state.jointFlags||{}).filter(record=>record?.success).length}}
const ENDING_NAMES={ning:'子寧',yu:'雨柔',an:'陳安',mei:'美玲',hao:'許浩',gran:'周奶奶'};
const ENDING_EFFECTS={'雨天借傘':'許浩不必獨自在雨中趕路','雨後的回信':'許浩終於寄出那封信','剩食分享':'雨柔開始把剩餘麵包送到需要的人手中','鄰里的餐桌':'居民在店門前建立分享餐桌','考卷上的紅字':'子寧願意把錯題當成下一步的線索','重新寫下的答案':'子寧開始陪其他同學練習','不能坐的長椅':'陳安先讓長椅安全地等待修復','長椅旁的新朋友':'公園長椅旁成了居民相識的地方','街角的爭執':'美玲重新聽見兩位居民各自的需要','重新打開的門':'美玲的留言板開始接住求助與回應','一起整理錯題':'子寧看見自己能練習的下一步','規劃剩食分享':'雨柔寫下更穩妥的分享方法','檢查公園長椅':'陳安找到需要修理的位置','寫下社區公告':'美玲把互助消息貼到了店門口','聽見疲憊':'許浩願意說出工作帶來的疲憊','整理小鎮舊照':'周奶奶把小鎮往事分享給年輕居民'};
Object.assign(ENDING_EFFECTS,{'歸還錢包':'周奶奶找到安全歸還錢包的方式','歸還錢包的後續':'街角多了保護失主資料的尋物資訊','遺失筆記':'子寧陪同學找回或補上需要的筆記','遺失筆記的後續':'同學有了一頁可以修改的共用筆記','迷路小孩':'美玲讓走散的孩子在店內安全等待','迷路小孩的後續':'雜貨店備妥安全等候與協尋步驟','生日訂單':'雨柔確認了長輩適合的口味與份量','生日訂單的後續':'麵包店把試吃回饋寫進訂單方式','受傷小鳥':'陳安讓小鳥安靜等待專業救援','受傷小鳥的後續':'公園志工知道遇見受傷動物時如何通報','客人失眠':'許浩陪客人找到安靜休息與求助的方式','客人失眠的後續':'咖啡館留下一處能安心喘口氣的位置'});
const FOLLOWUP_TITLES=new Set(['雨後的回信','鄰里的餐桌','重新寫下的答案','長椅旁的新朋友','重新打開的門']);
function arcEpilogues(state){
 const lines=[];
 for(const [id,name] of Object.entries(ENDING_NAMES)){
  const records=Object.values(state.arcFlags?.[id]||{}).filter(record=>record&&Number.isInteger(record.day)&&record.day>=1&&record.day<=7).sort((a,b)=>a.day-b.day),last=records.at(-1);
  if(last)lines.push(`${name}的七日故事：走過 ${records.length} / 7 段。最後談到「${last.title}」時，你選擇「${last.choice}」。${last.text||last.outcome||'這段談話仍留在彼此心裡。'}${records.length<7?'還沒說完的部分，留給往後的日子。':''}`);
 }
 return lines;
}
function endingImpact(state){
 const links=state.links||[],records=(state.events||[]).filter(e=>e.choice&&e.owner);
 const score=e=>(FOLLOWUP_TITLES.has(e.title)?100:0)+(e.joint?60:0)+(links.some(l=>l.origin===e.id&&l.from===e.owner)?4:0)+(e.arc?8:0)+(e.success?2:0)+(e.title.endsWith('後續')?1:0);
 const ranked=[...records].sort((a,b)=>score(b)-score(a)||a.day-b.day).slice(0,4).sort((a,b)=>a.day-b.day),lines=[];
 for(const event of ranked){
  const name=ENDING_NAMES[event.owner]||'那位居民',downstream=links.find(l=>l.origin===event.id&&l.from===event.owner&&l.to!==event.owner);
  let consequence;
  if(event.arc&&event.arcOutcome)consequence=event.arcOutcome.replace(/[。！？]$/,'');
  else if(event.outcome)consequence=event.outcome.replace(/[。！？]$/,'');
  else if(!links.some(l=>l.origin===event.id&&l.from==='player'))consequence=`${name}仍在依自己的方式前進`;
  else if(event.success)consequence=ENDING_EFFECTS[event.title]||`${name}有機會重新處理這件事`;
  else consequence=`${name}還需要時間，但記得你願意伸出手`;
  let line=`第 ${event.day} 天，你在「${event.title}」選擇「${event.choice}」，${consequence}。`;
  if(downstream)line+=`${name}後來也把幫助傳給${ENDING_NAMES[downstream.to]||'另一位居民'}。`;
  lines.push(line);
 }
 if(!lines.length)lines.push((state.coffeeServed||0)>0?`你做了 ${state.coffeeServed} 杯咖啡，讓咖啡館重新成為可以停下腳步的地方。`:'這七天你觀察了小鎮的生活；有些改變仍在下一個清晨等著你。');
 return lines;
}
function storyEnding(state){const m=endingMetrics(state),rule=ENDING_RULES.find(item=>item.when(m)),epilogues=[];for(const [root,good,bad,pending] of [
 ['rain','許浩記得雨天有人陪他走過車站。','許浩仍在練習向人開口。','許浩記得雨天有人陪他走過車站；那封回信仍等他決定何時寄出。'],
 ['bread','雨柔找到讓麵包繼續溫暖別人的方法。','雨柔還在尋找適合店裡的分享方式。','雨柔記下分享剩餘麵包的想法，還在確認能長久照顧的方式。'],
 ['exam','子寧願意把錯題當成下一次練習的起點。','子寧仍需要時間面對那張考卷。','子寧開始把錯題看成練習的線索，還沒決定是否與同學分享。'],
 ['bench','陳安讓長椅旁重新迎來居民，並持續確認使用安全。','陳安仍在為長椅尋找安全的修復方式。','陳安先確認長椅的狀況；長椅旁的小聚還沒有發生。'],
 ['neighbors','美玲的店成了居民願意開口的地方。','美玲還在嘗試讓爭執變成對話。','美玲聽見兩邊的需要，留言板仍在等待第一張回覆。']])if(m.flags[root]){const afterFlag=m.flags[`${root}-after`];epilogues.push(afterFlag?afterFlag.success===true?good:bad:m.flags[root].success===true?pending:bad)}if(m.clues>=6)epilogues.push('那些被允許進入的記憶，讓你更懂得每個選擇背後的人。');epilogues.push(...arcEpilogues(state));
 if(state.gathering?.lines)epilogues.push('微光開放夜：\n'+state.gathering.lines.join('\n'));
 else {for(const [id,name] of Object.entries(ENDING_NAMES)){const ripple=globalThis.LUMINA_STORY?.townRippleLine(state,id);if(ripple)epilogues.push(`${name}接過善意：${ripple}`);const project=state.weekProjects?.[id],choice=globalThis.LUMINA_WEEK?.projects[id]?.choices[project?.choice];if(choice)epilogues.push(`${name}準備過的活動：${choice.display}`)}if(state.day===7&&state.events)epilogues.push('這一週沒有舉辦微光開放夜。你們準備過的東西仍留在原處，等待下一次相聚。')}
 if(!state.gathering)epilogues.push(...(globalThis.LUMINA_JOINT?.recap(state)||[]));const text=rule.text+(m.arcChapters?`\n\n這週你與 ${m.arcPeople} 位居民聊了 ${m.arcChapters} 段故事，其中 ${m.arcSuccess} 段有了進展。`:'');return {id:rule.id,title:rule.title,text,impact:endingImpact(state),epilogues,metrics:m}}
function endingTestState(id){const base={kindness:0,community:0,principles:[],memoryClues:[],storyFlags:{},coffeeServed:0,money:20,met:[]},p=Array.from({length:7},(_,i)=>`p${i}`),clues=Array.from({length:8},(_,i)=>`c${i}`),met=['ning','yu','an','mei','hao','gran'];switch(id){case'beacon':return {...base,kindness:9,community:4,principles:p};case'archive':return {...base,memoryClues:clues,storyFlags:{'rain-after':{success:true},'bread-after':{success:true},'exam-after':{success:true}}};case'commons':return {...base,community:2,storyFlags:{'rain-after':{success:true},'bread-after':{success:true},'exam-after':{success:true},'bench-after':{success:true}}};case'table':return {...base,kindness:4,coffeeServed:4,storyFlags:{'bread-after':{success:true}}};case'letter':return {...base,kindness:3,storyFlags:{rain:{success:true},'rain-after':{success:true}},events:[{id:'sample-1',day:1,title:'雨天借傘',choice:'借出自己的傘，陪他走到車站',owner:'hao',success:true},{id:'sample-2',day:2,title:'雨後的回信',choice:'陪他確認想說的話',owner:'hao',success:true}],links:[{from:'player',to:'hao',origin:'sample-1'},{from:'hao',to:'yu',origin:'sample-1'},{from:'player',to:'hao',origin:'sample-2'}]};case'study':return {...base,kindness:3,storyFlags:{'exam-after':{success:true}}};case'garden':return {...base,storyFlags:{'bench-after':{success:true}}};case'notice':return {...base,storyFlags:{'neighbors-after':{success:true}}};case'home':return {...base,coffeeServed:8,money:70};case'friends':return {...base,met,kindness:3};case'cafe':return {...base,coffeeServed:4};case'ripple':return {...base,kindness:2};default:return base}}
window.LUMINA_ENDINGS={rules:ENDING_RULES,storyEnding,endingMetrics,endingImpact,endingTestState};
