/* Story projects leave visible objects; the gathering reads only saved choices. */
const WEEK_PROJECTS={
 hao:{title:'窗邊畫展',scene:'cafe',day:3,description:'許浩看著空白的牆，說畫還沒有完成，不知道現在掛出來是否太早。你們要怎麼準備第七天的開放夜？',choices:[
  {label:'問過他的意願，一起掛出未完成的畫',cost:6,result:'許浩挑了一張只有兩片葉子的速寫。你們在旁邊留一張空白紙，邀請路過的人畫下自己的路。',display:'窗邊掛著兩片葉子的速寫，旁邊留著給客人的畫紙。'},
  {label:'保留他的畫，先設一桌大家都能畫的杯墊',cost:4,result:'許浩鬆了口氣，把杯墊排成一圈。他說自己願意先坐在這裡，等想畫的人過來。',display:'窗邊擺著一圈空白杯墊，許浩的原畫仍收在畫簿裡。'}]},
 ning:{title:'給下一個人的提示卡',scene:'school',day:3,description:'子寧想把錯題筆記帶到咖啡館，卻怕大家只看見自己的錯誤。她把「公開」和「匿名」兩張紙放在桌上，請你一起想辦法。',choices:[
  {label:'陪她署名，將一個錯誤改成可試的步驟',cost:6,result:'子寧只選了自己願意公開的那一題。在最後一步，她寫下「不懂也可以來問我」。',display:'提示卡上有子寧的名字，也有她親手留下的一次修改。'},
  {label:'做成匿名卡，留一處讓別人補上自己的方法',cost:4,result:'她把名字遮起來，留下「我也卡在這裡」。空白處不再是沒寫完，而是留給下一個人的位置。',display:'匿名提示卡留著一格空白，邀請下一個人補上自己的方法。'}]},
 yu:{title:'分享桌的試辦',scene:'bakery',day:3,description:'雨柔願意參加第七天的開放夜，但上次有人到得太晚，麵包已經收了。她不想許下做不到的承諾，也怕有人再次白跑。',choices:[
  {label:'一起試辦固定時段、小份量的分享桌',cost:6,result:'你們只擺出能照顧好的份量，寫清楚取用時段。雨柔說，能持續做的約定，比擺滿一桌更重要。',display:'分享桌寫明取用時段，麵包以小份量準備。'},
  {label:'改用預留便條，讓不方便到場的人也能領取',cost:4,result:'雨柔把便條夾在袋口，不寫誰需要幫助，只寫取用時間。她終於不必猜誰會站在門外。',display:'麵包袋夾著預留便條，沒到場的人也有一份。'}]},
 an:{title:'安全散步路線',scene:'park',day:3,description:'陳安想邀居民在開放夜後一起走走，卻擔心長椅還在修、路線也不夠清楚。你們想留下什麼樣的邀請？',choices:[
  {label:'實地走一遍，標出可休息與需繞行的位置',cost:6,result:'你們沿步道逐段確認，陳安把仍需修繕的位置畫成醒目的繞行記號。邀請不再含糊，也不會讓人誤坐舊長椅。',display:'陳安帶來標有休息點與安全繞行處的散步地圖。'},
  {label:'先做一張由居民補充的散步路線卡',cost:4,result:'陳安留下空白欄，請每位常走公園的人寫上自己熟悉的路；未確認的路段先不推薦。',display:'散步路線卡留著居民親手補上的路段，未確認的位置仍標著提醒。'}]},
 mei:{title:'街坊互助便條',scene:'shop',day:3,description:'美玲想把雜貨店的互助留言帶到開放夜，又怕求助者被當眾認出。她把便條攤在櫃台，請你一起挑選展示方式。',choices:[
  {label:'徵得同意後，帶上可以公開的需要與回應',cost:6,result:'美玲逐一詢問便條主人，把不願公開的紙條留在店裡；願意分享的回應被抄在新卡片上。',display:'美玲展示經過同意的互助便條，求助者的私事仍留在店內。'},
  {label:'只帶匿名的「我可以」清單與空白便條',cost:4,result:'美玲沒有替任何人公布需求。她把空白便條和筆收進盒子，讓想開口的人自己決定寫不寫。',display:'桌上放著匿名的「我可以」清單與空白便條，沒有人被要求說出難處。'}]},
 gran:{title:'老街故事角',scene:'town',day:3,position:[49,70],description:'周奶奶翻出一疊老街照片，想帶去開放夜；她記得有些人不願被當成往事談論。你們要怎麼整理故事？',choices:[
  {label:'先向照片裡的人確認，挑一張可分享的合照',cost:6,result:'周奶奶在照片背面記下同意分享的名字，也把不願公開的照片仔細收回盒裡。',display:'故事角只展示取得同意的老街合照，背面留著下一位想說故事的空位。'},
  {label:'帶空白相框，邀大家自己寫下今日的街角',cost:4,result:'周奶奶把老照片留在盒中，在空白相框旁放筆：「今天也可以是值得記下來的一天。」',display:'周奶奶帶來空白相框與筆，邀居民自己決定要留下哪個今天。'}]}
};
function ensureWeek(state){
 const raw=state.weekProjects;
 state.weekProjects=Object.fromEntries(Object.entries(raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{}).filter(([id,r])=>WEEK_PROJECTS[id]&&r&&Number.isInteger(r.choice)&&r.choice>=0&&r.choice<2&&Number.isInteger(r.day)&&r.day>=3&&r.day<=state.day));
 if(!state.gathering||typeof state.gathering!=='object'||![0,1].includes(state.gathering.choice)||state.gathering.day!==7||state.day!==7||!Array.isArray(state.gathering.lines)||!state.gathering.lines.every(line=>typeof line==='string'))state.gathering=null;
 return state;
}
function projectStatus(state,id){ensureWeek(state);const def=WEEK_PROJECTS[id];if(!def)return 'none';if(state.weekProjects[id])return 'complete';if(state.gathering||state.day<def.day||globalThis.LUMINA_ARCS.arcCount(state,id)<2)return 'locked';return 'ready'}
function resolveProject(state,id,index){
 if(state.finished||projectStatus(state,id)!=='ready'||state.scene!==WEEK_PROJECTS[id].scene)throw Error('目前無法準備這個活動');
 const choice=WEEK_PROJECTS[id].choices[index];if(!choice)throw Error('請選擇準備方式');if(state.energy<choice.cost)throw Error('體力不足，先休息再來');
 state.energy-=choice.cost;state.time=Math.min(21,state.time+1);state.weekProjects[id]={choice:index,day:state.day};return choice.result;
}
const GATHERING_MODE_REACTIONS={
 hao:['許浩先在杯墊畫下一片葉，說願意的人可以接著畫。','許浩把畫簿放在窗邊，只陪一位客人安靜畫完杯墊。'],
 ning:['子寧邀大家各說一題曾經卡住的地方，沒有人被要求當場答對。','子寧把提示卡留在桌上，讓想看的人自己翻開。'],
 yu:['雨柔說清分享桌能照顧的時間與份量，請大家一起把約定寫實。','雨柔把麵包與取用時間放在一旁，不催任何人說明需要。'],
 an:['陳安帶大家核對散步路線，提醒仍需繞開的地方。','陳安把地圖攤在門邊，讓想走走的人自己看過提醒再出發。'],
 mei:['美玲邀居民只分享願意公開的互助方法，私事仍留在店裡。','美玲留一盒空白便條，讓想求助的人晚些時候再寫。'],
 gran:['周奶奶請大家補上今天的街角故事，不替照片裡的人代言。','周奶奶把空白相框留在燈下，聽完別人說話才慢慢寫下一句。']
};
function gatheringLines(state,choice=state.gathering?.choice??0){
 ensureWeek(state);if(state.gathering)return [...state.gathering.lines];const lines=[choice===0?'你把桌椅排成一圈，請大家輪流說一件這週想留下的事。':'你不安排輪流發言，只把燈留亮，讓大家依自己的步調坐下。'];
 if(state.cafeSpecialDays?.length)lines.push(`這週咖啡館為 ${state.cafeSpecialDays.length} 位客人完成當日特調；有人因為被記得想喝的味道，願意留下來聽別人的故事。`);
 for(const [id,name,absent] of [['hao','許浩','許浩帶著尚未完成的畫簿坐在窗邊。你沒有替他展示還沒準備好的作品。'],['ning','子寧','子寧的提示卡還沒準備好，你留了一個空資料夾，告訴她不急著交出來。'],['yu','雨柔','分享桌尚未試辦，雨柔這晚先來坐坐，沒有被要求帶來麵包。'],['an','陳安','陳安沒有帶散步地圖；他只提醒大家，還沒確認安全的長椅暫時不要坐。'],['mei','美玲','美玲沒有帶店裡的便條；她讓想求助的人私下到櫃台找她。'],['gran','周奶奶','周奶奶把照片留在盒中，今晚先聽大家說起現在的街道。']]){
  const project=state.weekProjects[id];lines.push(project?`${name}：${WEEK_PROJECTS[id].choices[project.choice].display}`:absent);if(project)lines.push(GATHERING_MODE_REACTIONS[id][choice]);
 }
 if(state.storyFlags?.['rain-after']?.success)lines.push('許浩談起那封已經寄出的信，這次沒有急著轉開話題。');
 if(state.storyFlags?.['exam-after']?.success)lines.push('子寧邀另一位同學一起看筆記，先問對方卡在哪一步。');
 if(state.storyFlags?.['bread-after']?.success)lines.push('雨柔提起店前的分享餐桌，和大家商量下週如何輪流照顧。');
 if(state.storyFlags?.['bench-after']?.success)lines.push('陳安在門邊邀大家下次去公園坐坐。');
 if(state.storyFlags?.['neighbors-after']?.success)lines.push('美玲帶來留言板上的便條，把尚待回應的需要留在桌角。');
 for(const [id,name] of [['hao','許浩'],['ning','子寧'],['yu','雨柔'],['an','陳安'],['mei','美玲'],['gran','周奶奶']]){const ripple=globalThis.LUMINA_STORY?.townRippleLine(state,id);if(ripple)lines.push(`${name}：${ripple}`)}
 const ordinaryTitles=new Set(Object.entries(globalThis.LUMINA_STORY?.storyDefinitions()||{}).filter(([id])=>id.startsWith('life-')).map(([,event])=>event.title));
 for(const [id,name] of [['hao','許浩'],['ning','子寧'],['yu','雨柔'],['an','陳安'],['mei','美玲'],['gran','周奶奶']]){const recent=(state.events||[]).filter(event=>event.owner===id&&ordinaryTitles.has(event.title)&&event.outcome).sort((a,b)=>b.day-a.day).at(0);if(recent)lines.push(`${name}想起「${recent.title}」：${recent.outcome}`)}
 for(const [id,name] of [['hao','許浩'],['ning','子寧'],['yu','雨柔'],['an','陳安'],['mei','美玲'],['gran','周奶奶']]){const bridge=Object.values(state.arcFlags?.[id]||{}).filter(record=>record?.crossImpact).sort((a,b)=>b.day-a.day)[0];if(bridge)lines.push(`${name}延續街坊的幫助：${bridge.crossImpact}`)}
 for(const [id,name] of [['hao','許浩'],['ning','子寧'],['yu','雨柔'],['an','陳安'],['mei','美玲'],['gran','周奶奶']]){if(state.npcActionFlags?.[`confidence-${id}`])lines.push(`${name}：${LUMINA_NPC_ACTIONS.confidences[id].gathering}`)}
 for(const line of globalThis.LUMINA_JOINT?.recap(state)||[])lines.push(`一起留下的事：${line}`);
 if(state.memoryClues?.length>=6)lines.push('你記得那些被允許聽見的往事，沒有把別人的秘密當成聚會的話題。');
 lines.push(Object.keys(state.weekProjects).length===6?'六份準備在同一個晚上相遇。每一份都保留了主人的意願，也替下一個人留了位置。':Object.keys(state.weekProjects).length>=3?'幾份準備在同一個晚上相遇；尚未完成的部分，大家也替下次留了位置。':'桌邊仍有空位。沒完成的事沒有被說成完成，大家把下一次的時間留了下來。');
 lines.push(choice===0?'大家把願意公開的下一步寫在同一張紙上，約好下週各自照顧其中一小件。':'沒有人需要當晚說完故事；你把燈留亮，也把下一次能回來坐的位置留下。');
 return lines;
}
function resolveGathering(state,choice){ensureWeek(state);if(state.finished||state.day!==7||state.scene!=='cafe'||state.gathering||![0,1].includes(choice))throw Error('現在無法開始開放夜');const lines=gatheringLines(state,choice);state.gathering={day:7,choice,lines};return lines.join('\n\n')}
window.LUMINA_WEEK={projects:WEEK_PROJECTS,ensureWeek,projectStatus,resolveProject,gatheringLines,resolveGathering};
