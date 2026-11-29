/* Offline story rules. All changes to resources and memories happen here, never in model text. */
const storyDice=()=>globalThis.LUMINA_RANDOM?.()??Math.random();
const STORY_ROOTS={
 rain:{title:'雨天借傘',day:1,scene:'cafe',owner:'hao',description:'雨點敲著咖啡館的玻璃。許浩握著一封摺了又摺的信，站在門邊望向車站。\n「我忘了帶傘。其實……我也不知道該不該去見那個人。」',choices:[['借出自己的傘，陪他走到車站',['做好事','給人方便'],6],['先聽他說說擔心的事',['說好話','給人希望'],3],['先把店裡的事處理完',[],0]],followup:{title:'雨後的回信',day:2,description:'雨停後，許浩帶著寫好的信回來。他把信放在桌上，指尖仍壓著信封。\n「那天之後，我一直想把沒說出口的話寄出去。」',choices:[['陪他確認想說的話',['給人信心','說好話'],3],['替他寄出信',['做好事','給人方便'],4],['讓他自己決定',[],0]]}},
 bread:{title:'剩食分享',day:5,scene:'bakery',owner:'yu',description:'雨柔看著賣不完的麵包，擔心今晚又要丟掉。你會怎麼做？',choices:[['幫她把麵包送給需要的居民',['做好事','給人歡喜'],8],['一起規劃保存與分享時間',['存好心','給人方便'],4],['讓她自己決定怎麼處理',[],0]],followup:{title:'鄰里的餐桌',day:6,description:'收到麵包的居民提議在店前擺一張分享桌。雨柔想聽你的想法。',choices:[['一起安排分享桌',['做好事','給人歡喜'],6],['先確認居民真正需要什麼',['存好心','給人方便'],3],['讓大家自行討論',[],0]]}},
 exam:{title:'考卷上的紅字',day:2,scene:'school',owner:'ning',description:'子寧把退回的考卷對折，塞進課本下面。紅筆的痕跡仍從書頁露出來。\n「我知道要改，可是一攤開，就覺得大家都在等我再錯一次。」',choices:[['陪她找出不懂的題目',['給人信心','做好事'],6],['告訴她分數不等於全部的努力',['說好話','給人希望'],3],['讓她先獨處',[],0]],followup:{title:'重新寫下的答案',day:3,description:'隔天，子寧帶著修改過的考卷回到教室。她指著自己重新寫的一題，仍不敢確定。\n「如果下次又錯，我是不是就沒有進步？」',choices:[['陪她練習並肯定進步',['給人信心','做好事'],5],['聽她說真正害怕的事',['存好心','給人希望'],3],['尊重她自己安排',[],0]]}},
 bench:{title:'不能坐的長椅',day:3,scene:'park',owner:'an',description:'長椅一坐就傳來輕響。陳安用繩子圍住椅腳，手裡還攥著鬆動的螺絲。\n「我想讓大家有地方歇腳，但得先確定沒人會受傷。」',choices:[['幫他修理並設置提醒',['做好事','給人方便'],7],['幫忙找願意協助的居民',['給人希望','給人方便'],4],['等維修人員處理',[],0]],followup:{title:'長椅旁的新朋友',day:4,description:'隔天，兩位經過的居民在長椅附近停下，聊起每天散步的路線。陳安想把這份偶遇變成一場輕鬆的小聚。\n「就算椅子還在修，也能先替大家留一個說話的地方。」',choices:[['幫忙準備公園小聚',['給人歡喜','做好事'],6],['協助邀請獨居長者',['存好心','給人方便'],4],['讓聚會自然發生',[],0]]}},
 neighbors:{title:'街角的爭執',day:4,scene:'shop',owner:'mei',description:'雜貨店的貨架前，一位居民抱著最後一袋米，另一位說自己已經排了很久。美玲站在兩人中間，放輕了聲音。\n「我們先別急，讓每個人都把話說完，好嗎？」',choices:[['先分別聽完兩人的需要',['存好心','給人方便'],5],['用溫和的話請大家冷靜',['說好話','給人歡喜'],3],['不介入爭執',[],0]],followup:{title:'重新打開的門',day:5,description:'隔天，美玲把一塊空白木板靠在店門邊，旁邊放著便條紙。\n「如果大家能把需要和能幫的事寫下來，也許就不用再為最後一袋米吵起來。」',choices:[['幫忙設計並張貼留言板',['做好事','給人方便'],5],['鼓勵居民留下第一張便條',['給人信心','說好話'],3],['讓店主自行決定',[],0]]}}
};
const STORY_OWNER={town:'gran',cafe:'hao',school:'ning',bakery:'yu',shop:'mei',park:'an'};
const LIFE_FEATURES={
 '歸還錢包':{description:'周奶奶在街口撿到一只錢包，裡面有藥局收據，卻沒有電話。她怕失主急著找藥。',choices:[['陪周奶奶沿著收據去藥局詢問',['做好事','給人方便'],6],['先送到派出所並留下聯絡方式',['存好心','給人希望'],4],['把處理方式交給周奶奶',[],0]],outcomes:[['藥局認出收據，失主趕來領回錢包，說藥還來得及拿。','藥局今天休息；你們把錢包送到派出所，留下藥局線索。'],['派出所記下收據編號，傍晚通知失主領回；周奶奶把消息寫在街坊簿。','失主尚未聯絡上，派出所收妥錢包，你們保留查詢電話。'],['周奶奶自己將錢包送去派出所，並在街角留下尋物提醒。']],after:{description:['失主帶來一張感謝卡，想知道該怎麼讓遺失物更快回到主人手上。','失主還沒出現，周奶奶拿著受理單，想再確認藥局那條線索。','周奶奶把受理單收好，想請你幫忙看街角的尋物提醒是否清楚。'],choices:[['陪她整理藥局與派出所的聯絡資訊',['給人方便','做好事'],4],['陪她寫不透露個資的尋物公告',['存好心','說好話'],3],['讓周奶奶自行追蹤',[],0]],outcomes:[['資訊貼上後，失主知道去哪裡查詢；周奶奶把公告留給其他可能遺失物品的人。','藥局仍沒回音，你們把派出所電話補在公告上。'],['公告只寫物品特徵與領取方式，沒公開失主資料，鄰居開始幫忙留意。','公告還沒貼好，周奶奶先把失主資訊折進自己的筆記。'],['周奶奶繼續與派出所聯繫，沒有把失主的資料公開。']]}},
 '遺失筆記':{description:'子寧發現同學的課堂筆記不見了；明天要分組練習，同學急得不敢告訴老師。',choices:[['陪同學沿教室與走廊逐處找',['做好事','給人信心'],6],['先整理今天的重點給同學複習',['給人方便','給人希望'],4],['讓同學自己向老師說明',[],0]],outcomes:[['筆記卡在桌腳旁，同學找回來後，願意把重點借給沒抄完的人。','筆記沒找到，但你們列出最後看見它的位置，明天還能接著找。'],['子寧與你各寫一頁重點，同學今晚有材料可讀，也敢向老師開口。','重點還缺一段；你們在頁尾標明不確定的地方，沒有假裝已經補齊。'],['同學自己向老師說明，老師答應明天先給他一份課堂提綱。']],after:{description:['同學想把找回的筆記變成共用複習頁，子寧擔心有人不敢寫錯。','筆記仍不完整，子寧提議做一頁可以補充的重點。','老師給了提綱；子寧想問同學是否願意一起補上例題。'],choices:[['一起做能修改的共用筆記',['給人方便','做好事'],5],['請同學先選一題自己願意分享的',['給人信心','存好心'],3],['尊重同學自己安排',[],0]],outcomes:[['共用頁留著修改欄，同學第一次主動補上一個解法。','頁面才寫一半，子寧把空白留給明天到場的人。'],['同學選了最懂的一題，向另一位同學說明自己的方法。','同學今天還不敢公開，先把那題交給子寧保管。'],['同學自己收好提綱，約好需要時再來借筆記。']]}},
 '迷路小孩':{description:'美玲發現一個孩子在貨架旁找不到家人，孩子只記得剛才買了一袋米。',choices:[['陪孩子留在店內，請美玲聯絡附近店家',['做好事','給人方便'],6],['先安撫孩子並請店員通報協尋',['說好話','給人希望'],4],['讓美玲依店內流程處理',[],0]],outcomes:[['家人循著店家的訊息回來，孩子在熟悉的貨架旁安心等到了。','家人還沒找到；美玲守著店門，你陪孩子等協尋回覆。'],['孩子慢慢說出家人的衣著，協尋訊息送到附近店家，家人很快趕來。','孩子仍緊張；你們留在明亮的櫃台旁，沒有讓他獨自離開。'],['美玲請店員守在櫃台，依流程聯繫家人，孩子有人照看。']],after:{description:['孩子的家人來道謝，美玲想替店裡寫一張清楚的協尋步驟。','美玲還在確認協尋結果，想讓下次遇到孩子時有更穩妥的做法。','美玲整理了店內流程，想讓居民知道走散時可在哪裡等。'],choices:[['陪她標出安全等候處與聯絡步驟',['做好事','給人方便'],4],['請家長讀過文字，確認不暴露孩子資料',['存好心','說好話'],3],['讓美玲自行整理',[],0]],outcomes:[['櫃台旁多了安全等候標記，店員也知道先通知誰。','標記還沒做好，美玲把聯絡順序寫進值班本。'],['家長提醒不要張貼孩子姓名，美玲改寫成簡明的協尋流程。','家長尚未回覆，美玲先把個資欄從公告撤下。'],['美玲把步驟留在值班本，準備和店員再練習一次。']]}},
 '生日訂單':{description:'雨柔接到一張生日訂單，訂購者說長輩吃不了太甜，卻怕改配方會失去熟悉的味道。',choices:[['陪雨柔試做一小份低糖麵包',['做好事','給人歡喜'],6],['先問清長輩喜歡的口感與份量',['存好心','給人方便'],3],['讓雨柔按原配方製作',[],0]],outcomes:[['試做的小麵包保留了熟悉的香氣，訂購者決定帶回家給長輩試吃。','試做口感太乾，雨柔記下配方，決定先不把它當成正式訂單。'],['訂購者說長輩喜歡軟一點的麵包，雨柔改成小份量並確認甜度。','還沒問到長輩的喜好，雨柔暫緩製作，等家人回覆。'],['雨柔照原配方做了小份量，讓家人自行決定是否合適。']],after:{description:['家人帶回長輩的回應，雨柔想把這次調整寫進訂單簿。','配方仍需調整，雨柔問能否再做一次小份量試吃。','雨柔想把小份量選項固定下來，免得下次又靠猜。'],choices:[['陪她記下口感、甜度與試吃回饋',['給人方便','做好事'],4],['提醒她先取得客人同意再保留喜好',['存好心','說好話'],2],['讓雨柔自己處理訂單',[],0]],outcomes:[['訂單簿多了可調整的欄位，下一位客人也能說清楚需要什麼。','回饋還不完整，雨柔只記下已確認的部分。'],['客人同意留下口味偏好，雨柔沒有記下不必要的私人資訊。','客人還沒回覆，雨柔把草稿留在店內，不推測長輩的需要。'],['雨柔收好訂單，等客人下次來時再問。']]}},
 '受傷小鳥':{description:'公園花圃旁有隻小鳥翅膀垂著，陳安請路過的人先別圍過來。',choices:[['陪陳安聯絡動物救援並保持距離',['做好事','給人方便'],6],['幫忙引導居民離開，留出安靜空間',['存好心','給人希望'],4],['由陳安照流程處理',[],0]],outcomes:[['救援人員帶著安全箱到場，陳安記下發現位置，提醒大家不要自行餵食。','救援人員仍在路上，你們守住距離，避免小鳥再受驚。'],['人群散開後，小鳥能安靜待在原處，陳安順利把狀況報給救援站。','有人仍想靠近；你們立起提醒牌，繼續等專業人員。'],['陳安照流程聯絡救援站，並請居民不要移動小鳥。']],after:{description:['救援站回報小鳥正在恢復，陳安想教大家遇到受傷動物時先做什麼。','救援站還沒有新消息，陳安想先把當天的處理記清楚。','陳安把聯絡方式寫在值日簿，準備和志工討論。'],choices:[['陪他做一張救援聯絡卡',['給人方便','做好事'],4],['和志工練習保持距離與通報',['給人信心','存好心'],3],['讓陳安自行整理',[],0]],outcomes:[['聯絡卡貼在公園公告處，居民知道先通報而非自行抱走動物。','卡片還沒印好，陳安先把電話留在值日簿。'],['志工練習通報時說清位置與狀況，下次能更從容。','還有人不清楚步驟，陳安答應下次再練一次。'],['陳安把當天紀錄留在值日簿，繼續等救援站回覆。']]}},
 '客人失眠':{description:'許浩注意到一位常客連續幾晚睡不好。對方捧著空杯，說腦中一直停不下來。',choices:[['陪他找安靜座位，聽他說今晚最擔心的事',['存好心','給人希望'],5],['提醒可以先喝水休息，並詢問是否需要聯絡親友',['說好話','給人方便'],3],['讓客人自己坐一會兒',[],0]],outcomes:[['客人說出明天要面對的事，決定先回家休息，並約好向信任的人求助。','客人還說不清楚，許浩替他留了安靜座位，你們沒有催促。'],['客人喝了水，傳訊息給信任的家人，約好回去後一起休息。','客人還不想聯絡人，你們尊重他，留下溫水與安靜空間。'],['客人坐了一會兒自行離開，許浩留意他是否願意再來聊。']],after:{description:['客人再來時說昨晚稍微睡了些，許浩想讓店裡一直有能喘口氣的位置。','客人還在調整作息，許浩不想替他保證一定會變好。','許浩在角落留了一盞小燈，等客人下次自己決定是否坐下。'],choices:[['一起整理安靜角落與可求助的資訊',['給人方便','做好事'],4],['先問客人今天需要陪伴還是空間',['存好心','說好話'],2],['讓許浩自行照看座位',[],0]],outcomes:[['角落有水與清楚的求助資訊，客人知道需要時能向誰開口。','資料還沒整理好，許浩先把座位留給需要休息的人。'],['客人選擇安靜坐一會兒，許浩不追問，只說需要時他在吧台。','客人今天沒有回答，許浩仍尊重他的距離。'],['許浩把燈留亮，讓客人自己決定何時再來。']]}}
};
Object.assign(LIFE_FEATURES,globalThis.LUMINA_LIFE_DETAILS||{});
const RAIN_OUTCOMES={
 rain:[
  ['你把傘往許浩那邊傾，陪他走過積水的街角。到車站時，他把那封信收好，說：「下次見面，我想把話說完。」','你陪許浩撐傘走向車站，卻錯過了末班車。他把信重新放進口袋：「今天沒趕上也沒關係，我知道還有人願意陪我等。」'],
  ['你讓許浩坐回窗邊，聽他說完那句遲了很久的道歉。雨小了，你們一起走到車站；他第一次把那封信拿出來給人看。','你聽許浩說到一半，他又把話吞了回去。你沒有催他，只把一杯熱水放在桌上；信仍留在他的口袋裡。'],
  ['你先回到吧台。許浩在門廊等雨小，最後獨自離開。桌上留下了一張紙條：「我還會再來。」']
 ],
 'rain-after':[
  ['你們在靠窗的位置逐句讀完那封信。許浩刪掉一句責備，留下真正想說的話，親手把信投入郵筒。「這次我沒有逃開。」','你陪他讀了幾遍，許浩卻還沒準備好寫下最後一句。「我想自己把這句話補上。」他把信帶回家，約好改天再試。'],
  ['你接過信，和許浩一起走到街角的郵筒。他點了點頭，你才將信投進去。回程時，他說雨後的街道原來這麼亮。','走到郵筒前，許浩忽然按住信封。「我還想再改一個字。」你把信還給他，陪他走回咖啡館。'],
  ['你把信留在許浩手邊，沒有替他決定。他把信放進外套內袋：「等我準備好了，會自己走到郵筒。」']
 ]
};
const SHOP_OUTCOMES={
 neighbors:[
  ['你先請兩人放下袋子，分別聽完：一人家裡今晚需要米，另一人擔心明天再來就買不到。美玲找出後方尚未上架的一小包，大家一起定下輪流預留的辦法。','你聽懂了兩邊的急，但最後一袋米仍不夠分。美玲先記下兩人的住址，約好明早有貨時親自送去。'],
  ['你請兩位居民慢慢說。爭執聲停了，美玲把貨架旁的空白紙拿來，寫下「有急需，先說一聲」。有人看完，主動把位置讓給後面的人。','兩人暫時安靜下來，卻仍沒有說出真正的難處。美玲把話留到打烊後，答應明天再問問他們。'],
  ['你站在一旁，讓美玲自己處理。店裡恢復安靜後，她在帳本角落寫下：「也許我們需要一個能開口的地方。」']
 ],
 'neighbors-after':[
  ['你和美玲把留言板釘在店門旁，分成「我需要」與「我可以」。第一張求助剛貼上，隔壁鄰居就回了一句：「米我有，晚點送去。」','木板掛好了，第一張便條卻被風吹落。美玲把它收進口袋：「沒關係，明天再邀大家寫一次。」'],
  ['你陪美玲寫下第一張便條：「我可以幫忙搬重物。」一位路過的居民停下來，接著補上自己的名字。空白木板慢慢有了聲音。','你們邀請了幾位居民，大家還有些害羞。美玲留下筆和空白紙，說明天也會把店門打開。'],
  ['你把決定留給美玲。她先把木板靠在門內，決定等找到願意寫第一張便條的人，再正式掛出去。']
 ]
};
const SCHOOL_OUTCOMES={
 exam:[
  ['你陪子寧把錯題分成「讀題」「算式」「檢查」三類。她只先改了一題，卻第一次說：「原來紅字也能告訴我下一步。」','你們剛把考卷攤開，子寧就緊張得停下筆。她先圈起兩道願意明天再看的題，沒有再把考卷藏起來。'],
  ['你指給子寧看她寫對的步驟，告訴她分數沒有記下所有努力。她把考卷放平，問你明天還能不能陪她看一題。','子寧說她懂這個道理，卻還是怕同學的眼光。她把考卷收進資料夾，答應等心情平靜再翻開。'],
  ['你沒有追問，把座位留給子寧。放學前，她自己把考卷放進資料夾，在封面寫下「想好了再打開」。']
 ],
 'exam-after':[
  ['你陪子寧用另一種方法做同一道題，指出她已經會的第一步。她把解法寫成提示卡，說也想留給下一位害怕的人。','你們又練了一題，子寧仍不敢說自己會了。她把第一步留在筆記裡，約好下次從這裡繼續。'],
  ['你聽她說起怕讓大家失望的心情，沒有急著替她下結論。她自己把考卷展開，在空白處寫下：「我可以慢慢學。」','子寧說了幾句又停下來。你陪她坐到鐘聲響起；她把考卷留在桌上，沒有再塞回書裡。'],
  ['你尊重子寧的安排。她把練習簿帶回家，說等自己準備好了，再把其中一張卡片放進共用筆記。']
 ]
};
const PARK_OUTCOMES={
 bench:[
  ['你和陳安換好鬆動的木板，又在旁邊立起提醒牌。第一位散步的居民試著坐下，笑著說這裡終於能歇歇腳。','你們發現木板內側還有裂痕，只好先圍起座位。陳安記下尺寸，約好找到合適的材料再修。'],
  ['你請來熟悉木工的鄰居，大家一起檢查椅腳，換上穩固的木板。陳安把每一顆螺絲的位置寫進巡園紀錄。','鄰居願意幫忙，但材料還沒到。你們先貼上醒目的提醒，讓路過的人知道座位暫時不能用。'],
  ['你把鬆動的情況告訴陳安，讓他聯絡維修人員。長椅暫時圍著繩子，仍有居民在旁邊停下打招呼。']
 ],
 'bench-after':[
  ['你在樹蔭下擺好幾張椅子和水壺，兩位原本陌生的居民聊起散步路線。陳安約好每週巡看長椅，也邀大家下次再來坐坐。','風忽然變大，小聚只來了幾個人。你們收好水壺與椅子，陳安決定改天再邀請，長椅也會繼續巡看。'],
  ['你和陳安邀請周奶奶來公園走走。她帶來舊照片，與年輕居民坐在樹蔭下說起以前的公園，大家約好下週再見。','你們寫好邀請，卻沒能在天黑前送到。陳安把紙條留在值日簿裡，說明天會親自去問候。'],
  ['你把小聚交給居民自己安排。有人在值日簿留下一句「明天也來散步」，陳安把工具箱收好，仍照例巡看長椅。']
 ]
};
function parkFollowupDescription(parent){
 const first=parent?.kind===false?'上次你讓陳安聯絡維修人員，長椅暫時圍著提醒繩。':parent?.success?'上次長椅已經固定好，居民開始願意在旁邊停留。':'上次發現木板仍有裂痕，陳安繼續尋找安全的修法。';
 return `${first}\n${STORY_ROOTS.bench.followup.description}`;
}
function schoolFollowupDescription(parent){
 const first=parent?.kind===false?'上次你先留給子寧一點空間，她自己把考卷收進資料夾，仍在想何時打開。':parent?.success?'上次子寧把錯題當成線索，願意再試著寫下一步。':'上次子寧仍沒能看完考卷，但已圈出一題想再試一次。';
 return `${first}\n${STORY_ROOTS.exam.followup.description}`;
}
function rainFollowupDescription(parent){
 const first=parent?.kind===false?'上次你先回去處理店裡的事，許浩一個人在雨中離開。':parent?.success?'他記得那天有人陪著他，終於把信寫完。':'上次的雨讓事情停在半途，他仍帶著那封未寄出的信。';
 return `${first}\n${STORY_ROOTS.rain.followup.description}`;
}
function shopFollowupDescription(parent){
 const first=parent?.kind===false?'昨天你讓美玲獨自處理爭執，她記下了每個人沒說出口的需要。':parent?.success?'昨天的爭執總算變成了對話，美玲想讓這份理解留得更久。':'昨天的爭執還沒完全解開，美玲想先給大家一個能開口的地方。';
 return `${first}\n${STORY_ROOTS.neighbors.followup.description}`;
}
function ensureStory(state){state.storyFlags??={};state.npcMemory??={};state.storyOffer??={};state.coffeeServed??=0;state.choiceSeen??=[];for(const legacy of state.choiceSeen){const match=String(legacy).match(/^(\d+)-([a-z]+)$/),root=match&&STORY_ROOTS[match[2]];if(root&&!state.storyFlags[match[2]]){const day=Number(match[1]),id=match[2],old=state.events?.find(e=>e.day===day&&e.title===root.title),choice=old?.choice||'先前的選擇',kind=!!old?.choice&&old.choice!==root.choices[2][0];state.storyFlags[id]={day,choice,success:!!old?.success,kind,owner:root.owner};state.npcMemory[root.owner]??=[];state.npcMemory[root.owner].push({eventId:id,title:root.title,day,choice,success:!!old?.success,kind})}}return state}
const RIPPLE_REACTIONS={ning:'我把那份關心寫成一道有第一步提示的練習題，留給不敢問的同學。',yu:'我預留了一份小麵包給晚到的人，取用時間也寫在袋口。',an:'我在巡園簿記下鄰居願意幫忙的時段，長椅附近有人可以一起照看。',mei:'我在留言板上補了「我可以幫忙」的一欄，讓求助有地方得到回應。',hao:'我把這份關心寫在信的最後一行，也留了一張紙給想說話的客人。',gran:'我在老照片背後添上新朋友的名字，提醒自己這條街還在往前走。'};
const RIPPLE_NAMES={ning:'子寧',yu:'雨柔',an:'陳安',mei:'美玲',hao:'許浩',gran:'周奶奶'};
function townRippleLine(state,id){const link=(state.links||[]).filter(item=>item?.to===id&&item.from&&item.from!=='player'&&item.from!==id).map(item=>({link:item,event:(state.events||[]).find(event=>event.id===item.origin)})).filter(item=>item.event?.day<state.day).sort((a,b)=>b.event.day-a.event.day).at(0);if(!link||!RIPPLE_REACTIONS[id])return '';return `第 ${link.event.day} 天，${RIPPLE_NAMES[link.link.from]||'一位居民'}因「${link.event.title}」來找我。${RIPPLE_REACTIONS[id]}`}
function storyDefinitions(){
 const events={};
 for(const [id,root] of Object.entries(STORY_ROOTS)){
  events[id]={...root,id};
  const afterId=id+'-after';
  events[afterId]={...root.followup,id:afterId,scene:root.scene,owner:root.owner,requires:id,after:true};
 }
 LUMINA_EVENTS.forEach(([title,scene,action],index)=>{
  if(title==='剩食分享')return;
  const id='life-'+index,afterId=id+'-after',owner=STORY_OWNER[scene];
  const [day,followupDay]=LUMINA_LIFE_DAYS[title]||[];
  const feature=LIFE_FEATURES[title];
  events[id]={
   id,title,day,scene,owner,
   description:feature?.description||title+'。有人正在嘗試「'+action+'」。你會怎麼回應？',
   choices:feature?.choices||[
    ['主動'+action,['做好事','給人方便'],6],
    ['先詢問對方需要什麼，再協助'+action,['存好心','說好話'],3],
    ['暫時不介入',[],0],
   ],
   outcomes:feature?.outcomes,
  };
  events[afterId]={
   id:afterId,title:title+'的後續',day:followupDay,scene,owner,requires:id,after:true,
   description:'上次「'+title+'」之後，居民有了新的想法。你會怎麼回應？',
   choices:feature?.after.choices||[
    ['陪對方把'+action+'的結果整理好',['給人信心','做好事'],4],
    ['聽聽這件事帶來的感受',['存好心','給人希望'],2],
    ['讓事情自然發展',[],0],
   ],
   outcomes:feature?.after.outcomes,
   followupDescriptions:feature?.after.description,
  };
 });
 return events;
}
function storyEvent(state,id){const event=storyDefinitions()[id];if(!event)return event;let description=event.description;if(event.requires){const parent=state.storyFlags?.[event.requires];if(event.followupDescriptions)description=event.followupDescriptions[parent?.kind===false?2:parent?.success?0:1];else if(id==='rain-after')description=rainFollowupDescription(parent);else if(id==='neighbors-after')description=shopFollowupDescription(parent);else if(id==='exam-after')description=schoolFollowupDescription(parent);else if(id==='bench-after')description=parkFollowupDescription(parent);else if(!parent?.success){const alternate={bread:'雨柔仍在尋找適合的分享方式；鄰居提議先試辦一張小餐桌。',bench:'長椅還不能安全使用，陳安希望和居民一起想下一步。'};const next=alternate[event.requires]||`上次「${storyDefinitions()[event.requires]?.title||'事件'}」還有未解決的部分。居民想再試一次，你會怎麼做？`;description=parent?.kind===false?`上次你讓居民自行處理。${next}`:next}if(parent){const prior=state.events?.find(record=>record.day===parent.day&&record.owner===event.owner&&record.title===storyDefinitions()[event.requires]?.title&&record.choice===parent.choice);description+=`\n\n上次你選擇「${parent.choice}」。${prior?.outcome||(!parent.kind?'居民按自己的方式接著處理。':parent.success?'事情有了進展。':'嘗試未如願，居民仍在尋找下一步。')}`}}const ripple=townRippleLine(state,event.owner);return {...event,description:ripple?`${description}\n${ripple}`:description}}
function sceneEcho(state,scene){const owner=STORY_OWNER[scene];if(!owner)return null;const definitions=storyDefinitions(),records=(state.npcMemory?.[owner]||[]).filter(record=>record?.outcome&&definitions[record.eventId]?.scene===scene&&record.eventId.startsWith('life-')).map(record=>({day:record.day,title:record.title,outcome:record.outcome}));const confidence=state.npcActionFlags?.[`confidence-${owner}`],trace=globalThis.LUMINA_NPC_ACTIONS?.confidenceTraces[owner];if(confidence?.day<state.day&&trace)records.push({day:confidence.day+1,title:'願意說出的心事',outcome:trace});for(const arc of Object.values(state.arcFlags?.[owner]||{}))if(arc?.crossImpact)records.push({day:arc.day,title:'街坊傳來的回應',outcome:arc.crossImpact});const recent=records.sort((a,b)=>a.day-b.day).slice(-3);if(!recent.length)return null;return {title:`${recent.at(-1).title}留下的痕跡`,text:recent.map(record=>`第 ${record.day} 天・${record.title}\n${record.outcome}`).join('\n\n')}}
function eventAvailable(state,event){
 if(state.finished||state.storyFlags[event.id]||(event.day!==undefined&&state.day!==event.day))return false;
 if(!event.requires)return true;
 const parent=state.storyFlags[event.requires];
 return !!parent&&state.day>parent.day;
}
function storyPriority(event){
 return (event.day!==undefined?4:0)+(event.after?2:STORY_ROOTS[event.id]?1:0);
}
function storyChoiceToday(state,scene){return (state.events||[]).some(e=>e.day===state.day&&e.scene===scene&&e.choice&&!e.npcAction&&!e.arc&&!e.joint)}
function storyCandidates(state,scene,presentIds=null){ensureStory(state);if(state.finished)return [];const present=id=>!presentIds||presentIds.includes(id);return Object.values(storyDefinitions()).filter(event=>event.scene===scene&&eventAvailable(state,event)&&present(event.owner)).sort((a,b)=>storyPriority(b)-storyPriority(a))}
function storyOutlook(state){
 ensureStory(state);
 const definitions=storyDefinitions(),outlook={today:[],tomorrow:[],pending:[],missed:[]};
 for(const event of Object.values(definitions)){
  if(state.storyFlags[event.id])continue;
  if(event.day===undefined){if(event.after&&eventAvailable(state,event))outlook.pending.push(event);continue}
  if(event.day<state.day){if(!event.requires||state.storyFlags[event.requires])outlook.missed.push(event);continue}
  if(event.day===state.day){if(eventAvailable(state,event))outlook.today.push(event);continue}
  if(event.day!==state.day+1)continue;
  const parent=event.requires&&definitions[event.requires];
  if(!parent||state.storyFlags[event.requires]||parent.day===state.day)outlook.tomorrow.push({...event,unlockBy:parent&&!state.storyFlags[event.requires]?parent.id:null});
 }
 return outlook;
}
function selectStoryOffer(state,scene,id,presentIds=null){const candidate=storyCandidates(state,scene,presentIds).find(event=>event.id===id);if(!candidate)throw Error('這件事今天無法在這裡接續');state.storyOffer[`${state.day}-${scene}`]=id;return storyEvent(state,id)}
function storyOffer(state,scene,presentIds=null){const candidates=storyCandidates(state,scene,presentIds);if(!candidates.length)return null;const key=`${state.day}-${scene}`,old=candidates.find(event=>event.id===state.storyOffer[key]);if(old)return storyEvent(state,old.id);const chosen=storyPriority(candidates[0])?candidates[0]:candidates[Math.floor(storyDice()*candidates.length)];state.storyOffer[key]=chosen.id;return storyEvent(state,chosen.id)}
function resolveStoryChoice(state,eventId,choiceIndex,roll=storyDice(),propagationRoll=storyDice()){
 ensureStory(state);
 const event=storyDefinitions()[eventId],choice=event?.choices[choiceIndex];
 if(!event||!choice||event.scene!==state.scene||!eventAvailable(state,event))throw Error('此事件目前無法選擇');
 const [label,principles,cost]=choice;
 if(state.energy<cost)throw Error('體力不足，請先休息');
 state.energy-=cost;state.time=Math.min(21,(state.time||9)+1);
 const kind=principles.length>0,success=kind&&roll<.75,recordId=`event-${++state.eventSerial}`;
 state.storyFlags[eventId]={day:state.day,choice:label,success,kind,owner:event.owner};
 state.events.push({id:recordId,title:event.title,day:state.day,scene:event.scene,success,kind,parent:event.requires||null,choice:label,owner:event.owner});
 state.npcMemory[event.owner]??=[];
 state.npcMemory[event.owner].push({eventId,title:event.title,day:state.day,choice:label,success,kind});
 if(kind){
  state.kindness++;state.principles=[...new Set([...state.principles,...principles])];
  state.links.push({from:'player',to:event.owner,action:label,origin:recordId,id:recordId});
  if(success&&propagationRoll<.7){
   const others=Object.keys(STORY_OWNER).map(scene=>STORY_OWNER[scene]).filter(id=>id!==event.owner),to=others[(state.day+state.eventSerial)%others.length],nextId=`event-${++state.eventSerial}`;
   state.links.push({from:event.owner,to,action:`${event.title}後主動互助`,origin:recordId,id:nextId});
   state.events.push({id:nextId,title:'居民傳遞善意',day:state.day,scene:event.scene,success:true,parent:recordId});state.community++;
  }
 }
 delete state.storyOffer[`${state.day}-${event.scene}`];
 const authored=(event.outcomes||RAIN_OUTCOMES[eventId]||SHOP_OUTCOMES[eventId]||SCHOOL_OUTCOMES[eventId]||PARK_OUTCOMES[eventId])?.[choiceIndex]?.[kind?(success?0:1):0];
 if(authored){state.npcMemory[event.owner].at(-1).outcome=authored;state.events.find(record=>record.id===recordId).outcome=authored}
 const text=authored?`你選擇「${label}」。\n${authored}`:!kind?`你選擇「${label}」。${event.title}沒有停在這一刻；居民會依自己的方式繼續生活。`:success?`你選擇「${label}」。事情有了進展，${event.owner==='hao'?'許浩':event.owner==='yu'?'雨柔':'居民'}記住了這份幫助。`:`你選擇「${label}」。結果沒有立刻如願，但對方記得你願意伸出手。`;
 if(!authored){const outcome=text.slice(`你選擇「${label}」。`.length);state.npcMemory[event.owner].at(-1).outcome=outcome;state.events.find(record=>record.id===recordId).outcome=outcome}
 return {event,title:event.title,text,success,principles,propagated:state.events.at(-1)?.parent===recordId};
}
function letterReply(last){return last.success?'信已經寄出去了。郵筒關上的聲音很輕，我心裡卻鬆了一口氣。':last.kind?'信還在我這裡。謝謝你陪我走到這一步，我會再試一次。':'那封信還在我口袋裡。等我準備好了，會自己去寄。';}
const RECENT_STORY_REPLIES={
 hao:['跟你坐著聊過之後，我覺得心裡鬆了一些。','我還想再想一會兒。今天一起坐一下嗎？'],
 ning:['上回那件事之後，我好像比較敢先試一小步了。','我還有些猶豫。我想先慢慢來，可以嗎？'],
 yu:['上次你來的時候，我還亂成一團呢。現在總算有一點頭緒了。','我還在想怎麼安排比較好。你今天有空聊聊嗎？'],
 an:['上次的事有了點進展。我回頭再查一遍，心裡才踏實。','上次的事我還放在心上。先把眼前的情況看清楚，再決定下一步。'],
 mei:['上次聽完大家的話，我回去想了好一陣子。現在總算知道從哪裡開始了。','我還在想上次那件事。慢慢聽清楚，總比急著做決定好。'],
 gran:['你又來啦。上回那件事，我後來還想了好一會兒。你肯停下來聊，我記得。','上次那件事我還記著呢。慢慢來，有些事隔一陣子才想得明白。']
};
function npcStoryRecap(state,id,name){
 ensureStory(state);
 const last=state.npcMemory[id]?.at(-1);
 if(typeof last?.title!=='string'||!last.title)return null;
 const when=Number.isInteger(last.day)?`第 ${last.day} 天`:'先前';
 const description=`${when}，你和${name}${last.arc?'談到':'遇上'}「${last.title}」。`;
 const choice=typeof last.choice==='string'&&last.choice&&!['用自己的話聊完這段故事','先前的選擇'].includes(last.choice)
  ?`你當時的做法是「${last.choice}」。`:'';
 return {title:last.title,narration:[description+choice,last.outcome].filter(Boolean).join('\n\n')};
}
function rememberedStoryLine(id,last){
 if(id==='an'&&last.eventId==='bench')return last.success?'長椅已經固定好，今天有人坐在樹蔭下歇腳。謝謝你幫我把安全放在第一位。':last.kind?'木板還有裂痕，但提醒牌已經掛好。我會等材料來，再請大家幫忙。':'維修人員還沒到，我每天都來檢查提醒繩。';
 if(id==='an'&&last.eventId==='bench-after')return last.success?'長椅旁的小聚真好。周奶奶還說下週要帶舊照片來，我也會記得巡看螺絲。':last.kind?'小聚還沒辦成，但邀請已經寫在值日簿裡。我們慢慢來。':'有人自己留下了明天散步的約定。我會照常照看長椅，讓大家安心。';
 if(id==='ning'&&last.eventId==='exam')return last.success?'那張考卷還有紅字，但我把錯題分好了。原來我可以先改一題，不用一次改完。':last.kind?'我只圈出兩道題，還沒準備好全部看完。謝謝你沒有催我。':'考卷還在資料夾裡。我想等自己準備好了，再把它打開。';
 if(id==='ning'&&last.eventId==='exam-after')return last.success?'我把解法寫成提示卡，放進共用筆記了。也許下一個害怕的人會用得上。':last.kind?'我把第一步留在筆記裡了，下一題還想再慢慢試。':'我把練習簿帶回家了。等想好了，會把其中一張卡片留給同學。';
 if(id==='hao'&&last.eventId==='rain')return last.success?'那天的雨很大。謝謝你陪我走過那段路。我把那封信帶回去了，還想再想想要怎麼寫。':last.kind?'那場雨讓我沒把事情說完。你停下來陪我，我一直記得。那封信還在我口袋裡。':'那天下著雨，我後來自己走回去了。那封信還沒寄，我正在想該說些什麼。';
 if(id==='hao'&&last.eventId==='rain-after')return last.success?'信已經寄出去了。郵筒關上的聲音很輕，我心裡卻鬆了一口氣。':last.kind?'信還在我這裡。謝謝你陪我走到這一步，我會再試一次。':'那封信還在我口袋裡。等我準備好了，會自己去寄。';
 if(id==='mei'&&last.eventId==='neighbors')return last.success?'上次那袋米的事，謝謝你陪我聽完每個人的話。我想讓大家以後更容易開口。':last.kind?'上次的爭執還沒完全解開，但你願意停下來，我想再找他們談談。':'上次我先把場面安頓下來了。後來我想，也許店裡需要一塊能讓大家留言的板子。';
 if(id==='mei'&&last.eventId==='neighbors-after')return last.success?'你看，留言板上又多了一張便條。原來有人願意說出需要，就有人願意寫下「我可以」。':last.kind?'木板已經在門邊了，第一張便條還沒留下來。我會把筆放在這裡，慢慢等。':'我還在想留言板該怎麼掛。先讓大家知道店門一直開著，也許就夠了。';
 if(id==='gran'&&last.eventId==='life-0')return last.success?'上回還有你在路口陪我，謝謝你啊。最近過街也記得慢慢走。':last.kind?'上回多謝你肯在路口停一下。後來車少了一點，我就慢慢走過去了。':'那天我等到車少了才過去。下回你也別趕那幾秒啊。';
 if(id==='an'&&last.arc&&last.title==='鬆動的木板')return '那張長椅我還會再巡一遍。等木板穩了，再讓大家坐。';
 if(last.eventId===`npc-${id}`&&globalThis.LUMINA_NPC_ACTIONS)return LUMINA_NPC_ACTIONS.actionMemoryLine(id,last.success);
 return RECENT_STORY_REPLIES[id]?.[last.success?0:1]||'上次的事我還放在心上。';
}
function npcStoryLine(state,id,base){
 ensureStory(state);
 const last=state.npcMemory[id]?.at(-1);
 return last?rememberedStoryLine(id,last):base;
}
function npcRememberedReply(state,id,input,fallback){
 ensureStory(state);
 const memories=state.npcMemory[id]||[];
 const named=memories.findLast(memory=>memory?.title&&input.includes(memory.title));
 const last=named||(/上次|那次|那件事|還記得/.test(input)?memories.at(-1):null);
 return last?rememberedStoryLine(id,last):fallback;
}
window.LUMINA_STORY={ensureStory,storyDefinitions,storyEvent,letterReply,sceneEcho,storyChoiceToday,storyCandidates,storyOutlook,selectStoryOffer,storyOffer,resolveStoryChoice,npcStoryRecap,npcStoryLine,npcRememberedReply,townRippleLine};
