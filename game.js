/* Lumina Café: deterministic offline game. No network calls or API secrets. */
const $=id=>document.getElementById(id), SAVE='lumina-cafe-v2';
const portraitPositions={ning:['0%','0%'],yu:['50%','0%'],an:['100%','0%'],mei:['0%','100%'],hao:['50%','100%'],gran:['100%','100%']};
const people={ning:{name:'方子寧',role:'為考試煩惱的學生',scene:'school',x:68,y:45,line:'我明明一直在努力，成績卻沒有起色。',need:'鼓勵',memory:'教室裡那張滿是修改痕跡的考卷。'},yu:{name:'林雨柔',role:'麵包店店主',scene:'bakery',x:67,y:48,line:'今天麵包剩得有點多，我擔心浪費。',need:'幫忙',memory:'清晨的烤箱前，媽媽教她揉麵團。'},an:{name:'陳安',role:'公園志工',scene:'park',x:61,y:48,line:'這裡的長椅壞了，大家都不太敢坐。',need:'幫忙',memory:'小時候與父親一起修復公園長椅。'},mei:{name:'吳美玲',role:'雜貨店老闆',scene:'shop',x:69,y:48,line:'街坊最近都很忙，連打招呼的時間都少了。',need:'問候',memory:'開店第一天，鄰居送來的一束花。'},hao:{name:'許浩',role:'常來咖啡館的上班族',scene:'cafe',x:65,y:47,line:'今天又加班了。坐一會兒好嗎？',need:'傾聽',memory:'雨天車站裡，沒說出口的告別。'},gran:{name:'周奶奶',role:'鎮上的老居民',scene:'town',x:51,y:66,line:'這條街變了很多，幸好還有人願意停下來說話。',need:'陪伴',memory:'老照片裡，剛開張的微光咖啡館。'}};
const scenes={town:{name:'微光小鎮',spawn:[28,43],objects:[['cafe','咖啡館','☕',27,37],['school','學校','📚',71,37],['bakery','麵包店','🥐',87,68],['shop','雜貨店','🏪',25,90],['park','公園','🌳',78,79]]},cafe:{name:'微光咖啡館',spawn:[15,75],objects:[['town','回到街道','🚪',10,79],['window','窗邊座位','✧',30,38],['coffee','咖啡機','☕',85,43],['stock','原料架','▤',88,75]]},school:{name:'小鎮小學',spawn:[15,75],objects:[['town','回到街道','🚪',9,78],['school-board','課堂黑板','▤',78,39],['memory','舊考卷','📄',35,47],['school-desk','練習桌','✎',68,70],['school-notes','共用筆記','📒',36,76]]},bakery:{name:'晨光麵包店',spawn:[15,75],objects:[['town','回到街道','🚪',9,78],['bread','剩餘麵包','🥖',39,38]]},shop:{name:'街角雜貨店',spawn:[15,75],objects:[['town','回到街道','🚪',9,78],['shelf','互助公告','📌',35,64],['market','日用品貨架','🧺',83,46]]},park:{name:'風鈴公園',spawn:[15,75],objects:[['town','回到街道','🚪',9,78],['bench','舊長椅','🪑',81,57],['park-notice','公園值日簿','📋',38,72],['park-garden','花圃','✿',22,65],['park-work','志工工具箱','🧹',60,78]]},memory:{name:'人生記憶',spawn:[15,75],objects:[['back','回到現實','✨',9,78],['clue','記憶碎片','💠',60,42]]}};
const CAFE_ORDERS=[
 {name:'晨光蜂蜜拿鐵',guest:'趕著開店的鄰居',line:'「今天想喝點溫柔的，好讓一天慢慢開始。」',finish:'杯緣的蜂蜜香讓鄰居放慢了腳步。'},
 {name:'雨後肉桂咖啡',guest:'等車的旅人',line:'「外面剛下過雨，能來一杯暖手的嗎？」',finish:'旅人捧著杯子，看窗上的雨痕漸漸變淡。'},
 {name:'河岸焦糖拿鐵',guest:'帶著速寫簿的客人',line:'「等我畫完這一頁，再去河邊走走。」',finish:'客人在杯墊上畫下一片河邊的葉子。'},
 {name:'午後香草咖啡',guest:'放學後的老師',line:'「今天說了很多話，想安靜坐一會兒。」',finish:'老師在窗邊坐下，輕輕嘆出一口氣。'},
 {name:'街角可可摩卡',guest:'替朋友買咖啡的居民',line:'「有沒有一杯喝起來像好消息的咖啡？」',finish:'居民帶著兩杯香氣，朝街角的朋友走去。'},
 {name:'晚風榛果拿鐵',guest:'剛結束工作的客人',line:'「讓我在打烊前，借一小段安靜的時間。」',finish:'客人把手機收進包裡，終於望向窗外。'},
 {name:'微光招牌咖啡',guest:'每天經過的老客人',line:'「最後一天了，想喝你最拿手的那一杯。」',finish:'老客人在離開前回頭，說下週還會來。'}
];
const cafeOrder=day=>CAFE_ORDERS[Math.max(0,Math.min(CAFE_ORDERS.length-1,day-1))];
const CAFE_SERVICE_REACTIONS={hao:'看他端著杯子放慢腳步，我也想把手邊的事暫停一下。',ning:'那杯咖啡讓人願意先坐下來；我也可以先做一小題。',yu:'有人把今天需要的味道說清楚，讓我想到麵包也可以這樣問。',an:'大家願意在這裡歇一會兒，公園的休息處也值得好好照看。',mei:'他有地方停下來，街坊若需要幫忙也許比較敢開口。',gran:'這間店留下來的，是有人願意記得客人的一句話。'};
const CAFE_RECIPES=[{id:'classic',name:'經典手沖',price:18,energy:14},{id:'special',name:'今日特調',price:24,energy:18}];
const SHOP_GOODS=[
 {name:'烤地瓜',note:'美玲把還溫熱的地瓜包在紙袋裡，留給忙到忘記吃飯的人。'},
 {name:'鹽飯糰',note:'早晨捏好的飯糰整齊排在貨架上，旁邊寫著「路上慢慢吃」。'},
 {name:'芝麻饅頭',note:'一掀開蒸籠，細細的芝麻香就飄到店門外。'},
 {name:'南瓜濃湯',note:'玻璃罐裡是今天煮的濃湯，暖色像午後的陽光。'},
 {name:'紅豆麵包',note:'雨柔送來的小麵包，讓這間店也有了清晨的香氣。'},
 {name:'蔬菜三明治',note:'美玲把新鮮蔬菜夾好，提醒大家記得照顧自己。'},
 {name:'桂花米糕',note:'週末的米糕放在櫃檯前，老鄰居一進門就認出香味。'}
];
const shopGood=day=>SHOP_GOODS[Math.max(0,Math.min(SHOP_GOODS.length-1,day-1))];
const SCHOOL_LESSONS=[
 {topic:'讀懂題目',prompt:'先圈出題目已經告訴你的條件，再看它真正問什麼。',review:'子寧把題目裡的已知條件圈起來，第一次覺得紅字之外還有能讀懂的線索。',share:'你在共用卡寫下「先圈條件，再看問題」，讓每個怕考卷的人都有起點。'},
 {topic:'拆開步驟',prompt:'一題不必一次寫完；把第一步和下一步分開。',review:'你們把一道長題拆成三個小步驟，子寧說第一步沒有想像中那麼難。',share:'你把三步驟貼在筆記裡，同學看完說也想試著慢慢寫。'},
 {topic:'看懂圖形',prompt:'先描述看見的形狀，再決定要用哪個方法。',review:'子寧把圖形畫在空白紙上，發現原來能從最熟悉的一條邊開始。',share:'你畫了一張圖形提示卡，留給還不知道從哪裡下筆的同學。'},
 {topic:'觀察錯誤',prompt:'錯誤可以是提示；找出哪一步開始和自己的想法不同。',review:'你們沒有急著擦掉答案，而是找到讓算式轉彎的那一行。',share:'你把常見的錯誤寫成提醒，讓別人知道卡住時可以回頭找線索。'},
 {topic:'說出想法',prompt:'即使還沒算完，也可以先說明自己知道的部分。',review:'子寧試著把想法說出來，聲音雖小，卻完整說完了第一句。',share:'共用卡上多了「不知道也可以一起想」，一位同學在旁邊畫了星星。'},
 {topic:'檢查與修正',prompt:'回頭檢查題目要問的事，看看答案有沒有回應它。',review:'子寧自己找出漏寫的單位，笑著說這次是她提醒自己。',share:'你整理了三個檢查問題，同學輪流用卡片檢查自己的答案。'},
 {topic:'把方法留下',prompt:'把這週最有幫助的一步寫下來，留給下一個需要的人。',review:'子寧選出最喜歡的一張練習卡，說想把它留在教室裡。',share:'你把一週的提示整理成一頁，放進共用筆記，讓下一位同學也能翻到。'}
];
const schoolLesson=day=>SCHOOL_LESSONS[Math.max(0,Math.min(SCHOOL_LESSONS.length-1,day-1))];
const PARK_DAYS=[
 {title:'清晨的落葉',note:'風把葉子吹到小徑上，晨跑的居民正繞著它們走。',path:'你把濕葉掃到一旁，留出乾淨的小徑；晨跑的人向你揮了揮手。',garden:'你替入口的花苗鬆土澆水，第一個經過的人停下來看了看。'},
 {title:'雨後的石階',note:'昨晚的雨在石階邊留下泥痕，花圃也需要排水。',path:'你清理石階旁的泥水，讓推車能平穩經過。',garden:'你替花圃排走積水，花苗終於能重新抬起頭。'},
 {title:'樹蔭下的紙屑',note:'風吹散了野餐留下的紙屑，幾片落在花叢裡。',path:'你沿著小徑撿起紙屑，讓樹蔭下重新安靜整潔。',garden:'你從花叢裡拾出紙屑，保住了剛開的花。'},
 {title:'午後的花香',note:'陽光暖了，花苗和步道都在等人照看。',path:'你把碎石移開，小朋友推著腳踏車順利走過。',garden:'你澆過花，花香沿著步道飄到涼亭。'},
 {title:'長椅旁的樹葉',note:'樹葉又落在長椅附近，提醒大家一起照看這裡。',path:'你把長椅旁的葉子掃淨，讓人看得清腳下。',garden:'你整理長椅旁的花苗，留下一小片能讓人停步的顏色。'},
 {title:'傍晚的風鈴',note:'晚風搖動風鈴，步道上留下白天的痕跡。',path:'你巡過彎道，把散落的枝條移到安全的地方。',garden:'你替花苗補上水，風鈴聲裡多了一點青草味。'},
 {title:'留給下週的公園',note:'這週快結束了，公園仍需要每天路過的人。',path:'你把工具整理好，留下一條乾淨的路給明天。',garden:'你替花圃做最後一次整理，留下一張寫著澆水時間的小牌。'}
];
const parkDay=day=>PARK_DAYS[Math.max(0,Math.min(PARK_DAYS.length-1,day-1))];
const TOWN_INTERACTION_RADIUS=10;
const townExits={cafe:[28,43],school:[71,40],bakery:[87,69],shop:[25,92],park:[72,76]};
function residentSchedule(day,time=9){if(day===7||day>=3&&time>=18)return {hao:'cafe',ning:'cafe',yu:'cafe',an:'cafe',mei:'cafe',gran:'cafe'};const home={ning:'school',an:'park',mei:'shop',gran:'town'},guests=['ning','an','mei'],guest=guests[(day-1)%guests.length],assignment={hao:'cafe',yu:'bakery',[guest]:'cafe'};for(const [id,scene] of Object.entries(home))if(id!==guest)assignment[id]=scene;return assignment}
const WINDOW_STORIES = [
 ['玻璃門上的字', '開門前，你在玻璃上貼了一張紙：早上九點，有熱水。第一個推門的人問水要多少錢。你還沒回答，他的手機已經響了三次。'],
 ['杯耳朝左', '昨晚洗好的杯子排成一列。你轉了轉最外面那隻，把杯耳朝左。昨天有人伸左手來拿，摸空了一次。今天也許用得上。'],
 ['椅腳短了一截', '靠窗那把椅子一坐就晃。你蹲下去，拿一張摺了四折的舊菜單墊好。起身時，門外的人還扶著椅背，等你先站穩。'],
 ['寫壞的明信片', '信差來躲雨，向你借筆。他寫了「最近好嗎」，嫌太客氣，翻過來重寫。走時兩面都有字。他把明信片放進郵袋，兩面都留著。'],
 ['借來的桌子', '隔壁送來一張折桌，桌腳有一圈白漆。「刮到了也沒關係，」送桌子的人說，「上回在這張桌上做功課的小孩，都已經比我高了。」'],
 ['玻璃上的倒字', '你從店裡看玻璃門，才發現「明晚見」三個字貼反了。路過的小孩倒著念，念完替你指了指最後一個字。你們隔著玻璃一起笑。'],
 ['把門留一條縫', '天還亮著，店裡已經有人挪椅子。周奶奶挑了靠門的位置：「後來的人一推門，就會知道要坐哪裡。」她往旁邊讓出半張桌。']
];
const MAIN_STORY_HINTS=[
 ['與許浩對話','聽許浩聊聊扣在桌上的手機','和許浩聊聊他今天想怎麼度過'],
 ['和許浩看看舊速寫簿','聽許浩說說那些空白頁','和許浩聊聊畫簿的下一步'],
 ['與許浩談半小時的約定','聽許浩說說工作上的顧慮','和許浩聊聊計畫改變時怎麼辦'],
 ['問候回到店裡的許浩','聊聊他重新留意到的風景','和許浩想想下次想記下的風景'],
 ['到窗邊看許浩帶來的畫','聽許浩說說他對分享作品的想法','聊聊這張畫可以留在哪裡'],
 ['與許浩聊空椅的安排','聽聽許浩希望為誰留位','和許浩談談下次相聚的方式'],
 ['與許浩聊聊這一週','聽聽許浩想留下什麼','與許浩聊聊下次見面的可能'],
];
function mainQuestDone(){return state.arcToday.hao===state.day||LUMINA_ARCS.arcCount(state,'hao')>=7}
function mainQuestHint(){
 if(state.finished)return '按「查看結局」回顧這一週';
 if(mainQuestDone())return state.day===7?'今日主線已完成，可繼續探索或結束今天查看結局':'今日主線已完成，可探索支線或結束今天';
 const chapter=LUMINA_ARCS.arcCount(state,'hao');
 if(state.scene!=='cafe')return chapter===0?'到咖啡館尋找許浩':'回咖啡館找許浩，接續「'+LUMINA_ARCS.definitions.hao.chapters[chapter].title+'」';
 return MAIN_STORY_HINTS[chapter][state.arcDrafts.hao?.choices.length??0];
}
function remainingSideStories(schedule){
 if(state.finished)return 0;
 const cafeResidents=Object.keys(schedule).filter(id=>schedule[id]==='cafe');
 const scenesWithEvents=['town','cafe','school','bakery','shop','park'];
 const events=scenesWithEvents.reduce((total,scene)=>total+
  LUMINA_STORY.storyCandidates(state,scene,Object.keys(schedule).filter(id=>schedule[id]===scene)).length,0);
 const residentStories=Object.keys(people).filter(id=>id!=='hao'&&LUMINA_ARCS.arcStatus(state,id)==='ready').length;
 return events+residentStories+LUMINA_JOINT.candidates({...state,scene:'cafe'},cafeResidents).length;
}
function dailyPending(){
 const schedule=residentSchedule(state.day,state.time),talks=Object.keys(people).filter(id=>LUMINA_ARCS.arcStatus(state,id)==='ready').map(id=>people[id].name),projects=Object.keys(LUMINA_WEEK.projects).filter(id=>LUMINA_WEEK.projectStatus(state,id)==='ready').map(id=>people[id].name),scenesWithEvents=['town','cafe','school','bakery','shop','park'].filter(scene=>LUMINA_STORY.storyCandidates(state,scene,Object.keys(schedule).filter(id=>schedule[id]===scene)).length).map(scene=>scenes[scene].name),evening=state.day>=3&&state.day<7&&state.time<18,jointSchedule=evening?residentSchedule(state.day,18):schedule,joint=LUMINA_JOINT.candidates({...state,scene:'cafe'},Object.keys(jointSchedule).filter(id=>jointSchedule[id]==='cafe')).map(id=>LUMINA_JOINT.stories[id].title);
 return {talks,projects,scenesWithEvents,joint,evening,service:!state.cafeSpecialDays.includes(state.day),gathering:state.day===7&&!state.gathering}
}
function dailyPendingText(){const pending=dailyPending(),lines=[];if(pending.talks.length)lines.push(`尚可談心：${pending.talks.join('、')}`);if(pending.projects.length)lines.push(`尚可準備開放夜：${pending.projects.join('、')}`);if(pending.joint.length)lines.push(`${pending.evening?'傍晚可遇見':'可遇見'}的共同對話：${pending.joint.join('、')}`);if(pending.scenesWithEvents.length)lines.push(`尚有場景事件：${pending.scenesWithEvents.join('、')}`);if(pending.service)lines.push('今日特調尚未完成（咖啡館）');if(pending.gathering)lines.push('今晚的微光開放夜尚未舉辦');return lines}
const fresh=()=>({day:1,time:9,money:60,energy:100,stock:3,scene:'town',x:28,y:43,kindness:0,links:[],journal:['第一天，咖啡館的門重新打開了。'],principles:[],helped:[],met:[],memoryOwner:null,memoryClues:[],origin:'cafe',entries:[],townReturn:null,finished:false,events:[],eventSerial:0,community:0,choiceSeen:[],storyFlags:{},arcFlags:{},arcToday:{},arcDrafts:{},jointFlags:{},jointDrafts:{},weekProjects:{},gathering:null,npcMemory:{},npcTalk:{},socialCredit:[],npcActionFlags:{},npcTrust:{},storyOffer:{},coffeeServed:0,cafeSpecialDays:[],shopFoodDays:[],shopCareDays:[],schoolReviewDays:[],schoolClassDays:[],parkPathDays:[],parkGardenDays:[],seed:(Date.now()>>>0)||0x9e3779b9,ending:null});
function loadState(){const base=fresh();for(const key of [SAVE,'lumina-cafe-v1']){let raw;try{const value=localStorage.getItem(key);if(!value)continue;raw=JSON.parse(value)}catch{continue}if(!raw||typeof raw!=='object'||Array.isArray(raw))continue;for(const [name,example] of Object.entries(base)){const value=raw[name];if(value===undefined||value===null)continue;if(Array.isArray(example)){if(Array.isArray(value))base[name]=value.filter(item=>item!==null&&item!==undefined)}else if(typeof example==='object'){if(typeof value==='object'&&!Array.isArray(value))base[name]=value}else if(typeof value===typeof example){if(name==='scene'&&!scenes[value])continue;if(typeof example==='number'){if(!Number.isFinite(value))continue;if(name==='day'&&(!Number.isInteger(value)||value<1||value>7))continue;if(['money','energy','stock','time','community','coffeeServed'].includes(name)&&value<0)continue}base[name]=value}}migrateLegacyDialogue(base,raw);break}if(!scenes[base.scene])return fresh();if(!scenes[base.origin])base.origin='cafe';base.entries=Array.isArray(base.entries)?base.entries.filter(e=>e&&scenes[e.scene]&&Number.isFinite(e.x)&&Number.isFinite(e.y)):[];if(base.ending&&(!Array.isArray(base.ending.impact)||!Array.isArray(base.ending.epilogues)))base.ending=null;base.links=base.links.filter(item=>item&&typeof item==='object');base.events=base.events.filter(item=>item&&typeof item==='object');base.principles=base.principles.filter(item=>typeof item==='string');base.helped=base.helped.filter(item=>typeof item==='string');base.met=base.met.filter(item=>typeof item==='string');base.memoryClues=base.memoryClues.filter(item=>typeof item==='string');for(const key of ['cafeSpecialDays','shopFoodDays','shopCareDays','schoolReviewDays','schoolClassDays','parkPathDays','parkGardenDays'])base[key]=[...new Set(base[key].filter(day=>Number.isInteger(day)&&day>=1&&day<=7))];base.journal=base.journal.map(String);return base}
let state=loadState();
function migrateLegacyDialogue(base,raw){
 if(raw.arcDrafts||!raw.arcDialogue||typeof raw.arcDialogue!=='object')return;
 for(const id of Object.keys(people)){
  const legacy=raw.arcDialogue[id];
  if(!legacy||!Number.isInteger(legacy.chapter)||![0,1,2].includes(legacy.turns)||!Array.isArray(legacy.exchanges))continue;
  const exchanges=legacy.exchanges.filter(turn=>typeof turn?.input==='string'&&typeof turn.reply==='string').slice(-8);
  base.arcDrafts[id]={chapter:legacy.chapter,day:base.day,choices:Array(legacy.turns).fill(null),crossOrigin:null,exchanges};
 }
}
LUMINA_ARCS.ensureArc(state);LUMINA_JOINT.ensure(state);LUMINA_WEEK.ensureWeek(state);
LUMINA_ATLAS.capture(state,localStorage);
if(!walkable(state.x,state.y))[state.x,state.y]=state.scene==='town'?scenes.town.spawn:LUMINA_INTERIORS.nearestWalkable(state.scene,state.x,state.y,state);
function random(){let x=state.seed>>>0;if(!x)x=0x9e3779b9;x^=x<<13;x^=x>>>17;x^=x<<5;x>>>=0;state.seed=x;return x/4294967296}
globalThis.LUMINA_RANDOM=random;
let talking=null,keys=new Set(),lastFrame=0,lastSave=0,history=[],busy=false,endingOpen=false,shopMenuOpen=false,returnFocus=null,lastMapKey='',mapObjectEls=[],townCanvas=null,indoorCanvas=null,facing='down',stride=0,walkingFrame=-1,lastNetworkKey=null,lastProgressKey='',lastMinimapKey='',ambientSeconds=0,lastAmbientPaint=0;
let liveDialogue=null, configuredMode='離線備援';
const dialogueModeReady=fetch('/api/config').then(response=>response.json()).then(config=>{
 configuredMode=config.mode;
 setMode(configuredMode);
 if(liveDialogue&&!liveDialogue.ended)refreshDialogueMode();
 return configuredMode;
}).catch(()=>configuredMode);
function setMode(mode){$('modeNote').textContent=mode==='Gemini'?'Gemini 對話已啟用':mode==='AI'?'AI 對話已啟用':'離線遊玩'}
function save(){try{localStorage.setItem(SAVE,JSON.stringify(state));LUMINA_ATLAS.capture(state,localStorage)}catch{}}
function note(s){state.journal.unshift(`第 ${state.day} 天 · ${s}`);state.journal=state.journal.slice(0,15);save();render()}
function tick(n=1){state.time=Math.min(21,state.time+n);state.energy=Math.max(0,state.energy-4*n);save()}
function nextDay(){if(state.day>=7){state.finished=true;state.time=21;state.energy=0;state.ending=LUMINA_ENDINGS.storyEnding(state);note(`七天結束。${state.ending.title}`);showEnding();return}state.day++;state.time=9;state.energy=100;state.scene='cafe';[state.x,state.y]=scenes.cafe.spawn;state.entries=[];state.townReturn=null;note('新的一天開始。');if(state.day===7)note('今晚的微光開放夜，大家會到咖啡館相聚。準備好再點開放夜，仍可先完成今天的談心。');if(state.community>0&&random()<.45){state.money+=5;note('曾受幫助的居民送來咖啡館小禮，回流收入 5 元。')}}
function showEnding(){
 if(!state.ending?.impact||!Array.isArray(state.ending.impact)||!Array.isArray(state.ending.epilogues))state.ending=LUMINA_ENDINGS.storyEnding(state);
 const ending=state.ending;
 openSystem(ending.title,ending.text,true);
 $('dialog').classList.add('ending-view');
 $('speakerRole').textContent='微光咖啡館　／　七日終章';
 $('dialog').querySelector?.('.dialogBody')?.scrollTo(0,0);
 for(const [label,lines] of [['居民後記',ending.epilogues],['你留下的改變',ending.impact]]){
  if(!lines.length)continue;
  const details=document.createElement('details');
  details.className='ending-section';
  details.open=label==='居民後記';
  const summary=document.createElement('summary');
  summary.textContent=label;
  details.append(summary);
  for(const text of lines){
   const line=document.createElement('p');
   const heading=String(text).match(/^(.+?)的七日故事[：:]\s*/);
   if(heading){
    const name=document.createElement('strong');
    name.textContent=heading[1];
    line.textContent=text.slice(heading[0].length);
    line.prepend(name);
   }else line.textContent=text;
   details.append(line);
  }
  $('conversation').append(details);
 }
 const totals=document.createElement('p');
 totals.className='ending-totals';
 totals.textContent=`本週：善意 ${state.kindness} 次、居民互助 ${state.community} 次、記憶線索 ${state.memoryClues.length} 片、製作咖啡 ${state.coffeeServed||0} 杯。`;
 const restart=document.createElement('button');
 restart.id='endingRestart';restart.type='button';restart.className='primary-action';
 restart.textContent='重新開始';restart.onclick=restartGame;
 $('conversation').append(totals,restart);
}
function captureFocus(){const active=document.activeElement;if(active&&active!==document.body&&!returnFocus)returnFocus=active}
function setModal(on){const list=document.querySelectorAll?.('header, .controls, aside, #map, #showWorldMap');if(list?.forEach)list.forEach(el=>{el.inert=on})}
function restoreFocus(){const target=returnFocus;returnFocus=null;if(target&&target.isConnected!==false&&target.focus)target.focus();else if(state.scene==='town')$('interact')?.focus?.()}
function markMet(id){if(!state.met.includes(id)){state.met.push(id);save()}}
function objects(){
 let items=scenes[state.scene].objects.map(([id,name,icon,x,y])=>({id,name,icon,x,y,type:'object'}));
 if(state.scene==='memory'&&LUMINA_MEMORIES[state.memoryOwner]){
  items=items.filter(item=>item.id!=='clue');
  LUMINA_MEMORIES[state.memoryOwner].clues.forEach(([name],index)=>{
   const [x,y]=LUMINA_INTERIORS.memoryCluePositions[state.memoryOwner]?.[index]||[35+index*20,36+(index%2)*18];
   items.push({id:`clue-${index}`,name,icon:'✦',x,y,type:'object'});
  });
 }
 const schedule=residentSchedule(state.day,state.time);
 const present=Object.keys(schedule).filter(id=>schedule[id]===state.scene);
 present.forEach((id,index)=>{
  const anchor=state.scene==='town'?[70,66]:state.scene==='cafe'
   ?state.day===7||state.time>=18?[[55,42],[70,52],[42,58],[62,72],[79,68],[28,55]][index]:id==='hao'?[55,47]:[72,61]
   :state.scene==='shop'?[63,74]:[67,48];
  const [x,y,moving]=LUMINA_INTERIORS.residentPosition(state.scene,id,...anchor,ambientSeconds,state);
  items.push({id,name:people[id].name,icon:'✦',x,y,type:'npc',moving,step:ambientSeconds});
 });
 if(state.scene!=='memory'&&!state.finished){
  const offered=LUMINA_STORY.storyOffer(state,state.scene,present);
  if(offered&&schedule[offered.owner]===state.scene){
   items.push({id:'scene-event',name:offered.title,icon:'✦',
    x:state.scene==='town'?52:state.scene==='cafe'?36:87,
    y:state.scene==='town'?78:state.scene==='cafe'?69:['shop','school','park'].includes(state.scene)?76:20,
    type:'object',eventId:offered.id});
  }
 }
 if(!state.finished){
  for(const [id,def] of Object.entries(LUMINA_WEEK.projects)){
   if(state.scene===def.scene&&LUMINA_WEEK.projectStatus(state,id)!=='locked')
    items.push({id:`project-${id}`,name:def.title,icon:'✎',x:def.position?.[0]??20,y:def.position?.[1]??54,type:'object'});
  }
  const echo=LUMINA_STORY.sceneEcho(state,state.scene);
  if(echo){
   const point={town:[55,75],cafe:[37,54],school:[50,55],bakery:[52,62],shop:[51,42],park:[45,48]}[state.scene]||[50,50];
   items.push({id:'scene-echo',name:echo.title,icon:'?',x:point[0],y:point[1],type:'object'});
  }
  if(state.scene==='cafe'&&state.day===7)
   items.push({id:'gathering',name:state.gathering?'回看微光開放夜':'微光開放夜',icon:'✧',x:35,y:85,type:'object'});
 }
 if(state.scene==='cafe'&&LUMINA_JOINT.candidates(state,present).length)
  items.push({id:'joint-board',name:'居民共同對話',icon:'✧',x:22,y:86,type:'object'});
 if(state.scene==='cafe'&&state.day>=3&&state.day<7&&state.time<18)
  items.push({id:'evening-meetup',name:'等候 18:00 相聚',icon:'✧',x:46,y:84,type:'object'});
 const jointTraces=LUMINA_JOINT.traces(state,state.scene);
 if(jointTraces.length&&state.scene!=='memory'){
  const point={cafe:[48,68],school:[50,76],bakery:[50,76],shop:[51,75],park:[45,70]}[state.scene];
  if(point)items.push({id:'joint-trace',name:'共同對話留下的痕跡',icon:'✧',x:point[0],y:point[1],type:'object'});
 }
 return items;
}
function nearest(list=objects()){let best=null,dist=1e9;for(const o of list){let d=Math.hypot(state.x-o.x,state.y-o.y);if(d<dist){best=o;dist=d}}return dist<(state.scene==='town'?TOWN_INTERACTION_RADIUS:16)?best:null}
function walkable(x,y){return Number.isFinite(x)&&Number.isFinite(y)&&(state.scene==='town'?LUMINA_TILEMAP.canWalk(x,y):LUMINA_INTERIORS.canWalk(state.scene,x,y,state))}
function freeSpot(x,y){return walkable(x,y)}
function place(x,y){state.x=x;state.y=y;if(freeSpot(x,y))return;if(state.scene!=='town'){[state.x,state.y]=LUMINA_INTERIORS.nearestWalkable(state.scene,x,y,state);return}for(const [dx,dy] of [[0,6],[0,-6],[6,0],[-6,0],[6,6],[-6,6],[6,-6],[-6,-6]]){const nx=x+dx,ny=y+dy;if(freeSpot(nx,ny)){state.x=nx;state.y=ny;return}}[state.x,state.y]=scenes[state.scene].spawn}
function sceneStateLines(){
 const flags=state.storyFlags||{},lines=[];
 if(state.scene==='cafe'){if(flags['rain-after'])lines.push(flags['rain-after'].success?'✉ 許浩的回信已寄出':'✉ 許浩仍在準備回信');else if(flags.rain)lines.push('✉ 窗邊還留著那封信的話題');if(state.cafeSpecialDays.includes(state.day))lines.push('☕ 今日特調已送達');if(state.day>=3&&state.day<7&&state.time<18)lines.push('✧ 18:00 居民會來咖啡館相聚');const lastJoint=Object.values(state.jointFlags||{}).at(-1);if(lastJoint)lines.push(`✧ ${lastJoint.title}：${lastJoint.outcome}`)}
 if(state.scene==='school'){if(flags['exam-after'])lines.push(flags['exam-after'].success?'✎ 共用筆記有了新的提示卡':'✎ 子寧的練習還在繼續');else if(flags.exam)lines.push('✎ 考卷仍留著下一步');if(state.schoolReviewDays.includes(state.day)||state.schoolClassDays.includes(state.day))lines.push('▤ 今天的練習卡已留下')}
 if(state.scene==='bakery'){if(flags['bread-after'])lines.push(flags['bread-after'].success?'🥖 分享餐桌已經試辦':'🥖 分享方式仍在調整');else if(flags.bread)lines.push('🥖 雨柔正在整理剩食分享的想法')}
 if(state.scene==='park'){if(flags.bench)lines.push(flags.bench.success?'▤ 長椅已確認穩固':'▤ 長椅仍需維修，請留意提醒');if(flags['bench-after'])lines.push(flags['bench-after'].success?'✧ 長椅旁有人約好再次散步':'✧ 公園小聚還在準備')}
 if(state.scene==='shop'){if(flags['neighbors-after'])lines.push(flags['neighbors-after'].success?'▤ 留言板接住了新的回覆':'▤ 留言板仍在等待回覆');else if(flags.neighbors)lines.push('▤ 美玲把鄰里的需要記了下來')}
 if(state.scene==='town'&&state.weekProjects.gran)lines.push('◇ 老街故事角正在等待開放夜');
 if(state.scene==='memory'&&LUMINA_MEMORIES[state.memoryOwner])lines.push(`◇ ${LUMINA_MEMORIES[state.memoryOwner].title}`);
 return lines.slice(0,3)
}
function renderSceneState(){const panel=$('sceneState');panel.replaceChildren();for(const value of sceneStateLines()){const chip=document.createElement('span');chip.textContent=value;panel.append(chip)}panel.hidden=!panel.children.length}
function render(){
  const s=scenes[state.scene];$('sceneName').textContent=s.name;$('clock').textContent=`${String(state.time).padStart(2,'0')}:00`;
  $('map').dataset.scene=state.scene;$('map').dataset.memory=state.memoryOwner||'';$('map').dataset.period=state.time>=18?'evening':state.time>=15?'afternoon':'morning';const list=objects(),near=nearest(list),key=[state.scene,state.day,state.finished,state.memoryOwner,list.map(o=>[o.id,o.eventId,o.name].join(':')).join(',')].join('|');
  if(key!==lastMapKey){
   const focused=document.activeElement?.dataset?.hotkey;
   lastMapKey=key;mapObjectEls=[];townCanvas=null;indoorCanvas=null;$('map').replaceChildren();if(state.scene==='town'){townCanvas=document.createElement('canvas');townCanvas.className='town-canvas';townCanvas.setAttribute('aria-hidden','true');$('map').append(townCanvas)}else{indoorCanvas=document.createElement('canvas');indoorCanvas.className='indoor-canvas';indoorCanvas.width=LUMINA_INTERIORS.width;indoorCanvas.height=LUMINA_INTERIORS.height;indoorCanvas.setAttribute('aria-hidden','true');$('map').append(indoorCanvas)}
   for(const [index,o] of list.entries()){
    const e=document.createElement('div'),hotkey=index<9?String(index+1):'';e.className=`object ${o.type}${near?.id===o.id?' near':''}`;e.style.left=o.x+'%';e.style.top=o.y+'%';e.dataset.hotkey=hotkey;e.dataset.objectId=o.id;e.tabIndex=0;e.setAttribute('role','button');e.setAttribute('aria-label',`${o.name}，${hotkey?`按 ${hotkey}`:'點擊或走近按 E'} 互動`);e.innerHTML=`<span>${o.icon}</span><b>${o.name}</b>`;
    if(o.type==='npc'){const [px,py]=portraitPositions[o.id];e.style.setProperty('--portrait-x',px);e.style.setProperty('--portrait-y',py)}
    e.onclick=()=>{if(state.scene!=='town'||Math.hypot(state.x-o.x,state.y-o.y)<TOWN_INTERACTION_RADIUS)interact(o);else $('hint').textContent='請走近後按 E 互動。'};e.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();e.click()}};$('map').append(e);mapObjectEls.push(e)
   }
   if(focused){const target=mapObjectEls[Number(focused)-1];if(target?.focus)target.focus()}
  }
  if(townCanvas)renderTown(list);
  if(indoorCanvas)LUMINA_INTERIORS.draw(indoorCanvas,state.scene,state.x,state.y,facing,walkingFrame,list,state);
  for(const [index,e] of mapObjectEls.entries()){if(list[index]?.id===near?.id)e.classList.add('near');else e.classList.remove('near')}
  $('hint').textContent=near?`按 E：${near.name}`:'WASD / 方向鍵移動，走近標記按 E；也可點標記或按數字。';$('interact').hidden=false;$('movePad').hidden=false;$('rest').textContent=state.finished?'查看結局':'結束今天';$('controlText').textContent='WASD / 方向鍵：移動　 E：互動　 Esc：關閉對話';
  renderProgress();
  renderCafeHud(list);
  renderShopHud(list);
  renderSchoolHud(list);
  renderParkHud(list);
  renderSceneState();
  renderNetwork();
  renderMinimap();
}
function renderCafeHud(list){
 const hud=$('cafeHud');hud.hidden=state.scene!=='cafe'||state.finished;
 if(hud.hidden)return;
 const order=cafeOrder(state.day),specialDone=state.cafeSpecialDays.includes(state.day),offered=list.find(o=>o.id==='scene-event');
 $('cafeDay').textContent=`第 ${state.day} 天`;
 $('cafeSpecial').textContent=`${order.name}${specialDone?' · 已完成':''}`;
 $('cafeGuest').textContent=specialDone?'今日特調已送達，吧台仍供應經典手沖。':`${order.guest}正在等候。`;
 $('cafeStock').textContent=`${state.stock} 份`;
 $('cafeServed').textContent=`${state.coffeeServed||0} 杯`;
 $('cafeStory').textContent=offered?`✦ 今日故事 · ${offered.name}`:'窗邊仍為想說話的人留著位置。';
}
function shopNoticeText(){
 if(state.storyFlags?.['neighbors-after']?.success)return '留言板貼滿了小紙條：借推車、分享蔬菜、替長輩帶一袋米。每張求助旁邊，都多了一句「我可以」。';
 if(state.storyFlags?.['neighbors-after'])return '留言板已掛上，但第一張便條還沒寫完。美玲把筆留在櫃檯，等大家慢慢開口。';
 if(state.storyFlags?.neighbors)return '美玲把排隊的規則重新寫在紙上，也留了一塊空白，讓有需要的人說出自己的難處。';
 return '今日公告：請依序取物資；若有急需，可先告訴美玲。紙角還留著一行字：「鄰居的事，可以一起想辦法。」';
}
function renderShopHud(list){
 const hud=$('shopHud');hud.hidden=state.scene!=='shop'||state.finished;
 if(hud.hidden)return;
 const good=shopGood(state.day),offered=list.find(o=>o.id==='scene-event');
 $('shopOpen').textContent=residentSchedule(state.day,state.time).mei==='shop'?'今日營業':'自助選物';
 $('shopDay').textContent=`第 ${state.day} 天`;
 $('shopFeatured').textContent=good.name;
 $('shopFeaturedNote').textContent=good.note;
 $('shopFoodStatus').textContent=state.shopFoodDays.includes(state.day)?'已購買':state.energy>80?'體力充足':state.money<10?'金錢不足':'可購買';
 $('shopCareStatus').textContent=state.shopCareDays.includes(state.day)?'已備妥':state.money<8?'金錢不足':state.energy<4?'體力不足':'待準備';
 $('shopStory').textContent=offered?`✦ 今日故事 · ${offered.name}`:state.storyFlags?.['neighbors-after']?.success?'留言板上有了新的回應。':'讀讀互助公告，看看街坊的近況。';
}
function schoolWorkDone(day=state.day){return state.schoolReviewDays.includes(day)||state.schoolClassDays.includes(day)}
function schoolExamText(){
 if(state.storyFlags?.['exam-after']?.success)return '考卷旁多了一張練習卡，子寧把原本圈起來的錯題改成提示：「我知道可以從哪一步開始。」她也願意陪同學一起看。';
 if(state.storyFlags?.['exam-after'])return '子寧仍把考卷放在桌角。紅字還在，但旁邊留了一格空白，等她準備好時再寫下一步。';
 if(state.storyFlags?.exam)return state.storyFlags.exam.success?'子寧把考卷攤開，將幾道錯題分門別類。她說紅字也能成為下一次練習的線索。':'考卷仍對折著，書頁間露出一角紅筆。子寧在旁邊寫下「明天再看一題」。';
 return '子寧把退回的考卷壓在課本下面。紅筆旁寫著「下次一起看看」，卻還沒有人把紙展開。';
}
function schoolNotesText(){
 const count=state.schoolReviewDays.length+state.schoolClassDays.length;
 if(state.storyFlags?.['exam-after']?.success)return `共用筆記裡已放進 ${count} 張練習卡。子寧在最後一頁寫下：「我也可以陪下一個人慢慢找答案。」`;
 if(state.storyFlags?.['exam-after'])return `共用筆記裡收著 ${count} 張練習卡，封面還留著一塊空白。子寧說，等她想好就寫下第一句鼓勵。`;
 if(state.storyFlags?.exam)return `共用筆記裡收著 ${count} 張練習卡。子寧把自己能看懂的一題做了記號，還想慢慢整理下一頁。`;
 return count?`共用筆記裡已有 ${count} 張練習卡。每張都留了一點空白，讓下一個人寫自己的方法。`:'桌上的共用筆記還是空的。第一頁寫著：「每個人都可以從第一步開始。」';
}
function renderSchoolHud(list){
 const hud=$('schoolHud');hud.hidden=state.scene!=='school'||state.finished;
 if(hud.hidden)return;
 const lesson=schoolLesson(state.day),offered=list.find(o=>o.id==='scene-event'),ningHere=residentSchedule(state.day,state.time).ning==='school';
 $('schoolDay').textContent=`第 ${state.day} 天`;
 $('schoolTopic').textContent=lesson.topic;
 $('schoolPrompt').textContent=lesson.prompt;
 $('schoolAttendance').textContent=ningHere?'子寧在教室':'子寧去了咖啡館';
 $('schoolWorkStatus').textContent=state.schoolReviewDays.includes(state.day)?'已陪練':state.schoolClassDays.includes(state.day)?'已分享':'待整理';
 $('schoolCardCount').textContent=`${state.schoolReviewDays.length+state.schoolClassDays.length} 張`;
 $('schoolStory').textContent=offered?`✦ 今日故事 · ${offered.name}`:state.storyFlags?.['exam-after']?.success?'共用筆記裡多了一句鼓勵。':'讀讀舊考卷，看看子寧留下的練習。';
}
function parkCareDone(day=state.day){return state.parkPathDays.includes(day)||state.parkGardenDays.includes(day)}
function parkBenchText(){
 const follow=state.storyFlags?.['bench-after'],first=state.storyFlags?.bench;
 if(follow?.success)return first?.success?'長椅旁掛著新做的小牌：「坐一會兒，也歡迎認識身邊的人。」兩位居民在樹蔭下聊天，陳安說下週還要再檢查螺絲。':'長椅仍圍著提醒繩。小聚時大家搬來折疊椅，在樹蔭下認識了新朋友；陳安繼續尋找安全的修法。';
 if(follow)return follow.kind?'長椅旁留著小聚的邀請，居民還在等合適的日子；陳安仍定期檢查木板。':'陳安把工具箱放在長椅旁，居民有時會停下打招呼；聚會仍由大家慢慢決定。';
 if(first?.success)return '鬆動的木板已重新固定，旁邊留著提醒牌。陳安每天巡看，確認大家坐下時都安全。';
 if(first)return '長椅仍圍著提醒繩，陳安記下鬆動的位置，等材料與幫手到齊再修。';
 return '木板一端有些鬆動，椅腳旁放著陳安寫的提醒：「暫時請勿坐，正在找安全的修法。」';
}
function parkNoticeText(){
 const count=state.parkPathDays.length+state.parkGardenDays.length;
 const story=state.storyFlags?.['bench-after']?.success?`長椅旁的小聚已經約好，下次可帶一段想分享的故事。${state.storyFlags?.bench?.success?'長椅會定期檢查。':'舊長椅仍暫停使用，請留意提醒繩。'}`:state.storyFlags?.bench?'長椅需要持續巡看；發現木板鬆動，請告訴陳安。':'舊長椅正在檢查，請先留意提醒繩。';
 return `公園值日簿 · 第 ${state.day} 天\n${parkDay(state.day).note}\n${story}\n這週已照看公園 ${count} 天。`;
}
function parkGardenText(){
 const today=state.parkGardenDays.includes(state.day),count=state.parkGardenDays.length;
 return today?`${parkDay(state.day).garden}\n花圃旁留著你今天用過的小水壺。這週已照料花圃 ${count} 天。`:`花圃裡有幾株正在長大的花苗。${parkDay(state.day).note}\n這週已照料花圃 ${count} 天。`;
}
function renderParkHud(list){
 const hud=$('parkHud');hud.hidden=state.scene!=='park'||state.finished;
 if(hud.hidden)return;
 const task=parkDay(state.day),offered=list.find(o=>o.id==='scene-event');
 $('parkAttendance').textContent=residentSchedule(state.day,state.time).an==='park'?'陳安在巡園':'陳安去了咖啡館';
 $('parkDay').textContent=`第 ${state.day} 天`;
 $('parkTask').textContent=task.title;
 $('parkPrompt').textContent=task.note;
 $('parkWorkStatus').textContent=state.parkPathDays.includes(state.day)?'步道已整理':state.parkGardenDays.includes(state.day)?'花圃已照料':'等待幫手';
 $('parkCareCount').textContent=`${state.parkPathDays.length+state.parkGardenDays.length} 天`;
 $('parkStory').textContent=offered?`✦ 今日故事 · ${offered.name}`:state.storyFlags?.['bench-after']?.success?'長椅旁又傳來新的談話聲。':'翻翻值日簿，看看公園今天需要什麼。';
}
function renderTown(list=objects()){
 const map=$('map');
 const width=map.clientWidth,height=map.clientHeight;
 if(!width||!height)return;
 if(townCanvas.width!==width)townCanvas.width=width;
 if(townCanvas.height!==height)townCanvas.height=height;
 const camera=LUMINA_TILEMAP.cameraFor(width,height,state.x,state.y);
 LUMINA_TILEMAP.draw(townCanvas,camera,state.x,state.y,facing,walkingFrame,state);
 for(const [index,marker] of mapObjectEls.entries()){
  const object=list[index];
  const point=LUMINA_TILEMAP.screenPoint(camera,object.x,object.y);
  marker.hidden=point.x<0||point.x>=width||point.y<0||point.y>=height;
  if(!marker.hidden){
   marker.style.left=`${Math.round(point.x)}px`;
   marker.style.top=`${Math.round(point.y)}px`;
  }
 }
}
function townMapPosition(){
 if(state.scene==='town')return [state.x,state.y];
 const entry=state.entries.findLast(item=>item.scene==='town');
 if(entry&&LUMINA_TILEMAP.canWalk(entry.x,entry.y))return [entry.x,entry.y];
 const area=state.scene==='memory'?state.origin:state.scene;
 const legacy=state.townReturn;
 if(legacy?.scene===area&&LUMINA_TILEMAP.canWalk(legacy.x,legacy.y))return [legacy.x,legacy.y];
 return townExits[area]||scenes.town.spawn;
}
function renderMinimap(){
 const [x,y]=townMapPosition();
 const direction=state.scene==='town'?facing:null;
 const key=[x,y,direction].join(',');
 if(key===lastMinimapKey)return;
 lastMinimapKey=key;
 LUMINA_TILEMAP.drawMinimap($('minimap'),x,y,direction);
}
function initOverview(){
 $('overviewLandmarks').replaceChildren(...scenes.town.objects.map(([,name,,x,y])=>{
  const label=document.createElement('span');
  label.className='atlas-landmark';
  label.textContent=name;
  label.style.left=`${x}%`;
  label.style.top=`${y}%`;
  return label;
 }));
}
function renderOverview(){
 LUMINA_TILEMAP.drawOverview($('overviewMap'));
 const [x,y]=townMapPosition();
 $('overviewPlayer').style.left=`${x}%`;
 $('overviewPlayer').style.top=`${y}%`;
 $('overviewLocation').textContent=`你的位置 · ${scenes[state.scene].name}`;
}
function renderProgress(){
 const atlasEntries=LUMINA_ATLAS.read(localStorage),filter=$('atlasFilter').value||'all',storySearch=($('storySearch').value||'').trim().toLocaleLowerCase(),storyType=$('storyType').value||'all',key=[state.day,state.time,state.scene,state.finished,state.energy,state.money,state.stock,JSON.stringify(state.cafeSpecialDays),JSON.stringify(state.arcFlags),JSON.stringify(state.arcDrafts),JSON.stringify(state.jointFlags),JSON.stringify(state.jointDrafts),JSON.stringify(state.storyFlags),JSON.stringify(state.storyOffer),JSON.stringify(state.npcTrust),JSON.stringify(state.npcActionFlags),JSON.stringify(state.weekProjects),state.events.length,!!state.gathering,atlasEntries.length,filter,storySearch,storyType].join(',');
 if(key===lastProgressKey)return;
 lastProgressKey=key;
 const completed=state.finished?7:state.day-1;
 $('progressDay').textContent=state.finished?'七天已結束':`第 ${state.day} 天`;
 $('daysCompleted').textContent=`已完成 ${completed} / 7 天`;
 $('weekProgress').value=completed;
 $('energyValue').textContent=`${state.energy} / 100`;
 $('energyProgress').value=state.energy;
 $('bagMoney').textContent=`${state.money} 元`;
 $('bagStock').textContent=`${state.stock} 份`;
 $('questTitle').textContent=state.finished?'七天的故事已完成':'微光咖啡館的七天';
 const schedule=residentSchedule(state.day,state.time);
 const objective=mainQuestHint();
 if($('questObjective').textContent!==objective)$('questObjective').textContent=objective;
 const sideCount=$('questSideCount');
 const sideText=state.finished?'':'今日尚可觸發支線 '+remainingSideStories(schedule)+' 件';
 if(sideCount.textContent!==sideText)sideCount.textContent=sideText;
 sideCount.hidden=state.finished;
 $('todayPlan').textContent=state.finished?'本週已結束。':dailyPendingText().join(' · ')||'今天想完成的故事都已安排；準備好就能換日。';
 $('storyPreparation').textContent=Object.entries(LUMINA_WEEK.projects).map(([id,def])=>{const status=LUMINA_WEEK.projectStatus(state,id);return `${people[id].name}：${scenes[def.scene].name} · ${def.title}（${status==='complete'?'已準備':state.gathering?'本週未準備':status==='ready'?'可準備':'第3天起，先完成兩段談心'}）`}).join('\n');
 const residentPlan=$('residentPlan');residentPlan.replaceChildren();
 for(const id of ['hao','ning','yu','an','mei','gran']){const count=LUMINA_ARCS.arcCount(state,id),status=LUMINA_ARCS.arcStatus(state,id),line=document.createElement('p');line.textContent=`${people[id].name} · ${scenes[schedule[id]].name} · ${count} / 7 段 · ${status==='ready'?(state.arcDrafts[id]?`接續第 ${state.arcDrafts[id].choices.length+1} 輪`:'今天可談'):status==='done-today'?'今天已談':'稍後再談'} · 信任 ${state.npcTrust[id]||0}`;residentPlan.append(line)}
 const definitions=LUMINA_STORY.storyDefinitions(),outlook=LUMINA_STORY.storyOutlook(state),pendingLine=document.createElement('p');
 pendingLine.textContent=outlook.pending.length?`待接續的事件：${outlook.pending.map(def=>`${def.title}（${scenes[def.scene].name}）`).join('、')}`:'目前沒有待接續的場景事件。';residentPlan.append(pendingLine);
 const reminders=$('storyOutlook');reminders.replaceChildren();
 const addReminder=text=>{const line=document.createElement('p');line.textContent=text;reminders.append(line)};
 for(const event of outlook.today){
  const availableNow=schedule[event.owner]===event.scene;
  addReminder(`${availableNow?'今日最後機會':'今日白天已錯過'}：${event.title} · ${scenes[event.scene].name} · ${people[event.owner].name}${event.after?'（後續已解鎖）':''}`);
 }
 for(const event of outlook.tomorrow){const parent=event.unlockBy&&definitions[event.unlockBy];addReminder(`明日限時：${event.title} · ${scenes[event.scene].name} · ${people[event.owner].name}${parent?`；今天先完成「${parent.title}」`:''}`)}
 if(outlook.missed.length)addReminder(`本週已錯過 ${outlook.missed.length} 件限時事件；可在下一輪追尋。`);
 if(!reminders.children.length)addReminder('目前沒有即將截止的事件。');
 const weekMap=$('storyWeekMap');weekMap.replaceChildren();for(let day=1;day<=7;day++){const places=residentSchedule(day),limited=Object.values(definitions).filter(event=>event.day===day),line=document.createElement('p');line.textContent=`第 ${day} 天${day===state.day?' · 今天':''}：${Object.entries(places).map(([id,scene])=>`${people[id].name}在${scenes[scene].name}`).join('、')}${day>=3&&day<7?'；18:00 六位居民到咖啡館相聚':''}${limited.length?`；當日限定：${limited.map(event=>event.requires?`${event.title}（先完成「${definitions[event.requires].title}」）`:event.title).join('、')}`:''}`;weekMap.append(line)}
 const board=$('storyBoard'),openBoard=[...board.children].map(group=>group.open);board.replaceChildren();
 for(const [sceneIndex,scene] of ['town','cafe','school','bakery','shop','park'].entries()){
  const present=Object.keys(schedule).filter(id=>schedule[id]===scene),available=state.finished?[]:LUMINA_STORY.storyCandidates(state,scene,present),candidates=available.filter(event=>{
   const selected=state.storyOffer?.[`${state.day}-${scene}`]===event.id;
   return (storyType==='all'||storyType==='after'&&event.after||storyType==='root'&&!event.after||storyType==='tracked'&&selected)&&(!storySearch||`${event.title} ${people[event.owner]?.name||''} ${scenes[scene].name}`.toLocaleLowerCase().includes(storySearch));
  }),group=document.createElement('details'),summary=document.createElement('summary');
  group.open=!!openBoard[sceneIndex];
  summary.textContent=`${scenes[scene].name} · ${candidates.length}${storySearch||storyType!=='all'?` / ${available.length}`:''} 件今日可追的事${state.scene===scene?'（目前所在地）':''}`;group.append(summary);
  if(!candidates.length){const line=document.createElement('p');line.textContent=available.length?'此篩選下沒有事件。':LUMINA_STORY.storyChoiceToday(state,scene)?'今天已完成一件場景事件。':'今天沒有可遇見的事件。';group.append(line)}
  for(const event of candidates){
   const row=document.createElement('div'),button=document.createElement('button'),selected=state.storyOffer?.[`${state.day}-${scene}`]===event.id,follow=definitions[`${event.id}-after`];
   row.className='story-board-row';button.type='button';button.textContent=`${selected?'正在追蹤 · ':'追蹤 · '}${event.day===state.day?'今日限定 · ':''}${event.title}${event.after?'（後續）':follow?` → ${follow.day?`第 ${follow.day} 天`:'隔天起'}可接「${follow.title}」`:''}`;button.disabled=selected;
   button.onclick=()=>{try{LUMINA_STORY.selectStoryOffer(state,scene,event.id,present);$('storyBoardStatus').textContent=`已追蹤「${event.title}」。前往${scenes[scene].name}與事件標記互動。`;save();render()}catch(error){$('storyBoardStatus').textContent=error.message||'這件事暫時無法追蹤'}};
   row.append(button);group.append(row)
  }
  board.append(group)
 }
 const eveningMeetup=state.day>=3&&state.day<7&&state.time<18,cafeSchedule=eveningMeetup?residentSchedule(state.day,18):schedule,cafePeople=Object.keys(cafeSchedule).filter(id=>cafeSchedule[id]==='cafe'),jointIds=state.finished?[]:LUMINA_JOINT.candidates({...state,scene:'cafe'},cafePeople),jointGroup=document.createElement('details'),jointSummary=document.createElement('summary');jointGroup.open=!!openBoard[6];jointSummary.textContent=`居民共同對話 · ${jointIds.length} 段${eveningMeetup?'傍晚可遇見':'可接續'}`;jointGroup.append(jointSummary);if(!jointIds.length){const line=document.createElement('p');line.textContent='兩位居民在咖啡館相遇、各完成兩段談心後，會出現共同對話。';jointGroup.append(line)}for(const id of jointIds){const line=document.createElement('p');line.textContent=`${LUMINA_JOINT.stories[id].title} · ${LUMINA_JOINT.stories[id].people.map(person=>people[person].name).join('與')} · ${eveningMeetup?'18:00 到咖啡館點「等候傍晚相聚」':'前往咖啡館的 ✧ 標記'}${state.jointDrafts[id]?'（已保留第一輪）':''}`;jointGroup.append(line)}board.append(jointGroup);
 const timeline=$('storyTimeline'),records=state.events.filter(event=>event&&event.choice&&event.owner),projects=Object.entries(state.weekProjects||{}).filter(([id,entry])=>LUMINA_WEEK.projects[id]?.choices[entry?.choice]).map(([id,entry])=>({day:entry.day,title:LUMINA_WEEK.projects[id].title,owner:id,choice:LUMINA_WEEK.projects[id].choices[entry.choice].label,outcome:LUMINA_WEEK.projects[id].choices[entry.choice].result})),choices=[...records,...projects];if(state.gathering)choices.push({day:7,title:'微光開放夜',owner:null,choice:state.gathering.choice===0?'輪流分享':'安靜相聚',outcome:state.gathering.lines.at(-1)});choices.sort((a,b)=>a.day-b.day);timeline.replaceChildren();$('storyTimelineCount').textContent=`${choices.length} 段`;
 if(!choices.length){const line=document.createElement('p');line.textContent='本週還沒有完成的選擇。與居民談心或完成場景事件後，會按順序記在這裡。';timeline.append(line)}
 for(const record of choices){const line=document.createElement('p'),names=[record.owner,record.partner].filter(id=>people[id]).map(id=>people[id].name).join('與'),result=record.outcome||record.arcOutcome||(record.success?'事情有了進展。':record.kind===false?'居民會依自己的步調繼續。':'事情尚未如願，後續仍待觀察。');line.textContent=`第 ${record.day} 天 · ${record.title}${names?` · ${names}`:''}\n你選擇「${record.choice}」。${result}`;timeline.append(line)}
 const atlas=LUMINA_ATLAS.progress(atlasEntries),visible=atlasEntries.filter(entry=>entry.kind!=='ending'&&(filter==='all'||entry.scene===filter||entry.owner===filter||entry.partner===filter)),visibleDefinitions=Object.values(definitions).filter(event=>filter==='all'||event.scene===filter||event.owner===filter),seenHere=new Set(visible.filter(entry=>entry.kind==='event').map(entry=>entry.id)).size;
 $('atlasCount').textContent=`${atlas.seen} / ${atlas.total} 事件`;
 $('collectionSummary').textContent=`場景事件 ${atlas.events.seen} / ${atlas.events.total} · 居民章節 ${atlas.arcs.seen} / ${atlas.arcs.total} · 共同對話 ${atlas.joints.seen} / ${atlas.joints.total} · 結局 ${atlas.endings.seen} / ${atlas.endings.total}`;
 const residents=$('residentCollection');residents.replaceChildren();for(const [id,person] of Object.entries(people)){const read=new Set(atlasEntries.filter(entry=>entry.kind==='arc'&&entry.owner===id).map(entry=>entry.id)),missing=Array.from({length:7},(_,index)=>index+1).filter(chapter=>!read.has(`arc-${id}-${chapter}`)),line=document.createElement('p');line.textContent=`${person.name} · 已讀 ${7-missing.length} / 7 段 · ${missing.length?`未讀第 ${missing.join('、')} 章`:'七章已讀完'}`;residents.append(line)}
 const pairs=$('jointCollection');pairs.replaceChildren();for(const [id,story] of Object.entries(LUMINA_JOINT.stories)){const read=atlasEntries.some(entry=>entry.kind==='joint'&&entry.id===`joint-${id}`),line=document.createElement('p');line.textContent=`${story.people.map(person=>people[person].name).join('與')} · ${read?`${story.title} · 已讀`:`第 ${story.day} 天起可遇見 · 尚未讀到`}`;pairs.append(line)}
 $('endingCollectionCount').textContent=`${atlas.endings.seen} / ${atlas.endings.total}`;
 const endings=$('endingCollection');endings.replaceChildren();for(const rule of LUMINA_ENDINGS.rules){const read=atlasEntries.filter(entry=>entry.kind==='ending'&&entry.id===`ending-${rule.id}`),line=document.createElement('p');line.textContent=read.length?`${rule.title} · 已解鎖${read.at(-1).outcome?`\n${read.at(-1).outcome}`:''}`:'？？？ · 尚未解鎖';endings.append(line)}
 const atlasBox=$('storyAtlas'),openAtlas=new Set([...atlasBox.children].filter(group=>group.open).map(group=>group.dataset?.scene));atlasBox.replaceChildren();const visibleCount=document.createElement('p');visibleCount.textContent=`目前顯示 ${visible.length} 個已讀選擇；此範圍已讀 ${seenHere} / ${visibleDefinitions.length} 件場景事件；全圖鑑共 ${atlas.branches} 個紀錄（含結局）。`;atlasBox.append(visibleCount);
 if(!visible.length){const empty=document.createElement('p');empty.textContent=atlasEntries.length?'這個篩選條件還沒有已讀分支。':'完成場景事件、居民故事或心事對話後，分支會記在這裡。';atlasBox.append(empty)}
 else for(const [scene,title] of [['town','小鎮'],['cafe','咖啡館'],['school','學校'],['bakery','麵包店'],['shop','雜貨店'],['park','公園'],['','居民故事與心事']]){const items=visible.filter(entry=>entry.scene===scene);if(!items.length)continue;const group=document.createElement('details'),summary=document.createElement('summary');group.dataset.scene=scene;group.open=openAtlas.has(scene);summary.textContent=`${title} · ${items.length} 個已讀選擇`;group.append(summary);for(const entry of items){const line=document.createElement('p');line.textContent=`${entry.title}（第 ${entry.day} 天）\n你選擇「${entry.choice}」。${entry.outcome||'這段結果留在當時的存檔。'}`;group.append(line)}atlasBox.append(group)}
 renderSaveSlots();
}
function renderNetwork(){const key=state.links.map(l=>`${l.from}>${l.to}:${l.id}`).join('|');if(key===lastNetworkKey)return;lastNetworkKey=key;$('linkCount').textContent=`${state.links.length} 條`;const svg=$('network'),ns='http://www.w3.org/2000/svg',ids=['player',...Object.keys(people)],pos=Object.fromEntries(ids.map((id,i)=>id==='player'?[id,[140,90]]:[id,[140+105*Math.cos((i-1)*Math.PI/3),89+65*Math.sin((i-1)*Math.PI/3)]]));svg.replaceChildren();for(const l of state.links){if(!pos[l.from]||!pos[l.to])continue;const line=document.createElementNS(ns,'line');for(const [k,v] of Object.entries({x1:pos[l.from][0],y1:pos[l.from][1],x2:pos[l.to][0],y2:pos[l.to][1]}))line.setAttribute(k,v);svg.append(line)}for(const id of ids){const [x,y]=pos[id],active=state.links.some(l=>l.from===id||l.to===id);const c=document.createElementNS(ns,'circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r',14);if(active)c.setAttribute('class','active');svg.append(c);const t=document.createElementNS(ns,'text');t.setAttribute('x',x);t.setAttribute('y',y+26);t.textContent=id==='player'?'你':people[id].name;svg.append(t)}}
function enter(id){if(state.scene==='town'&&id!=='town'&&scenes[id]){state.entries.push({scene:'town',x:state.x,y:state.y,door:id});state.townReturn=null}state.scene=id;[state.x,state.y]=scenes[id].spawn;save();render()}
function leave(){const previous=state.scene;const fallback=previous==='memory'?{scene:scenes[state.origin]?state.origin:'cafe',x:scenes[state.origin]?.spawn?.[0]??15,y:scenes[state.origin]?.spawn?.[1]??75}:{scene:'town',x:townExits[previous]?.[0]??28,y:townExits[previous]?.[1]??43};const entry=state.entries.pop()||fallback;state.scene=entry.scene;const legacy=state.scene==='town'&&state.townReturn?.scene===previous&&Number.isFinite(state.townReturn.x)&&Number.isFinite(state.townReturn.y)?[state.townReturn.x,state.townReturn.y]:null;const point=legacy&&walkable(...legacy)?legacy:walkable(entry.x,entry.y)?[entry.x,entry.y]:state.scene==='town'?(townExits[entry.door||previous]||scenes.town.spawn):scenes[state.scene].spawn;place(...point);if(state.scene==='town')state.townReturn=null;save();render()}
function clearDialogSceneClasses(){for(const name of ['ending-view','npc-dialogue','story-prelude','story-scene','shop-story','school-story','park-story','cafe-service','shop-service','school-service','park-service'])$('dialog').classList.remove(name)}
function openSystem(title,text,force=false){if(endingOpen&&!force)return;liveDialogue=null;busy=false;resetPrelude();captureFocus();$('eventChoices')?.remove();$('dialogChoices')?.remove();$('arcNavigation')?.remove();$('cafeChoices')?.remove();$('shopChoices')?.remove();$('schoolChoices')?.remove();$('parkChoices')?.remove();shopMenuOpen=false;talking='system';clearDialogSceneClasses();$('dialog').classList.add('system');$('dialog').dataset.emotion='neutral';$('speaker').textContent=title;$('speakerRole').textContent='小鎮記事';$('dialog').setAttribute('aria-describedby','speech');$('speech').textContent=text;$('conversation').replaceChildren();$('dialogueBacklog').hidden=true;$('talkForm').classList.add('hidden');$('dialogHelp').textContent='按 Esc 離開';$('dialog').classList.remove('hidden');setModal(true);$('close')?.focus?.();if(force)endingOpen=true}
function describeKindness(result, label, links) {
 const principle = result.principles.join('、');
 if (!principle) return '你把決定留給了對方。';
 const onward = result.propagated ? links.at(-1) : null;
 const path = onward ? `這份幫助也從${people[onward.from].name}傳到了${people[onward.to].name}。` : '';
 return `${principle} · ${label}。${path}`;
}
function resetPrelude(){
 const button=$('beginConversation');
 button.onclick=null;
 button.classList.add('hidden');
}
function showDialoguePrelude(title,narration,onContinue){
 if(endingOpen)return;
 openSystem(title,narration);
 $('speakerRole').textContent='前情提要';
 $('dialog').classList.add('story-prelude');
 $('dialogHelp').textContent='按 Esc 返回場景';
 const button=$('beginConversation');
 const proceed=()=>{if(button.onclick===proceed)onContinue()};
 button.onclick=proceed;
 button.classList.remove('hidden');
 button.focus();
}
const archivedRecap=/^(?:我記得第 \d+ 天的「[^」]+」。你選擇了|我還記得「[^」]+」。(?:事情有了些進展|結果還不確定)，但你當時選擇)/;
function appendConversationLine(id,role,text){
 if(!text)return;
 const line=document.createElement('p');
 line.className='chat-line chat-'+role;
 const name=document.createElement('strong'),body=document.createElement('span');
 name.textContent=role==='user'?'你':role==='narrator'?'旁白':people[id].name;
 body.textContent=text;
 line.append(name,body);
 const log=$('conversation');
 log.append(line);
 log.scrollTop=log.scrollHeight;
}
function openPlayableDialogue(id,session,title,role,opening=''){
 openSystem(title,'');
 liveDialogue={...session,id,proposedChoice:null,offTopic:0,ended:false};
 talking=id;
 history=opening?[{role:'assistant',content:opening}]:[];
 $('dialog').classList.remove('system');
 $('dialog').classList.add('npc-dialogue');
 $('dialog').setAttribute('aria-describedby','conversation');
 $('speakerRole').textContent=role;
 const [x,y]=portraitPositions[id];
 $('portraitArt').style.setProperty('--portrait-x',x);
 $('portraitArt').style.setProperty('--portrait-y',y);
 appendConversationLine(id,'assistant',opening);
}
function closeConversation(){
 if(!liveDialogue)return;
 liveDialogue.ended=true;
 $('eventChoices')?.remove();
 $('dialogChoices')?.remove();
 $('arcNavigation')?.remove();
 $('talkForm').classList.add('hidden');
 $('dialogHelp').textContent='對話已結束 · 按 Esc 或 × 返回場景';
 $('close')?.focus?.();
}
function refreshDialogueMode(){
 if(!liveDialogue||liveDialogue.ended)return;
 const scripted=$('eventChoices'),shortcuts=$('dialogChoices');
 const offline=configuredMode==='離線備援'||liveDialogue.offline;
 if(scripted)scripted.hidden=configuredMode==='Gemini'&&!offline;
 if(shortcuts)shortcuts.hidden=configuredMode==='Gemini'&&!offline;
 if(offline){
  $('talkForm').classList.add('hidden');
  $('dialogHelp').textContent=liveDialogue.offline?'AI 暫時無法連線 · 已切換為離線選擇':'離線對話 · 選擇回應 · Esc 暫離';
  (scripted||shortcuts)?.children[0]?.focus?.();
 }else{
  $('talkForm').classList.remove('hidden');
  $('dialogHelp').textContent='輸入你想說的話 · Esc 暫離';
  $('talk')?.focus?.();
 }
}
function splitStoryOpening(text){
 const line=text.match(/^(.*?)(?:\n|說[：:])「([^「」]+)」$/s);
 return line?{narration:line[1].trim(),opening:line[2]}:{narration:text,opening:''};
}
function openChoiceEvent(id){
 const schedule=residentSchedule(state.day);
 const present=Object.keys(schedule).filter(person=>schedule[person]===state.scene);
 if(!LUMINA_STORY.storyCandidates(state,state.scene,present).some(event=>event.id===id))return;
 const event=LUMINA_STORY.storyEvent(state,id);
 const {narration,opening}=splitStoryOpening(event.description);
 showDialoguePrelude(event.title,narration,()=>{
  const owner=event.owner;
  openPlayableDialogue(owner,{kind:'event',event},people[owner].name,people[owner].name+'的故事 · '+event.title,opening);
  $('dialog').classList.add('story-scene');
  const classes={'neighbors':'shop-story','exam':'school-story','bench':'park-story'};
  const style=classes[id.replace(/-after$/,'')];
  if(style)$('dialog').classList.add(style);
  storyButtons(event.choices.map(([label,,cost])=>({label:cost?label+' · 體力 '+cost:label,disabled:state.energy<cost})),index=>settleStoryEvent(owner,event,index,event.choices[index][0]));
  refreshDialogueMode();
 });
 if(event.day!==undefined)$('dialogHelp').textContent='今日限定 · 按 Esc 返回場景';
}
function storyEventNextHint(id,success){
 const base=id.replace(/-after$/,'');
 const isRainStory=base==='rain',isShopStory=base==='neighbors',isSchoolStory=base==='exam',isParkStory=base==='bench';
 if(!isRainStory&&!isShopStory&&!isSchoolStory&&!isParkStory)return '';
 return isRainStory?(id==='rain'?'隔天再來咖啡館，聽聽許浩與那封信的後續。':success?'那封信已經寄出；下次見到許浩，可以問他後來的心情。':'下次見到許浩，可以聽他說說信的下一步。'):isShopStory?(id==='neighbors'?'隔天再回雜貨店，看看美玲想到什麼新方法。':success?'互助留言板有了第一個回應；再看看店裡的公告。':'留言板仍在等第一張回應；美玲會繼續留一張空白便條。'):isSchoolStory?(id==='exam'?'隔天再回學校，聽子寧說說她改寫考卷的下一步。':success?'子寧願意把練習卡留給同學；再看看共用筆記。':'子寧仍在整理自己的步調；共用筆記還為她留著空白。'):(id==='bench'?'隔天再回公園，聽聽陳安對長椅旁小聚的新想法。':success?'長椅旁多了新的約定；讀讀值日簿和長椅旁的小牌。':'陳安仍在照看長椅；讀讀值日簿，看看接下來能做什麼。');
}
function settleStoryEvent(id,event,index,input){
 try{
  const result=LUMINA_STORY.resolveStoryChoice(state,event.id,index);
  const narration=result.text.replace(/^你選擇「[^」]+」。\s*/,'');
  showDialogueTurn(id,input,'',narration,result.success?'happy':'neutral');
  const chapterHint=storyEventNextHint(event.id,result.success);
  if(chapterHint){
   const next=document.createElement('p');next.className='story-next';next.textContent=chapterHint;
   $('conversation').append(next);
  }
  const receipt=document.createElement('p');
  receipt.className='kindness-receipt';
  receipt.textContent=describeKindness(result,event.choices[index][0],state.links);
  $('conversation').append(receipt);
  LUMINA_CONVERSATION.recordCredit(state,id,input,{intent:'talk',assessment:{tags:result.principles,evidence:input,reason:'已完成場景選擇。'}},'choice');
  closeConversation();
  note(result.title+'：'+result.text);
 }catch(error){$('dialogHelp').textContent='目前無法進行：'+error.message}
}
function refreshNpcChoices(id){
 $('dialogChoices')?.remove();
 $('arcNavigation')?.remove();
 const choices=document.createElement('div');
 choices.id='dialogChoices';
 const prompts=LUMINA_NPC_ACTIONS.npcActionPrompts(state,id);
 if(id==='hao'&&state.storyFlags['rain-after']&&!(state.npcTalk.hao||[]).some(turn=>turn.input==='那封信後來怎麼了？')){
  prompts[0]={id:'letter',label:'那封信後來怎麼了？'};
 }
 for(const prompt of prompts){
  const button=document.createElement('button');
  button.type='button';
  button.textContent=prompt.label;
  button.onclick=()=>speak(prompt.label,prompt.id);
  choices.append(button);
 }
 const status=LUMINA_ARCS.arcStatus(state,id);
 if(status==='ready'||id!=='hao'&&status==='complete'){
  const button=document.createElement('button');
  button.type='button';
  button.id='arcNavigation';
  button.className='quiet-action';
  button.textContent=(id==='hao'?'主線談心 · ':'七日故事 · ')+LUMINA_ARCS.arcPrompt(state,id);
  button.onclick=()=>openResidentArc(id);
  $('talkForm').before(button);
 }
 $('talkForm').before(choices);
}
function renderDialogueBacklog(id){
 const panel=$('dialogueBacklog'),list=$('dialogueBacklogList');
 panel.hidden=false;
 list.replaceChildren();
 const records=(Array.isArray(state.npcTalk[id])?state.npcTalk[id]:[]).slice(-12);
 if(!records.length){
  const empty=document.createElement('p');
  empty.textContent='還沒有這週的日常對話。';
  list.append(empty);
  return;
 }
 for(const record of records){
  const line=document.createElement('p');
  const label=Object.hasOwn(record,'narration')&&!archivedRecap.test(record.reply)?people[id].name:'舊紀錄';
  line.textContent='第 '+record.day+' 天 · 你：'+record.input
   +(record.reply?'\n'+label+'：'+record.reply:'')
   +(record.narration?'\n旁白：'+record.narration:'');
  list.append(line);
 }
}
function openPerson(id){
 const person=people[id];
 if(!person)return;
 const chapter=LUMINA_ARCS.residentConversation(state,id);
 if(configuredMode==='Gemini'&&chapter){
  openResidentArc(id);
  return;
 }
 const recap=LUMINA_STORY.npcStoryRecap(state,id,person.name);
 const previous=LUMINA_ARCS.arcLatest(state,id,state.day+1);
 const ripple=LUMINA_STORY.townRippleLine(state,id);
 const confidence=LUMINA_NPC_ACTIONS.confidenceLine(state,id);
 const cafe=state.scene==='cafe'&&state.cafeSpecialDays.includes(state.day)
  ?cafeOrder(state.day).guest+'剛收到今日特調。'+CAFE_SERVICE_REACTIONS[id]:'';
 const narration=[recap?.narration,previous?(previous.title===recap?.title?previous.text:LUMINA_ARCS.arcLead(state,id,state.day+1)):'',
  ...LUMINA_JOINT.nextDayLines(state,id),ripple,confidence,cafe].filter(Boolean).join('\n\n');
 const proceed=()=>{
  const greeting=LUMINA_STORY.npcStoryLine(state,id,person.line);
  openPlayableDialogue(id,{kind:'chat'},person.name,person.role,greeting);
  renderDialogueBacklog(id);
  refreshNpcChoices(id);
  refreshDialogueMode();
 };
 if(narration)showDialoguePrelude(recap?.title||person.name+'的近況',narration,proceed);
 else proceed();
}
function storyButtons(options,onChoose){
 const panel=document.createElement('div');panel.id='eventChoices';panel.className='event-choices';
 options.forEach((option,index)=>{const button=document.createElement('button');button.type='button';button.textContent=option.label;button.disabled=!!option.disabled;button.onclick=()=>{if(button.disabled||state.finished)return;onChoose(index,panel)};panel.append(button)});
 $('talkForm').before(panel);panel.children[0]?.focus?.();return panel;
}
function arcTranscript(turns){
 const details=document.createElement('details');details.className='arc-transcript';
 const summary=document.createElement('summary');summary.textContent='回看這次談心的對話';details.append(summary);
 for(const turn of turns){const line=document.createElement('p');line.textContent=`你：${turn.choice}\n${turn.reply}`;details.append(line)}
 return details;
}
function finishResidentArc(id,result,count){
 appendConversationLine(id,'narrator',result.text);
 const next=document.createElement('p');next.className='story-next';
 next.textContent=state.day===7?'今晚大家在咖啡館相聚。讀完後按 Esc，點「微光開放夜」。':count>=1&&LUMINA_WEEK.projectStatus(state,id)==='ready'
  ?'讀完按 Esc，可在'+scenes[LUMINA_WEEK.projects[id].scene].name+'準備「'+LUMINA_WEEK.projects[id].title+'」。'
  :'今天的談心已完成。明天可以接著聽下一段，今天仍可自由探索。';
 $('conversation').append(next);
 $('speakerRole').textContent=people[id].name+' · '+(id==='hao'?'主線談心':'七日故事')+' '+(count+1)+' / 7 · 今天已完成';
 closeConversation();
 note(people[id].name+'的故事「'+result.title+'」：'+result.choice);
}
function openResidentArc(id){
 if(state.finished||!LUMINA_ARCS.definitions[id]||residentSchedule(state.day,state.time)[id]!==state.scene)return;
 const view=LUMINA_ARCS.residentConversation(state,id);
 if(!view){openSystem(people[id].name+' · 故事回顧',LUMINA_ARCS.arcRecap(state,id));return}
 const opening=view.turn===0?splitStoryOpening(view.text):null;
 if(opening&&!state.arcDrafts[id]){
  showDialoguePrelude(view.title,opening.narration,()=>openResidentConversation(id,opening.opening));
 }else openResidentConversation(id,opening?.opening);
}
function showArcRound(id,view){
 liveDialogue.view=view;
 liveDialogue.proposedChoice=null;
 $('speakerRole').textContent=people[id].name+' · '+(id==='hao'?'主線談心':'七日故事')
  +' '+view.chapter+' / 7 · 第 '+(view.turn+1)+' / 3 輪';
 $('eventChoices')?.remove();
 storyButtons(view.choices,index=>advanceDialogueArc(id,view,index,view.choices[index].label));
 refreshDialogueMode();
}
function openResidentConversation(id,opening=''){
 const view=LUMINA_ARCS.residentConversation(state,id);
 if(!view)return;
 openPlayableDialogue(id,{kind:'arc',view,day:state.day},people[id].name,'',opening);
 const exchanges=state.arcDrafts[id]?.exchanges;
 if(Array.isArray(exchanges)){
  for(const turn of exchanges.slice(-6)){
   if(typeof turn?.input==='string'&&typeof turn.reply==='string')appendDialogueExchange(id,turn.input,turn.reply,turn.narration||'');
  }
 }else if(view.history.length)$('conversation').append(arcTranscript(view.history));
 showArcRound(id,view);
 const offered=state.arcDrafts[id]?.offeredChoice;
 if(Number.isInteger(offered)&&view.choices[offered])liveDialogue.proposedChoice=offered;
}
function advanceDialogueArc(id,view,index,input,reply='',emotion='neutral'){
 const current=LUMINA_ARCS.residentConversation(state,id);
 if(!liveDialogue||state.day!==liveDialogue.day||!current||current.chapter!==view.chapter||current.turn!==view.turn)return;
 const result=LUMINA_ARCS.advanceResidentConversation(state,id,index,view.turn);
 const narration=result.complete?'':result.view.text;
 if(!result.complete)LUMINA_ARCS.saveResidentExchange(state,id,result.view,{input,reply,narration});
 showDialogueTurn(id,input,reply,narration,emotion);
 if(result.complete)finishResidentArc(id,result,view.chapter-1);
 else showArcRound(id,result.view);
}
function openWeekProject(id){
 const def=LUMINA_WEEK.projects[id];if(!def||state.finished||state.scene!==def.scene)return;
 const status=LUMINA_WEEK.projectStatus(state,id);if(status==='locked')return;
 if(status==='complete'){openSystem(def.title,def.choices[state.weekProjects[id].choice].display+'\n\n第七天，這份準備會出現在微光開放夜。');return}
 openSystem(def.title,def.description);$('speakerRole').textContent='開放夜準備 · 兩種做法都會留下成果';
 storyButtons(def.choices.map(c=>({label:`${c.label} · 體力 ${c.cost} · 1 小時`,disabled:state.energy<c.cost})),index=>{
  if(LUMINA_WEEK.projectStatus(state,id)!=='ready')return;
  const text=LUMINA_WEEK.resolveProject(state,id,index);$('eventChoices')?.remove();$('speech').textContent=text;markMet(id);note(`為開放夜準備「${def.title}」：${def.choices[index].label}`);save();render();
 });
}
function openGathering(){
 if(state.finished||state.day!==7||state.scene!=='cafe')return;
 if(state.gathering){openSystem('微光開放夜 · 回望',LUMINA_WEEK.gatheringLines(state).join('\n\n'));return}
 openSystem('微光開放夜',`已準備 ${Object.keys(state.weekProjects).length} / ${Object.keys(LUMINA_WEEK.projects).length} 項。開放夜開始後不再新增準備成果；想先準備可按 Esc 返回。\n\n`+'你把最後一張摺椅打開。有人把帶來的東西放上桌，有人兩手空空。周奶奶拍拍身邊的椅墊。\n\n你想怎麼度過這個晚上？');
 storyButtons([{label:'圍成一圈，邀請大家分享這週的一件事'},{label:'不安排發言，留一個可以安靜坐下的晚上'}],index=>{
  if(state.gathering)return;
  const text=LUMINA_WEEK.resolveGathering(state,index);$('eventChoices')?.remove();$('speech').textContent=text;
  const next=document.createElement('p');next.className='story-next';next.textContent='按 Esc 後仍可談心或探索。準備離開時，按「結束今天」查看這一週的結局。';$('conversation').replaceChildren(next);note('微光開放夜結束了；你們把下一次的時間留了下來。');save();render();
 });
}
function openJointBoard(){
 const present=Object.entries(residentSchedule(state.day,state.time)).filter(([,scene])=>scene==='cafe').map(([person])=>person),ids=LUMINA_JOINT.candidates(state,present);if(state.scene!=='cafe'||!ids.length)return;
 openSystem('居民共同對話','兩位居民在咖啡館碰面。選擇想聽的一段對話；按 Esc 可稍後再來。');$('speakerRole').textContent='咖啡館 · 可接續的故事';
 storyButtons(ids.map(id=>({label:`${LUMINA_JOINT.stories[id].title} · ${LUMINA_JOINT.stories[id].people.map(person=>people[person].name).join('與')}${state.jointDrafts[id]?'（接著聊）':''}`})),index=>openJoint(ids[index]));
}
function jointResidents(){
 const schedule=residentSchedule(state.day,state.time);
 return Object.keys(schedule).filter(person=>schedule[person]===state.scene);
}
function waitForEvening(){
 if(state.scene!=='cafe'||state.day<3||state.day>=7||state.time>=18)return;
 const hours=18-state.time,energySpent=Math.min(state.energy,4*hours);
 state.time=18;
 state.energy-=energySpent;
 save();render();
 openSystem('傍晚的咖啡館',`你在店裡等到 18:00。白天各自忙碌的居民陸續進門；今晚可找他們談心，或從 ✧ 標記選一段共同對話。等候 ${hours} 小時，體力減少 ${energySpent}。`);
}
function openJoint(id){
 const view=LUMINA_JOINT.view(state,id,jointResidents());
 if(!view)return;
 const [person]=view.people,draft=state.jointDrafts[id],names=view.people.map(id=>people[id].name).join('與');
 const start=()=>{
  openPlayableDialogue(person,{kind:'joint',view,day:state.day},names,'');
  if(draft){
   if(Array.isArray(draft.exchanges)){
    for(const turn of draft.exchanges.slice(-8)){
     if(typeof turn?.input==='string'&&typeof turn.reply==='string')appendDialogueExchange(person,turn.input,turn.reply,turn.narration||'');
    }
   }else appendConversationLine(person,'narrator',view.text);
  }
  showJointRound(view);
  if(Number.isInteger(draft?.offeredChoice)&&view.choices[draft.offeredChoice])liveDialogue.proposedChoice=draft.offeredChoice;
 };
 if(draft)start();
 else showDialoguePrelude(view.title,view.text,start);
}
function showJointRound(view){
 liveDialogue.view=view;
 liveDialogue.proposedChoice=null;
 $('speakerRole').textContent=view.title+' · 第 '+(view.turn+1)+' / 2 輪';
 $('eventChoices')?.remove();
 const choices=view.choices.map(option=>({...option,label:option.label+(option.cost?' · 體力 '+option.cost:'')}));
 storyButtons(choices,index=>advanceJointDialogue(view,index,view.choices[index].label));
 refreshDialogueMode();
}
function advanceJointDialogue(view,index,input,reply='',emotion='neutral'){
 if(liveDialogue?.kind!=='joint'||liveDialogue.day!==state.day||liveDialogue.view!==view)return;
 const person=liveDialogue.id;
 try{
  const result=LUMINA_JOINT.advance(state,view.id,index,view.turn,jointResidents());
  const upcoming=result.complete?null:LUMINA_JOINT.view(state,view.id,jointResidents());
  const narration=upcoming?.text||result.reply;
  if(upcoming)LUMINA_JOINT.saveExchange(state,view.id,{input,reply,narration});
  showDialogueTurn(person,input,reply,narration,emotion);
  if(result.complete){
   for(const resident of result.people)markMet(resident);
   $('speakerRole').textContent=view.title+' · 已完成';
   closeConversation();
   note('共同對話「'+result.title+'」：'+result.choice);
  }else showJointRound(upcoming);
 }catch(error){$('dialogHelp').textContent='目前無法進行：'+error.message}
}
function close(){talking=null;liveDialogue=null;busy=false;resetPrelude();endingOpen=false;shopMenuOpen=false;setModal(false);$('dialog').classList.add('hidden');$('talk').value='';render();restoreFocus()}
function cafeWindowText(){
 if(state.cafeSpecialDays.includes(state.day))return `${cafeOrder(state.day).guest}剛喝完今日特調，在窗邊慢慢把杯子放下。${cafeOrder(state.day).finish}`;
 if(state.weekProjects.hao)return LUMINA_WEEK.projects.hao.choices[state.weekProjects.hao.choice].display;
 if(state.storyFlags?.['rain-after']?.success)return '窗邊的杯墊上留著一圈淡淡的水痕。許浩已經寄出那封信，今天坐在這裡時，終於不再一直望著門口。';
 if(state.storyFlags?.rain)return '許浩曾在這裡捧著一封信，聽雨落在玻璃上。這張空椅還在，等他想說話時可以再坐下。';
 if(state.day>=5)return '窗邊的桌角放著一張河堤速寫。有人停下腳步看了很久，沒有打擾畫畫的人。';
 return '午後的光落在窗邊的空椅上。這裡一直留著一個位置，讓忙了一天的人可以慢慢把話說完。';
}
function openCafeOrder(){
 const order=cafeOrder(state.day),specialDone=state.cafeSpecialDays.includes(state.day);
 openSystem('今日點單',specialDone?'今日特調已送達。另一位客人走到吧台，想喝一杯熟悉的手沖咖啡。':`${order.guest}走到吧台。\n${order.line}\n\n你想為這位客人準備哪一杯？`);
 $('dialog').classList.add('cafe-service');
 $('speakerRole').textContent='微光咖啡館 · 咖啡機';
 const detail=document.createElement('p');detail.className='cafe-order-detail';
 detail.textContent=`今日推薦：${order.name}　·　原料 ${state.stock} 份　·　體力 ${state.energy}`;
 $('conversation').append(detail);
 const panel=document.createElement('div');panel.id='cafeChoices';
 for(const recipe of CAFE_RECIPES){
  const button=document.createElement('button');button.type='button';
  button.textContent=`${recipe.id==='special'?order.name:recipe.name}　·　原料 1 份 / 體力 ${recipe.energy} / 收入 ${recipe.price} 元`;
  button.disabled=state.stock<1||state.energy<recipe.energy||(recipe.id==='special'&&specialDone);
  button.onclick=()=>serveCafeOrder(recipe.id);
  panel.append(button);
 }
 $('conversation').after(panel);
 if(state.stock<1)$('dialogHelp').textContent='原料不足；關閉後點原料架補貨。';
 else if(state.energy<CAFE_RECIPES[0].energy)$('dialogHelp').textContent='體力不足；明天再為客人沖煮。';
 else if(specialDone)$('dialogHelp').textContent='今日特調已完成；仍可選經典手沖。';
}
function serveCafeOrder(recipeId){
 const recipe=CAFE_RECIPES.find(item=>item.id===recipeId);
 if(!recipe||state.scene!=='cafe'||state.finished||talking!=='system')return false;
 if(recipe.id==='special'&&state.cafeSpecialDays.includes(state.day)){ $('speech').textContent='今日特調已經送達，還可以供應經典手沖。';return false }
 if(state.stock<1||state.energy<recipe.energy){$('speech').textContent='原料或體力不足，請選擇其他做法。';return false}
 const day=state.day,order=cafeOrder(day),drink=recipe.id==='special'?order.name:recipe.name;
 state.stock--;
 state.money+=recipe.price;
 state.energy-=recipe.energy-4;
 state.coffeeServed=(state.coffeeServed||0)+1;
 if(recipe.id==='special')state.cafeSpecialDays.push(day);
 state.journal.unshift(`第 ${day} 天 · 為${order.guest}沖煮${drink}，收入 ${recipe.price} 元。`);
 state.journal=state.journal.slice(0,15);
 $('cafeChoices')?.remove();
 tick();
 if(state.finished)return true;
 $('speaker').textContent='咖啡完成';
 $('speakerRole').textContent=`${drink} · 已出杯`;
 $('speech').textContent=`你磨好咖啡豆，讓熱水慢慢流過濾紙。${recipe.id==='special'?order.finish:'熟悉的香氣在吧台散開，客人接過咖啡，向你道謝。'}\n\n收入 ${recipe.price} 元，原料 -1 份，體力 -${recipe.energy}。`;
 const next=document.createElement('p');next.className='cafe-receipt';next.textContent=`本週已出杯 ${state.coffeeServed} 杯 · 剩餘原料 ${state.stock} 份`;
 $('conversation').replaceChildren(next);
 $('dialogHelp').textContent='按 Esc 回到咖啡館';
 save();render();
 return true;
}
function openShopShelf(){
 const good=shopGood(state.day),foodDone=state.shopFoodDays.includes(state.day),careDone=state.shopCareDays.includes(state.day);
 const meiHere=residentSchedule(state.day,state.time).mei==='shop';
 openSystem('街角選物',`${good.note}\n\n${meiHere?'美玲把今日點心與留給鄰居的物資擺在同一個貨架上。':'美玲今天去咖啡館拜訪，留下今日點心、標價、投幣盒與互助包清單。'}`);
 shopMenuOpen=true;
 $('dialog').classList.add('shop-service');
 $('speakerRole').textContent='街角雜貨店 · 日用品貨架';
 const detail=document.createElement('p');detail.className='shop-order-detail';
 detail.textContent=`第 ${state.day} 天 · 金錢 ${state.money} 元 · 體力 ${state.energy}`;
 $('conversation').append(detail);
 const panel=document.createElement('div');panel.id='shopChoices';
 const choices=[
  {id:'food',label:`買一份${good.name} · 10 元 / 1 小時 / 體力 +16`,disabled:foodDone||state.money<10||state.energy>80},
  {id:'care',label:'替鄰居準備互助包 · 8 元 / 1 小時 / 體力 -4',disabled:careDone||state.money<8||state.energy<4}
 ];
 for(const choice of choices){const button=document.createElement('button');button.type='button';button.textContent=choice.label;button.disabled=choice.disabled;button.onclick=()=>chooseShopAction(choice.id);panel.append(button)}
 $('conversation').after(panel);
 $('dialogHelp').textContent=state.money<8?'金錢不足；看看公告，或先回咖啡館營業。':state.energy>80&&!careDone?'體力充足；仍可替鄰居準備互助包。':'每種行動每天各可完成一次 · Esc 離開';
}
function chooseShopAction(action){
 if(!shopMenuOpen||state.scene!=='shop'||state.finished||!['food','care'].includes(action))return false;
 const day=state.day,good=shopGood(day),food=action==='food',meiHere=residentSchedule(day,state.time).mei==='shop';
 if(food&&(state.shopFoodDays.includes(day)||state.money<10||state.energy>80))return false;
 if(!food&&(state.shopCareDays.includes(day)||state.money<8||state.energy<4))return false;
 if(food){state.money-=10;state.energy+=20;state.shopFoodDays.push(day)}
 else{
  state.money-=8;state.shopCareDays.push(day);state.kindness++;
  state.principles=[...new Set([...state.principles,'做好事','給人方便'])];
  const id=`shop-care-${day}`;
  state.links.push({from:'player',to:'mei',action:'替鄰居準備互助包',origin:id,id});
 }
 const text=food?`${meiHere?`你買下${good.name}，在店裡慢慢吃完。美玲把水杯推到你手邊：「先照顧好自己，才有力氣照顧別人。」`:`你把 10 元放進投幣盒，帶走${good.name}，在店裡慢慢吃完。美玲留下的紙條寫著：「也要記得照顧自己。」`}\n\n花費 10 元，體力恢復 16。`:`${meiHere?'你和美玲把米、蔬菜與一張手寫問候放進紙袋。':'你照著美玲留下的清單，把米、蔬菜與一張手寫問候放進紙袋。'}${state.storyFlags?.['neighbors-after']?.success?'留言板上很快有人寫下：「我可以幫忙送到家。」':'美玲記下需要物資的鄰居，約好親自送到門口。'}\n\n花費 8 元，體力消耗 4；這份善意留在了街角。`;
 state.journal.unshift(`第 ${day} 天 · ${food?`在雜貨店吃了${good.name}`:'替鄰居準備互助包'}。`);
 state.journal=state.journal.slice(0,15);
 $('shopChoices')?.remove();shopMenuOpen=false;
 tick();
 if(state.finished)return true;
 if(state.day!==day){close();return true}
 $('speaker').textContent=food?'今日點心':'互助包已備妥';
 $('speakerRole').textContent='街角雜貨店 · 今日紀錄';
 $('speech').textContent=text;
 $('conversation').replaceChildren();
 $('dialogHelp').textContent='按 Esc 回到雜貨店';
 save();render();
 return true;
}
function openSchoolDesk(){
 const lesson=schoolLesson(state.day),ningHere=residentSchedule(state.day,state.time).ning==='school',done=schoolWorkDone();
 openSystem('今日練習',`${lesson.prompt}\n\n${ningHere?'子寧把練習簿推過來，想試著從一道題開始。':'子寧今天在咖啡館，桌上留著她的練習簿；你可以替她留一張卡片。'}`);
 $('dialog').classList.add('school-service');
 $('speakerRole').textContent='小鎮小學 · 練習桌';
 const detail=document.createElement('p');detail.className='school-order-detail';
 detail.textContent=`第 ${state.day} 天 · ${lesson.topic} · 目前體力 ${state.energy} · 今日限一次`;
 $('conversation').append(detail);
 const panel=document.createElement('div');panel.id='schoolChoices';
 const choices=[
  {id:'review',label:`${ningHere?'陪子寧整理一道題':'留一張練習卡給子寧'} · 1 小時 / 體力 8 / 給人信心`},
  {id:'class',label:'整理給同學的共用提示卡 · 1 小時 / 體力 8 / 給人方便'}
 ];
 for(const choice of choices){const button=document.createElement('button');button.type='button';button.textContent=choice.label;button.disabled=done||state.energy<8;button.onclick=()=>chooseSchoolWork(choice.id);panel.append(button)}
 $('conversation').after(panel);
 $('dialogHelp').textContent=done?'今天的練習卡已完成；明天會有新的課題。':state.energy<8?'體力不足；明天再回來練習。':'兩種整理方式擇一，每天限一次 · Esc 離開';
}
function chooseSchoolWork(kind){
 if(state.scene!=='school'||state.finished||talking!=='system'||!$('dialog').classList.contains('school-service')||!['review','class'].includes(kind))return false;
 const day=state.day,lesson=schoolLesson(day),ningHere=residentSchedule(day,state.time).ning==='school';
 if(schoolWorkDone(day)||state.energy<8)return false;
 state.energy-=4;
 if(kind==='review')state.schoolReviewDays.push(day);else state.schoolClassDays.push(day);
 state.kindness++;
 state.principles=[...new Set([...state.principles,'做好事',kind==='review'?'給人信心':'給人方便'])];
 const id=`school-${kind}-${day}`;
 state.links.push({from:'player',to:'ning',action:kind==='review'?`整理${lesson.topic}練習`:`分享${lesson.topic}提示卡`,origin:id,id});
 state.journal.unshift(`第 ${day} 天 · 在學校${kind==='review'?'替子寧':'替同學'}整理「${lesson.topic}」練習卡。`);
 state.journal=state.journal.slice(0,15);
 $('schoolChoices')?.remove();
 tick();
 if(state.finished)return true;
 if(state.day!==day){close();return true}
 $('speaker').textContent=kind==='review'?'一題一題向前':'共用筆記已更新';
 $('speakerRole').textContent='小鎮小學 · 今日紀錄';
 $('speech').textContent=kind==='review'?`${ningHere?lesson.review:`你把「${lesson.topic}」的第一步寫成卡片，留在子寧的練習簿裡。她回來時就能從這裡開始。`}\n\n體力消耗 8；這份鼓勵留在教室裡。`:`${lesson.share}\n\n體力消耗 8；共用筆記多了一頁。`;
 $('conversation').replaceChildren();
 $('dialogHelp').textContent='按 Esc 回到教室';
 save();render();
 return true;
}
function openParkWork(){
 const task=parkDay(state.day),anHere=residentSchedule(state.day,state.time).an==='park',done=parkCareDone();
 openSystem('今日巡園',`${task.note}\n\n${anHere?'陳安把工具箱打開，問你想先照看哪一處。':'陳安今天在咖啡館；工具箱旁留著一張寫給志工的值日單。'}`);
 $('dialog').classList.add('park-service');
 $('speakerRole').textContent='風鈴公園 · 志工工具箱';
 const detail=document.createElement('p');detail.className='park-order-detail';
 detail.textContent=`第 ${state.day} 天 · ${task.title} · 目前體力 ${state.energy} · 今日限一次`;
 $('conversation').append(detail);
 const panel=document.createElement('div');panel.id='parkChoices';
 for(const choice of [{id:'path',label:'清理步道與落葉 · 1 小時 / 體力 8 / 給人方便'},{id:'garden',label:'照料花圃與花苗 · 1 小時 / 體力 8 / 給人歡喜'}]){
  const button=document.createElement('button');button.type='button';button.textContent=choice.label;button.disabled=done||state.energy<8;button.onclick=()=>chooseParkWork(choice.id);panel.append(button)
 }
 $('conversation').after(panel);
 $('dialogHelp').textContent=done?'今天的巡園已完成；明天還會有新的值日單。':state.energy<8?'體力不足；明天再來照看公園。':'兩種照護方式擇一，每天限一次 · Esc 離開';
}
function chooseParkWork(kind){
 if(state.scene!=='park'||state.finished||talking!=='system'||!$('dialog').classList.contains('park-service')||!['path','garden'].includes(kind))return false;
 const day=state.day,task=parkDay(day),anHere=residentSchedule(day,state.time).an==='park';
 if(parkCareDone(day)||state.energy<8)return false;
 state.energy-=4;
 if(kind==='path')state.parkPathDays.push(day);else state.parkGardenDays.push(day);
 state.kindness++;
 state.principles=[...new Set([...state.principles,'做好事',kind==='path'?'給人方便':'給人歡喜'])];
 const id=`park-${kind}-${day}`;
 state.links.push({from:'player',to:'an',action:kind==='path'?`清理${task.title}的步道`:`照料${task.title}的花圃`,origin:id,id});
 state.journal.unshift(`第 ${day} 天 · 在公園${kind==='path'?'清理步道':'照料花圃'}，完成「${task.title}」的巡園工作。`);
 state.journal=state.journal.slice(0,15);
 $('parkChoices')?.remove();tick();
 if(state.finished)return true;
 if(state.day!==day){close();return true}
 $('speaker').textContent=kind==='path'?'步道重新敞亮':'花圃又有了生氣';
 $('speakerRole').textContent='風鈴公園 · 今日紀錄';
 $('speech').textContent=`${kind==='path'?task.path:task.garden}${anHere?'\n陳安把今天的工作寫進值日簿，謝謝你一起照看公園。':'\n你把完成的工作寫在值日單上，陳安回來時就能看見。'}\n\n體力消耗 8；公園多了一份照顧。`;
 $('conversation').replaceChildren();$('dialogHelp').textContent='按 Esc 回到公園';save();render();return true;
}
function interact(o=nearest()){
 if(talking||!o)return;
 if(state.finished)return showEnding();
 if(o.type==='npc'){openPerson(o.id);return}
 if(o.id==='joint-board'){openJointBoard();return}
 if(o.id==='evening-meetup'){waitForEvening();return}
 if(o.id==='joint-trace'){const traces=LUMINA_JOINT.traces(state,state.scene);if(traces.length)openSystem('共同對話留下的痕跡',traces.map(item=>`第 ${item.day} 天 · ${item.title}\n${item.outcome}`).join('\n\n'));return}
 if(o.id.startsWith('joint-')){openJoint(o.id.slice(6));return}
 if(o.id.startsWith('project-')){openWeekProject(o.id.slice(8));return}
 if(o.id==='gathering'){openGathering();return}
 if(o.id==='scene-event'){openChoiceEvent(o.eventId);return}
 if(o.id==='scene-echo'){const echo=LUMINA_STORY.sceneEcho(state,state.scene);if(echo)openSystem(echo.title,echo.text);return}
 if(o.id==='back'||(o.id==='town'&&state.scene!=='town')){leave();return}
 if(scenes[o.id]){enter(o.id);return}
 if(o.id==='coffee'){openCafeOrder();return}
 if(o.id==='window'){
  const [title,story]=WINDOW_STORIES[state.day-1];
  openSystem(title,story+'\n\n'+cafeWindowText());
  $('speakerRole').textContent=`第 ${state.day} 天 · 窗邊座位`;
  return;
 }
 if(o.id==='market'){openShopShelf();return}
 if(o.id==='shelf'){openSystem('互助公告',shopNoticeText());return}
 if(o.id==='school-board'){const lesson=schoolLesson(state.day);openSystem('課堂黑板',`第 ${state.day} 天 · ${lesson.topic}\n\n${lesson.prompt}\n\n子寧提醒自己：一次只要看懂一小步。`);return}
 if(o.id==='school-desk'){openSchoolDesk();return}
 if(o.id==='school-notes'){openSystem('共用筆記',schoolNotesText());return}
 if(o.id==='memory'&&state.scene==='school'){openSystem('舊考卷',schoolExamText());return}
 if(o.id==='bench'){openSystem('舊長椅',parkBenchText());return}
 if(o.id==='park-notice'){openSystem('公園值日簿',parkNoticeText());return}
 if(o.id==='park-garden'){openSystem('花圃',parkGardenText());return}
 if(o.id==='park-work'){openParkWork();return}
 if(o.id==='stock'){
  if(state.money<12)return openSystem('原料架','補充三份原料需要 12 元；目前的金錢還不夠。');
  const day=state.day;
  state.money-=12;state.stock+=3;
  state.journal.unshift(`第 ${day} 天 · 花 12 元補充三份咖啡原料。`);
  state.journal=state.journal.slice(0,15);
  tick();
  if(!state.finished){save();render();openSystem('原料已補齊','新送來的咖啡豆已放上原料架。花費 12 元，補充 3 份原料；現在可以回到吧台繼續沖煮。')}
  return;
 }
 if(o.id.startsWith('clue-')){const i=Number(o.id.slice(5)),key=`${state.memoryOwner}-${i}`,clue=LUMINA_MEMORIES[state.memoryOwner].clues[i];if(!state.memoryClues.includes(key)){state.memoryClues.push(key);note(`在「${LUMINA_MEMORIES[state.memoryOwner].title}」理解了${clue[0]}。`);openSystem(clue[0],clue[1]);tick()}else openSystem(clue[0],clue[1]);return}
 let messages={bread:'還有剛出爐的麵包。也許能分享給需要的人。'};openSystem(o.name,messages[o.id]||'你停下來仔細看了看。');tick()
}
function enterDialogueMemory(id,reply){state.memoryOwner=id;state.origin=state.scene;state.principles=[...new Set([...state.principles,'存好心'])];state.entries.push({scene:state.scene,x:state.x,y:state.y,door:'memory'});note(`${people[id].name}同意分享人生記憶。`);markMet(id);close();enter('memory');openSystem(LUMINA_MEMORIES[id].title,reply+' 按 Esc 返回場景，再探索三件物品。')}
function appendDialogueExchange(id,input,reply,narration=''){
 if(archivedRecap.test(reply)){
  narration=[reply,narration].filter(Boolean).join('\n');
  reply='';
 }
 history.push({role:'user',content:input});
 if(reply)history.push({role:'assistant',content:reply});
 history=history.slice(-16);
 appendConversationLine(id,'user',input);
 appendConversationLine(id,'assistant',reply);
 appendConversationLine(id,'narrator',narration);
 return {reply,narration};
}
function showDialogueTurn(id,input,reply,narration,emotion){
 const recorded=appendDialogueExchange(id,input,reply,narration);
 if(!Array.isArray(state.npcTalk[id]))state.npcTalk[id]=[];
 state.npcTalk[id].push({day:state.day,input:input.slice(0,180),reply:recorded.reply.slice(0,360),narration:recorded.narration.slice(0,900)});
 state.npcTalk[id]=state.npcTalk[id].slice(-12);
 $('dialog').dataset.emotion=emotion;
 if(liveDialogue?.kind==='chat')renderDialogueBacklog(id);
 markMet(id);
 save();
 render();
}
function scriptedDialogue(id,input,actionId){
 const result=actionId==='letter'&&state.storyFlags['rain-after']
  ?{type:'talk',text:LUMINA_STORY.letterReply(state.storyFlags['rain-after'])}
  :LUMINA_NPC_ACTIONS.resolveNpcAction(state,id,actionId);
 if(result.type==='memory'&&LUMINA_MEMORIES[id]){
  enterDialogueMemory(id,result.text);
  return;
 }
 const acted=result.type==='action';
 const line=acted?LUMINA_NPC_ACTIONS.actionMemoryLine(id,result.success):result.text;
 const narration=acted?result.text+(result.propagated?' 這份幫助也傳到了另一位居民。':''):result.narration||'';
 showDialogueTurn(id,input,line,narration,acted?'happy':'neutral');
 if(acted){
  closeConversation();
  note('你與'+people[id].name+'一起「'+result.title+'」：'+result.text);
 }else{
  refreshNpcChoices(id);
  refreshDialogueMode();
 }
}
function dialogueContext(id,session,input){
 const event=session.event,view=session.view,action=LUMINA_NPC_ACTIONS.definitions[id];
 const options=event?event.choices.map(([label,,cost])=>({label,cost})):view?view.choices:
  action&&!state.npcActionFlags[id]?[{label:action.label,cost:action.energy}]:[];
 const letterReply=id==='hao'&&state.storyFlags['rain-after']?LUMINA_STORY.letterReply(state.storyFlags['rain-after']):'';
 const facts=[
  letterReply,
  LUMINA_ARCS.arcLatest(state,id,state.day+1)?.text,
  ...LUMINA_JOINT.nextDayLines(state,id),
  state.weekProjects?.[id]&&LUMINA_WEEK.projects[id]?.choices[state.weekProjects[id].choice]?.display,
  ...Object.values(state.jointFlags||{}).filter(record=>record?.people?.includes(id)).slice(-2).map(record=>record.outcome)
 ].filter(Boolean).join('\n');
 return {
  scene:state.scene,day:state.day,energy:state.energy,helped:state.helped.includes(id),
  memory:Array.isArray(state.npcMemory[id])?state.npcMemory[id].slice(-3):[],
  talk:Array.isArray(state.npcTalk[id])?state.npcTalk[id].filter(record=>Object.hasOwn(record,'narration')).slice(-3):[],
  arc:LUMINA_ARCS.arcLatest(state,id,state.day+1),projects:state.weekProjects?.[id]||null,
  joint:Object.values(state.jointFlags||{}).filter(record=>record?.people?.includes(id)).slice(-2),
  gathering:state.gathering?{choice:state.gathering.choice}:null,
  topicKind:session.kind==='chat'?(options.length?'action':'chat'):session.kind,
  choiceCount:options.length,choiceContext:options.length?[event?.description||view?.text||action.title,
   ...options.map(({label,cost},index)=>index+'＝'+label+(cost>state.energy?'（體力不足）':''))].join('\n'):'',
  offeredChoice:session.proposedChoice,disconnectedTurns:session.offTopic,narrativeBeat:view?.text||'',
  arcTurn:view?.turn??null,
  arcGoal:view?view.title+' · '+(view.turn===(session.kind==='joint'?1:2)?'聊清最後的顧慮，讓角色有自己的下一步。':'談到眼下處境或下一段要接住的重點。')+' '+view.beat:'',
  arcNextBeat:view?.nextBeat||'',
  rememberedReply:LUMINA_STORY.npcRememberedReply(state,id,input,''),facts,letterReply,
 };
}
async function speak(input,actionId=null){
 const id=talking,session=liveDialogue;
 if(!people[id]||!session||session.ended||busy)return;
 if(state.finished){showEnding();return}
 if(actionId&&session.kind==='chat'){
  scriptedDialogue(id,input,actionId);
  return;
 }
 const context=dialogueContext(id,session,input);
 const isStoryConversation=session.kind==='arc'||session.kind==='joint';
 const source=state;
 busy=true;
 $('dialogHelp').textContent='思考中…… · Esc 暫離';
 const fallback=LUMINA_CONVERSATION.offlineReply(id,input,{
  ...context,facts:context.letterReply,arc:session.kind==='arc',topicTitle:session.view?.title||session.event?.title,topicId:session.event?.id
 });
 let result=fallback;
 try{
  const mode=await dialogueModeReady;
  if(liveDialogue!==session)return;
  if(mode!=='離線備援'&&!session.offline){
   const response=await fetch('/api/dialogue',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({person:id,input,history,context})});
   if(response.ok){
    const live=await response.json();
    result=live.mode==='離線備援'?{...fallback,unavailable:true}:live;
   }else result={...fallback,unavailable:true};
  }
 }catch{
  result={...fallback,unavailable:true};
 }finally{
  if(liveDialogue===session)busy=false;
 }
 if(liveDialogue!==session||state!==source)return;
 const plain=input.replace(/[，,。！!\s]/g,'');
 const question=/[?？]$|(?:嗎|呢)[。！!]*$|^(?:要不要|能不能|可不可以|是不是|如果)/.test(input);
 const accepted=/^(?:ok|好啊?|好的|行|對|可以|那就這樣|(?:ok|好)?(?:交給我|我來(?:幫你)?)(?:吧)?)$/i.test(plain);
 const declined=/^(?:不|不要|先不要|算了|等等|我想想|不是|不對)$/.test(plain);
 const farewell=/^(?:那?我)?(?:先走了|先去忙了|先告辭|晚點再聊|下次再聊|回頭見|再見|拜拜)[吧了]?$/.test(plain);
 if(result.unavailable)session.offline=true;
 let choice=null;
 if(declined&&session.proposedChoice!==null)session.proposedChoice=null;
 else if(!result.unavailable&&!question&&!farewell&&fallback.intent!=='harm'&&['talk','help'].includes(result.intent)){
  if(accepted&&session.proposedChoice!==null)choice=session.proposedChoice;
  else if(Number.isInteger(result.proposedChoice)&&result.proposedChoice>=0&&result.proposedChoice<context.choiceCount)choice=result.proposedChoice;
  else if(result.mode!=='Gemini'){
   const options=session.event?.choices.map(([label])=>({label}))||session.view?.choices||
    (context.choiceCount?[LUMINA_NPC_ACTIONS.definitions[id]]:[]);
   choice=LUMINA_CONVERSATION.choiceIndex(input,{options});
   if(!options[choice])choice=null;
  }
 }
 if(choice!==null&&session.kind==='event'){
  const cost=session.event.choices[choice][2];
  if(state.energy>=cost){
   settleStoryEvent(id,session.event,choice,input);
   return;
  }
  result={...result,reply:'這個做法需要 '+cost+' 點體力。先休息一下吧。',closeReason:null};
 }
 LUMINA_CONVERSATION.recordCredit(state,id,input,result,result.mode);
 if(choice!==null&&session.kind==='joint'){
  const option=session.view.choices[choice];
  if(!option.disabled){
   advanceJointDialogue(session.view,choice,input,result.reply,result.emotion);
   return;
  }
  result={...result,reply:'這個做法需要 '+option.cost+' 點體力。可以先聽聽他們自己的打算。',closeReason:null};
 }
 if(choice!==null&&session.kind==='arc'){
  const reply=result.mode==='Gemini'&&result.proposedChoice===choice?result.reply:'';
  advanceDialogueArc(id,session.view,choice,input,reply,result.emotion);
  return;
 }
 if(choice!==null&&session.kind==='chat'){
  scriptedDialogue(id,input,'help');
  return;
 }
 if(isStoryConversation&&result.mode==='Gemini'&&result.relevance==='related'&&!farewell&&
    ['talk','help'].includes(result.intent)&&!Number.isInteger(result.offeredChoice)){
  const turn=session.view.turn;
  const finalTurn=session.kind==='joint'?1:2;
  const advanced=turn<finalTurn&&result.arcProgress==='advance'&&!result.closeReason;
  const completed=turn===finalTurn&&result.arcProgress==='complete'&&result.closeReason==='goal';
  if(advanced||completed){
   if(session.kind==='joint')advanceJointDialogue(session.view,null,input,result.reply,result.emotion);
   else advanceDialogueArc(id,session.view,null,input,result.reply,result.emotion);
   return;
  }
 }
 const memoryRequest=/把.*往事|想.{0,12}(?:聽|聊|看).{0,12}(?:往事|過去|回憶|記憶)|(?:願意|可以|能不能).{0,12}(?:聊|分享|看看).{0,12}(?:往事|過去|回憶|記憶)/.test(input);
 if(!result.unavailable&&result.intent==='memory'&&LUMINA_MEMORIES[id]&&memoryRequest&&!/不想|不要|不用/.test(input)){
  enterDialogueMemory(id,result.reply);
  return;
 }
 if(Number.isInteger(result.offeredChoice)&&result.offeredChoice>=0&&result.offeredChoice<context.choiceCount)session.proposedChoice=result.offeredChoice;
 if(result.relevance==='unrelated'){
  session.proposedChoice=null;
  session.offTopic++;
 }else session.offTopic=0;
 const ended=farewell||result.closeReason==='farewell'||session.offTopic>=3||
  (session.offTopic>=2&&result.closeReason==='off_topic')||
  (!isStoryConversation&&result.closeReason==='goal'&&!question&&session.proposedChoice===null&&result.relevance==='related');
 const reply=ended&&(farewell||session.offTopic>=3)&&!result.closeReason
  ?LUMINA_CONVERSATION.farewells[id]:result.reply||'嗯，我在聽。';
 if(session.kind==='arc'){
  LUMINA_ARCS.saveResidentExchange(state,id,session.view,{input,reply,narration:''});
  state.arcDrafts[id].offeredChoice=ended?null:session.proposedChoice;
 }else if(session.kind==='joint'){
  LUMINA_JOINT.saveExchange(state,session.view.id,{input,reply,narration:''});
  state.jointDrafts[session.view.id].offeredChoice=ended?null:session.proposedChoice;
 }
 showDialogueTurn(id,input,reply,'',result.emotion);
 if(ended)closeConversation();
 else refreshDialogueMode();
}
document.addEventListener('keydown',e=>{if($('gameScreen').hidden||gameOverlayOpen())return;if(e.key==='Escape'){if(talking)close();return}if(talking&&e.key==='Tab'&&$('dialog').querySelectorAll){const items=[...$('dialog').querySelectorAll('button,input,summary')].filter(el=>!el.disabled&&!el.closest('.hidden')&&!el.closest('[hidden]'));if(items.length){const first=items[0],last=items.at(-1),active=document.activeElement,inside=$('dialog').contains?.(active)??false;if(!inside){e.preventDefault();(e.shiftKey?last:first).focus()}else if(e.shiftKey&&active===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&active===last){e.preventDefault();first.focus()}}return}if(talking||['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName))return;const k=e.key.toLowerCase();if('wasd'.includes(k)||e.key.startsWith('Arrow')){keys.add(k);e.preventDefault()}if(state.scene!=='town'&&/^[1-9]$/.test(k)){const o=objects()[Number(k)-1];if(o)interact(o)}if(k==='e')interact()});document.addEventListener('keyup',e=>{keys.delete(e.key.toLowerCase());save()});
window.addEventListener?.('blur',()=>{keys.clear();save()});
function animateIndoor(redraw=true){
 if(!indoorCanvas)return;
 const list=objects(),near=nearest(list);
 if(redraw)LUMINA_INTERIORS.draw(indoorCanvas,state.scene,state.x,state.y,facing,walkingFrame,list,state);
 for(const [index,marker] of mapObjectEls.entries()){
  if(list[index]?.type==='npc'){marker.style.left=list[index].x+'%';marker.style.top=list[index].y+'%'}
  if(list[index]?.id===near?.id)marker.classList.add('near');else marker.classList.remove('near');
 }
 const hint=$('hint');
 if(hint.textContent.startsWith('按 E：')||hint.textContent.startsWith('WASD /')){
  hint.textContent=near?`按 E：${near.name}`:'WASD / 方向鍵移動，走近標記按 E；也可點標記或按數字。';
 }
}
function loop(t){
 const seconds=lastFrame?Math.min(Math.max((t-lastFrame)/1000,0),.05):0;
 lastFrame=t;
 if(!$('gameScreen').hidden&&!gameOverlayOpen()&&!talking&&!state.finished){
  ambientSeconds+=seconds;
  const dx=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
  const dy=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
  const previousFacing=facing,wasWalking=walkingFrame>=0;
  walkingFrame=-1;
  if(dx||dy){
   facing=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';
   const [x,y]=state.scene==='town'?LUMINA_TILEMAP.move(state.x,state.y,dx,dy,seconds):LUMINA_INTERIORS.move(state.scene,state.x,state.y,dx,dy,seconds,state);
   if(x!==state.x||y!==state.y){
    state.x=x;state.y=y;stride+=seconds*9;walkingFrame=stride;render();
    if(t-lastSave>250){save();lastSave=t}
   }
  }
  if(walkingFrame<0&&(wasWalking||facing!==previousFacing)){
   if(townCanvas)renderTown();
   if(indoorCanvas)LUMINA_INTERIORS.draw(indoorCanvas,state.scene,state.x,state.y,facing,walkingFrame,objects(),state);
   renderMinimap();
  }
  if(indoorCanvas&&(walkingFrame>=0||t-lastAmbientPaint>=50)){
   animateIndoor(walkingFrame<0);
   lastAmbientPaint=t;
  }
 }
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop);
if(typeof ResizeObserver!=='undefined'){
 const mapResize=new ResizeObserver(()=>{if(townCanvas&&state.scene==='town')renderTown()});
 mapResize.observe($('map'));
}
function showGame(show){
 keys.clear();
 walkingFrame=-1;
 if(talking)close();
 $('mainMenu').hidden=show;
 $('gameScreen').hidden=!show;
 if(show){
  render();
  $('sceneName').focus();
 }else{
  save();
  $('startGame').focus();
 }
}
function restartGame(){
 if(talking&&!endingOpen)return;
 if(!confirm('確定重新開始七天故事？目前進度與結局會被覆蓋。'))return;
 state=fresh();LUMINA_ARCS.ensureArc(state);LUMINA_WEEK.ensureWeek(state);

 keys.clear();history=[];busy=false;endingOpen=false;returnFocus=null;walkingFrame=-1;stride=0;facing='down';lastFrame=0;
 lastMapKey='';lastNetworkKey=null;lastProgressKey='';lastMinimapKey='';
 for(const id of ['inventory','worldMap'])if($(id).open)$(id).close();
 close();save();showGame(true);
}
$('menuRestart').onclick=restartGame;
$('clearAtlas').onclick=()=>{if(!confirm('清除歷次已讀紀錄？目前這週已完成的故事仍會保留。'))return;LUMINA_ATLAS.clearHistory(state,localStorage);lastProgressKey='';renderProgress()};
$('atlasFilter').onchange=()=>{lastProgressKey='';renderProgress()};
$('storySearch').oninput=()=>{lastProgressKey='';renderProgress()};
$('storyType').onchange=()=>{lastProgressKey='';renderProgress()};
function slotKey(index){return `lumina-cafe-slot-${index}`}
function installBackup(bundle){const oldSave=localStorage.getItem(SAVE),oldAtlas=localStorage.getItem(LUMINA_ATLAS.key);try{localStorage.setItem(SAVE,JSON.stringify(bundle.game));localStorage.setItem(LUMINA_ATLAS.key,JSON.stringify(bundle.atlas))}catch(error){try{if(oldSave===null)localStorage.removeItem(SAVE);else localStorage.setItem(SAVE,oldSave);if(oldAtlas===null)localStorage.removeItem(LUMINA_ATLAS.key);else localStorage.setItem(LUMINA_ATLAS.key,oldAtlas)}catch{}throw error}}
function renderSaveSlots(){
 const box=$('saveSlots');box.replaceChildren();
 for(let index=1;index<=3;index++){
  const row=document.createElement('div'),label=document.createElement('span'),saveButton=document.createElement('button'),loadButton=document.createElement('button'),deleteButton=document.createElement('button');row.className='save-slot';let bundle=null,invalid=false;
  try{const raw=localStorage.getItem(slotKey(index));if(raw)bundle=LUMINA_SAVE_TOOLS.readBackup(raw)}catch{invalid=true}
  label.textContent=`欄位 ${index} · ${invalid?'資料無法讀取':bundle?LUMINA_SAVE_TOOLS.backupSummary(bundle):'空白'}`;
  saveButton.type='button';saveButton.textContent='存入';saveButton.onclick=()=>{if(bundle&&!confirm(`覆蓋欄位 ${index} 的紀錄？`))return;try{localStorage.setItem(slotKey(index),LUMINA_SAVE_TOOLS.createBackup(state,LUMINA_ATLAS.read(localStorage)));$('backupStatus').textContent=`已存入欄位 ${index}。`;renderSaveSlots()}catch(error){$('backupStatus').textContent=`無法存入欄位 ${index}：${error.message||'空間不足'}`}};
  loadButton.type='button';loadButton.textContent='讀取';loadButton.disabled=!bundle;loadButton.onclick=()=>{if(!bundle||!confirm(`讀取欄位 ${index}？\n${LUMINA_SAVE_TOOLS.backupSummary(bundle)}\n目前進度與圖鑑將被覆蓋。`))return;try{installBackup(bundle);location.reload()}catch(error){$('backupStatus').textContent=`無法讀取欄位 ${index}：${error.message||'請稍後再試'}`}};
  deleteButton.type='button';deleteButton.textContent='清除';deleteButton.disabled=!bundle&&!invalid;deleteButton.onclick=()=>{if(!confirm(`清除欄位 ${index} 的手動存檔？`))return;localStorage.removeItem(slotKey(index));$('backupStatus').textContent=`欄位 ${index} 已清除。`;renderSaveSlots()};
  row.append(label,saveButton,loadButton,deleteButton);box.append(row)
 }
}
$('exportSave').onclick=()=>{try{save();const data=LUMINA_SAVE_TOOLS.createBackup(state,LUMINA_ATLAS.read(localStorage)),url=URL.createObjectURL(new Blob([data],{type:'application/json'})),link=document.createElement('a');link.href=url;link.download=`lumina-cafe-day-${state.day}.json`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('backupStatus').textContent='備份檔已下載。'}catch(error){$('backupStatus').textContent=`無法下載備份：${error.message||'請稍後再試'}`}};
$('importSave').onchange=async event=>{const file=event.target.files?.[0];if(!file)return;try{if(file.size>8_000_000)throw Error('備份檔超過大小限制');const bundle=LUMINA_SAVE_TOOLS.readBackup(await file.text()),summary=LUMINA_SAVE_TOOLS.backupSummary(bundle);$('backupStatus').textContent=`檔案內容：${summary}`;if(!confirm(`匯入這份備份？\n${summary}\n目前七日進度與圖鑑會被覆蓋。`))return;const oldSave=localStorage.getItem(SAVE),oldAtlas=localStorage.getItem(LUMINA_ATLAS.key);try{localStorage.setItem(SAVE,JSON.stringify(bundle.game));localStorage.setItem(LUMINA_ATLAS.key,JSON.stringify(bundle.atlas))}catch(error){if(oldSave===null)localStorage.removeItem?.(SAVE);else localStorage.setItem(SAVE,oldSave);if(oldAtlas===null)localStorage.removeItem?.(LUMINA_ATLAS.key);else localStorage.setItem(LUMINA_ATLAS.key,oldAtlas);throw error}$('backupStatus').textContent='備份已匯入，正在重新載入遊戲。';location.reload()}catch(error){$('backupStatus').textContent=`無法匯入：${error.message||'資料不完整'}`}finally{event.target.value=''}};
$('startGame').onclick=()=>showGame(true);
$('backToMenu').onclick=()=>showGame(false);
$('showGuide').onclick=()=>$('howToPlay').showModal();
function gameOverlayOpen(){return $('inventory').open||$('worldMap').open}
function toggleGameOverlay(id){
 if(talking||$('gameScreen').hidden)return;
 const overlay=$(id);
 if(overlay.open){
  overlay.close();
  return;
 }
 if(gameOverlayOpen())return;
 keys.clear();
 if(id==='worldMap')renderOverview();
 else renderProgress();
 overlay.showModal();
}
$('showInventory').onclick=()=>toggleGameOverlay('inventory');
$('showWorldMap').onclick=()=>toggleGameOverlay('worldMap');
initOverview();
document.addEventListener('keydown',event=>{
 const key=event.key.toLowerCase();
 if((key!=='b'&&key!=='m')||event.repeat||event.isComposing||event.defaultPrevented
  ||event.altKey||event.ctrlKey||event.metaKey||talking||$('gameScreen').hidden)return;
 const target=event.target;
 if(target?.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(target?.tagName))return;
 const id=key==='m'?'worldMap':'inventory';
 if(gameOverlayOpen()&&!$(id).open)return;
 event.preventDefault();
 toggleGameOverlay(id);
});
for(const [id,dx,dy] of [['moveUp',0,-1],['moveLeft',-1,0],['moveDown',0,1],['moveRight',1,0]])$(id).onclick=()=>{if(talking||state.finished||$('gameScreen').hidden)return;for(let step=0;step<5;step++){const point=state.scene==='town'?LUMINA_TILEMAP.move(state.x,state.y,dx,dy,.05):LUMINA_INTERIORS.move(state.scene,state.x,state.y,dx,dy,.05,state);[state.x,state.y]=point}facing=dx?dx>0?'right':'left':dy>0?'down':'up';render();save()};
$('interact').onclick=()=>interact();
$('rest').onclick=()=>{
 if(talking)return;
 if(state.finished){showEnding();return}
 if(!mainQuestDone()){openSystem('請先完成今日主線',mainQuestHint());return}
 const schedule=residentSchedule(state.day,state.time),remaining=remainingSideStories(schedule),limited=LUMINA_STORY.storyOutlook(state).today.filter(event=>schedule[event.owner]===event.scene);
 const description=(remaining?'還有 '+remaining+' 件支線可以探索。':'今日可觸發的支線都已處理。')+(limited.length?'\n今日限定、換日後會錯過：'+limited.map(event=>event.title).join('、')+'。':'');
 if(!confirm(state.day===7?'要結束今天並查看本週結局嗎？\n\n'+description:'要結束今天嗎？\n\n'+description))return;
 nextDay();
 render();
};
$('restart').onclick=restartGame;$('close').onclick=close;$('talkForm').onsubmit=e=>{e.preventDefault();const v=$('talk').value.trim();if(v){$('talk').value='';speak(v)}};render();
