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
  {label:'改用預留便條，讓不方便到場的人也能領取',cost:4,result:'雨柔把便條夾在袋口，不寫誰需要幫助，只寫取用時間。她終於不必猜誰會站在門外。',display:'麵包袋夾著預留便條，沒到場的人也有一份。'}]}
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
function gatheringLines(state,choice=state.gathering?.choice??0){
 ensureWeek(state);if(state.gathering)return [...state.gathering.lines];const lines=[choice===0?'你把桌椅排成一圈，請大家輪流說一件這週想留下的事。':'你不安排輪流發言，只把燈留亮，讓大家依自己的步調坐下。'];
 for(const [id,name,absent] of [['hao','許浩','許浩帶著尚未完成的畫簿坐在窗邊。你沒有替他展示還沒準備好的作品。'],['ning','子寧','子寧的提示卡還沒準備好，你留了一個空資料夾，告訴她不急著交出來。'],['yu','雨柔','分享桌尚未試辦，雨柔這晚先來坐坐，沒有被要求帶來麵包。']]){
  const project=state.weekProjects[id];lines.push(project?`${name}：${WEEK_PROJECTS[id].choices[project.choice].display}`:absent);
 }
 if(state.storyFlags?.['rain-after']?.success)lines.push('許浩談起那封已經寄出的信，這次沒有急著轉開話題。');
 if(state.storyFlags?.['exam-after']?.success)lines.push('子寧邀另一位同學一起看筆記，先問對方卡在哪一步。');
 if(state.storyFlags?.['bread-after']?.success)lines.push('雨柔提起店前的分享餐桌，和大家商量下週如何輪流照顧。');
 if(state.storyFlags?.['bench-after']?.success)lines.push('陳安在門邊邀大家下次去公園坐坐。');
 if(state.storyFlags?.['neighbors-after']?.success)lines.push('美玲帶來留言板上的便條，把尚待回應的需要留在桌角。');
 for(const [id,name] of [['hao','許浩'],['ning','子寧'],['yu','雨柔'],['an','陳安'],['mei','美玲'],['gran','周奶奶']]){const ripple=globalThis.LUMINA_STORY?.townRippleLine(state,id);if(ripple)lines.push(`${name}：${ripple}`)}
 if(state.memoryClues?.length>=6)lines.push('你記得那些被允許聽見的往事，沒有把別人的秘密當成聚會的話題。');
 lines.push(Object.keys(state.weekProjects).length===3?'畫、提示卡和麵包在同一個晚上相遇。這些東西不是突然出現的，是你們幾天裡慢慢準備出來的。':'桌邊仍有空位。沒完成的事沒有被說成完成，大家把下一次的時間留了下來。');
 return lines;
}
function resolveGathering(state,choice){ensureWeek(state);if(state.finished||state.day!==7||state.scene!=='cafe'||state.gathering||![0,1].includes(choice))throw Error('現在無法開始開放夜');const lines=gatheringLines(state,choice);state.gathering={day:7,choice,lines};return lines.join('\n\n')}
window.LUMINA_WEEK={projects:WEEK_PROJECTS,ensureWeek,projectStatus,resolveProject,gatheringLines,resolveGathering};
