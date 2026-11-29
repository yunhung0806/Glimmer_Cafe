/* Thirteen main conclusions plus story-specific epilogues. First matching condition wins. */
const ENDING_RULES=[
 {id:'beacon',title:'滿街燈火',when:m=>m.kindness>=9&&m.community>=4&&m.principles>=6,text:'你關了吧台的燈，對街卻還亮著。有人舉著手電筒替鄰居照門鎖，二樓又探出一盞燈。「夠亮了！」樓下喊。你把已經摸到開關的手放回口袋，借著他們的光走回家。'},
 {id:'archive',title:'記憶的守望者',when:m=>m.clues>=7&&m.after>=3,text:'打烊時有人問，那些往事要不要寫成一本書。你拿出本子，第一頁只寫了日期。「哪一段可以寫，明天得再問問他們。」你在日期下面留了很寬的空白。'},
 {id:'commons',title:'一起生活的小鎮',when:m=>m.after>=4&&m.community>=2,text:'你伸手要收桌子，三雙手已經分別拿走了杯子、抹布和那張矮凳。大家七嘴八舌地商量明天幾點來。這是開店以來，你第一次有空坐著聽完門上風鈴的餘音。'},
 {id:'table',title:'分享的餐桌',when:m=>m.flags['bread-after']?.success&&m.coffee>=4&&m.kindness>=4,text:'雨柔把最後一個麵包切成兩半。晚來的客人拿了一半，另一半留在盤子裡。「還有人嗎？」你問。他把盤子往桌子中間推了推：「也許有。」'},
 {id:'letter',title:'寄出的信',when:m=>m.flags['rain-after']?.success&&m.kindness>=3,text:'許浩又在靠窗的位置坐下。外套口袋平平的。你差點問他有沒有等到回音，他先開了口：「今天走過郵筒，我總算不用再摸一次口袋了。」他把兩隻手攤開，等你倒水。'},
 {id:'study',title:'重新寫下答案',when:m=>m.flags['exam-after']?.success&&m.kindness>=3,text:'一個同學拿著考卷來問子寧。她差點把答案報出來，又拿紙蓋住最後一行。「先跟我說，你寫到哪裡還很確定？」兩個人的鉛筆停在同一個等號上。'},
 {id:'garden',title:'長椅上的約定',when:m=>m.flags['bench-after']?.success,text:'傍晚經過公園，你聽見陳安在長椅旁念名單。念到最後一個名字，有人從小徑那頭答了聲「到」。他把紙摺起來：「好，現在可以聊些不在名單上的事了。」'},
 {id:'notice',title:'街角留言板',when:m=>m.flags['neighbors-after']?.success,text:'美玲在撕一張舊便條。你以為那件事辦妥了，她卻把紙翻面，念給你聽：「上回誰借了我雨衣？洗好了，不曉得還給誰。」她把紙翻過來重新釘好。'},
 {id:'home',title:'微光的日常',when:m=>m.coffee>=8&&m.money>=70,text:'還沒翻開營業牌，門外就有人敲了兩下，停一拍，又敲一下。你聽出是熟客，把杯子擺在吧台上。他推門時剛好聽見陶杯落桌的聲音：「這就對了。」'},
 {id:'friends',title:'熟悉的名字',when:m=>(m.met>=5&&m.kindness>=3)||(m.arcPeople>=4&&m.arcSuccess>=6)||(m.gatheringChoice===0&&m.prepared>=4&&m.arcPeople>=3)||(m.jointSuccess>=2&&m.met>=4),text:'隔著馬路，有人叫了你一聲。你回頭叫出對方的名字。走不到十步又被喊住。回家的那段路比平常多走了十分鐘，你沒有看錶。'},
 {id:'cafe',title:'一杯又一杯',when:m=>m.coffee>=4,text:'水壺空了。你收起濾杯，在瀝水架上倒扣最後一隻杯子。杯底的水沿著瓷邊慢慢滴下來。這七天，你已經能在最後一滴落下之前，聽出它是哪一隻。'},
 {id:'ripple',title:'溫柔的漣漪',when:m=>m.kindness>=2||m.arcSuccess>=3||(m.gatheringChoice===1&&m.confidences>=3),text:'打烊後，你擦到窗邊那張桌子。杯底留了兩圈水印，一深一淺，邊緣剛好碰在一起。你想起這週有人坐在這裡，話說到一半，終於等到自己想用的那個字。你把抹布擰乾，收好那隻杯子。'},
 {id:'dawn',title:'下一個清晨',when:()=>true,text:'你把玻璃門上那張「營業七天」慢慢揭下來。膠帶黏得太牢，留了一小角在上面。明早經過的人，大概會好奇這裡貼過什麼。你翻過紙，在背面寫下今天的日期。'}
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
