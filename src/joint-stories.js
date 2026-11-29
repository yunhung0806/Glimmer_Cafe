/* Every resident pair has an authored, resumable two-turn scene. */
(function(root){
 const names={hao:'許浩',ning:'子寧',yu:'雨柔',an:'陳安',mei:'美玲',gran:'周奶奶'};
 const stories={
  'hao-ning':{day:4,people:['hao','ning'],title:'窗邊的第一步',opening:'子寧攤開錯題，許浩拿著空白紙，兩人都在等對方先說話。',prompt:'你想先讓他們談哪件事？',first:[['請子寧說一題最難開始的題目','子寧指著第一行：「這裡我總是不敢寫。」許浩把紙轉過來，願意先聽。'],['請許浩說說工作卡住的時候','許浩說起改了三次的企劃。子寧笑了：「原來大人也會重寫。」'],['先讓兩人安靜坐一會兒','兩人先喝完半杯熱茶，才各自把紙推到桌子中央。']],closing:'他們想留一張能讓下一位來客也敢開始的紙。',choices:[['陪他們寫下「先做一小步」',4],['幫忙把題目和企劃分成小段',6],['讓兩人自己決定要不要留下',0]],outcomes:[['子寧寫下第一步提示，許浩也留下一張重寫計畫。窗邊多了兩張可以借看的紙。','寫到一半時兩人仍找不到合適的開頭，決定各自帶回去修改。窗邊只留下空白紙。'],['他們各自圈出能先完成的一段，約好下次來看彼此進展。','兩人的時間沒有對上，紙張先收進資料夾，約好改天再一起整理。'],['子寧把一張空白紙留在桌上；許浩說，誰想開始時都可以用。']]},
  'hao-an':{day:5,people:['hao','an'],title:'下班後的散步路',opening:'許浩說最近下班後只想坐著，陳安拿來一張公園路線圖。',prompt:'怎麼讓邀請聽起來像陪伴？',first:[['問許浩願意走多遠','許浩說只想走到第一棵樹。陳安把那一段畫成一條短短的線。'],['問陳安路上哪裡能歇腳','陳安標出安全的休息處，也提醒長椅要依當天維修狀態使用。'],['不替他們決定路線','許浩與陳安各自看著地圖，慢慢找出都願意去的地方。']],closing:'一條短路線已經畫好，兩人正想決定是否邀街坊同行。',choices:[['陪他們試走並標出休息點',4],['幫忙寫一張安全散步邀請',6],['讓兩人先自己走一次',0]],outcomes:[['三人走到樹下就回頭。許浩說這樣的距離剛好，陳安把休息點記在值日簿。','天色轉暗，這次沒走完。陳安保留路線，許浩說下回早一點出門。'],['邀請貼在公園公告旁，寫明安全路線與休息處；許浩願意下週帶一位同事來。','公告還缺一處安全確認，陳安先收起邀請，等巡園完成再張貼。'],['許浩和陳安走了短短一段，是否邀請別人，由他們下次再決定。']]},
  'hao-mei':{day:6,people:['hao','mei'],title:'街角的求助便條',opening:'美玲帶來一張沒有署名的求助便條。許浩想幫忙，卻擔心替人說了太多。',prompt:'這張便條需要先守住什麼？',first:[['先問能不能公開需求','美玲把能公開的部分圈起來；許浩也同意先等本人點頭。'],['先找能提供幫助的人','許浩想到幾位願意輪流幫忙的鄰居，美玲提醒他先保護求助者的隱私。'],['讓便條暫時留在店裡','美玲把紙收進抽屜，等本人回來再問一次。']],closing:'美玲和許浩準備回覆，但不會公開求助者的身份。',choices:[['陪兩人寫匿名回覆',4],['幫忙確認可提供的實際協助',6],['交給他們私下處理',0]],outcomes:[['一張不寫姓名的回覆貼上留言板，求助者知道可以到店裡私下詢問。','求助者今天沒有回來，回覆先留在抽屜，沒有人擅自貼出她的事。'],['許浩確認了可用的時間，美玲只寫下能提供的協助；兩人留下安全的聯絡方式。','可提供的協助還沒確認好，美玲把便條收好，答應明天再查。'],['美玲把便條收在店裡，許浩尊重當事人，由兩人私下等候回覆。']]},
  'yu-gran':{day:7,people:['yu','gran'],title:'一份剛好的麵包',opening:'雨柔問周奶奶想帶哪種麵包回家。周奶奶說，份量剛好、有人願意坐著聊一會兒就很好。',prompt:'你想先聽誰的需要？',first:[['先問周奶奶合適的份量','周奶奶說明自己的口味，也提醒雨柔別替所有長者做同一份決定。'],['先聽雨柔的烘焙想法','雨柔想做小份麵包，方便大家先試吃，再說出喜歡與不喜歡。'],['讓她們直接交換意見','兩人從鹹甜談到保存方式，發現要問清楚才能送得貼心。']],closing:'她們想試一份小份量的分享。',choices:[['陪她們確認口味與保存方式',4],['幫忙整理試吃意見',6],['讓兩人自己試做',0]],outcomes:[['周奶奶選了合適的口味，雨柔寫下保存提醒，小份麵包留給真正想試的人。','麵包還要調整份量，雨柔把試作記下來，沒有急著送出。'],['兩人的試吃意見貼在麵包店，下一批會依實際回饋調整。','試吃的人還不夠，雨柔保留意見紙，下次再問。'],['雨柔和周奶奶約好自己試做，這次沒有把麵包送給其他人。']]},
  'ning-mei':{day:7,people:['ning','mei'],title:'留言板上的練習卡',opening:'子寧看見美玲的留言板，想留一張「遇到不懂的題目可以問」的卡片，又擔心自己也會答錯。',prompt:'哪句話能讓她安心？',first:[['說明卡片可以一起修改','美玲拿來可替換的紙，子寧說這樣就不用假裝自己總是答對。'],['請美玲說明留言板的用法','美玲說留言板是讓人互相找到，不是替誰評分。子寧把筆拿了起來。'],['先陪子寧看別人的便條','子寧讀到一張求助與一張回覆，開始想自己能留下什麼。']],closing:'卡片寫好了第一行，是否張貼還要由子寧決定。',choices:[['陪她寫出可修改的提示',4],['幫忙邀請同學留下自己的方法',6],['讓子寧自己決定何時貼上',0]],outcomes:[['一張可以補充的提示卡貼上留言板，子寧說寫錯也能一起改。','卡片還缺一段說明，子寧先帶回學校修改，沒有貼上。'],['同學們留下幾種不同解法，美玲把卡片放在容易找到的位置。','今天沒有同學來，邀請留在店裡，子寧準備下次再問。'],['子寧把卡片收進資料夾，等她準備好會自己決定是否張貼。']]},
  'hao-yu':{
   day:3,people:['hao','yu'],title:'留給晚歸的人',opening:'許浩總在麵包店打烊後才下班。雨柔想留下麵包，卻不願讓他覺得必須每晚來拿。',prompt:'先聽哪一個顧慮？',first:[['問許浩需要的是哪一天','許浩說週三最難準時吃晚餐，其他日子可以自己安排。'],['問雨柔能保留多久','雨柔說只會保留當天可安全食用的份量，不拿隔夜麵包做人情。'],['讓兩人自己談時間','兩人把各自能到店的時間寫在紙上，發現只重疊一天。']],closing:'他們想把這一天的約定說清楚。',choices:[['陪他們寫一張不記姓名的取用卡',4],['一起確認保存時間與取用方式',6],['讓兩人自行約定',0]],outcomes:[['雨柔在袋上寫好當日取用時間，許浩只在需要時來拿，沒有欠誰一份人情。','當天麵包已售完，雨柔只留下時間卡，沒有承諾不存在的份量。'],['兩人核對冷卻和保存時間，決定先試一次安全的小份取用。','保存時間還不確定，雨柔暫停試辦，許浩說改天再一起看。'],['許浩和雨柔私下約好時間，店裡沒有新增公開的取用名單。']]},
  'hao-gran':{
   day:4,people:['hao','gran'],title:'照片背後的一行字',opening:'周奶奶拿來一張老咖啡館照片，許浩認出角落裡的招牌，卻不確定自己能不能替照片上的人說故事。',prompt:'你想請他們先確認什麼？',first:[['請周奶奶說出照片來源','周奶奶記得拍照的人，也承認有兩個名字還要再問。'],['問許浩看見什麼','許浩只說出招牌和窗框，不猜照片裡的人過得如何。'],['先把照片放回盒裡','周奶奶笑說不急，老故事也值得慢慢查清楚。']],closing:'照片背面還有一行空白，兩人想決定能寫什麼。',choices:[['陪他們寫下已確認的時間與地點',4],['幫忙向照片主人核對名字',6],['把空白留給周奶奶',0]],outcomes:[['背面只寫了確定的街名和年份；許浩替周奶奶找到一個更清楚的舊招牌角度。','年份還查不到，兩人把鉛筆放下，只留下待確認的便條。'],['照片主人確認了名字，周奶奶才把它寫上去；許浩把照片放回原來的紙套。','人還聯絡不上，兩人沒有把猜測寫進照片。'],['周奶奶把照片收好，許浩答應下次再聽，不替她決定要留下哪一句。']]},
  'ning-yu':{
   day:3,people:['ning','yu'],title:'食譜上的半份',opening:'雨柔想把食譜改成半份，子寧一見到分數就想把筆還回去。',prompt:'怎麼讓這次計算可以慢慢試？',first:[['從一匙麵粉開始','子寧先量出一匙，發現計算不是只有考卷上的紅字。'],['問雨柔允不允許試錯','雨柔拿出試作本，指給她看自己改過的十幾個數字。'],['先讓她們一起看食譜','兩人圈起真正需要改的三行，其餘先不碰。']],closing:'雨柔願意試一小盤，子寧想知道自己能做哪一步。',choices:[['陪子寧量一次半份材料',4],['一起做可擦改的換算卡',6],['讓她們自行試作',0]],outcomes:[['子寧量對第一杯麵粉，雨柔把半份試作寫進食譜；兩人約好下次再算糖量。','烤箱今天沒空位，她們只把第一步寫好，沒有說麵包已經烤成。'],['可擦改的換算卡放在工作台旁，雨柔說錯了可以像食譜一樣重寫。','卡片上的單位還沒核對，她們先收起來，不拿未確認的數字烤麵包。'],['雨柔留下試作本，子寧答應準備好時自己再拿起筆。']]},
  'ning-an':{
   day:4,people:['ning','an'],title:'量一條能走的路',opening:'陳安想量公園轉角的寬度，子寧帶來尺，擔心數字寫錯會害人走錯路。',prompt:'這張圖要先標示哪種事實？',first:[['先量最窄的一段','子寧把尺放平，陳安記下現場確定的寬度。'],['先問誰會用這條路','陳安提到輪椅和推車，子寧說同一個數字不代表每個人都能通過。'],['先在圖上留下問號','兩人用問號標出還沒量過的轉角，不急著畫成安全路線。']],closing:'路線圖還缺一段實地確認。',choices:[['陪兩人複核轉角寬度',4],['邀使用者試走並記下回饋',6],['等陳安自行確認',0]],outcomes:[['轉角寬度複核完成，子寧在圖上寫明數字來源；陳安才畫出可通行的一段。','雨後地面太滑，兩人沒有試走，只把測量值留在待核欄。'],['試走的人指出一處不好轉彎的地方，陳安改了路線，子寧也改了圖例。','今天沒有人能試走，邀請留在值日簿，路線暫不標成可通行。'],['子寧把尺交給陳安；圖上仍保留未確認的問號。']]},
  'ning-gran':{
   day:5,people:['ning','gran'],title:'名字的讀法',opening:'周奶奶帶來舊街名，子寧想把它寫進作業，卻發現有人用不同的讀法。',prompt:'該如何記下這份差異？',first:[['先請周奶奶念一次','周奶奶念出自己熟悉的讀法，也說別的鄰居可能不同。'],['先查舊地圖的字','子寧看見兩個年代的寫法，沒有急著選一個當標準答案。'],['先聽兩人的疑惑','兩人發現作業可以記錄疑問，不必假裝已經查完。']],closing:'她們想替舊街名留下一張不會抹掉不同聲音的卡。',choices:[['陪她們標明不同年代的寫法',4],['邀鄰居補上自己的讀法',6],['讓子寧先保留問題',0]],outcomes:[['卡片並列兩種寫法與年份，周奶奶說終於有人肯把差異留下。','舊地圖缺了年份，子寧只寫下待查來源，不把猜測交成答案。'],['鄰居補上另一種讀音，子寧把每個人的說法分開記，不替誰改口。','鄰居還沒回覆，卡片只保留已確認的讀法與空格。'],['子寧把問題留在筆記裡，周奶奶答應想起更多時再告訴她。']]},
  'yu-an':{
   day:4,people:['yu','an'],title:'分享桌旁的通道',opening:'雨柔想把麵包放在店外，陳安提醒她，桌子可能擋住推車經過的路。',prompt:'先處理哪一個需要？',first:[['先看行人實際怎麼走','兩人站在門邊，看見有人推車時會繞到馬路邊。'],['先量桌子的寬度','陳安量過桌腳，雨柔發現自己只算了桌面。'],['先暫停擺桌','雨柔把折桌靠回牆邊，說等找到安全位置再談分享。']],closing:'麵包仍能分享，但位置還要重新決定。',choices:[['陪兩人試出不擋路的位置',4],['改做店內領取與明確的取用時間',6],['讓雨柔自己調整',0]],outcomes:[['折桌退到騎樓內側，推車能通過；雨柔才把當天可取的麵包擺上去。','安全寬度不足，兩人把桌子收回店內，沒有勉強擺在路上。'],['雨柔改在店內小架放麵包，陳安在門口標出不阻路的動線。','取用時間還沒訂好，麵包留在店內，公告暫不張貼。'],['雨柔先把桌子收起來，陳安留給她一張可自行核對的通道尺寸。']]},
  'yu-mei':{
   day:5,people:['yu','mei'],title:'兩間店的便條',opening:'美玲的互助公告有人詢問剩食，雨柔想回覆，但不想讓鄰居以為任何時候都有免費麵包。',prompt:'便條要先說清楚什麼？',first:[['先說明可提供的日期','雨柔寫下試辦日，美玲把「每天都有」四個字劃掉。'],['先問需求而不記名字','美玲建議只記份量與取用方式，私事留在店裡談。'],['先讓兩人讀原便條','她們發現求助的人最在意的是能否晚一點領取。']],closing:'回覆若貼出，就得有能做到的約定。',choices:[['陪她們寫明有限份量與保存期限',4],['試辦一次匿名預留與回覆',6],['讓兩間店私下聯絡',0]],outcomes:[['公告寫明試辦日和份量，雨柔不會被迫承諾每天供應；美玲留下詢問方式。','份量還沒算清，兩間店先不張貼，留下待確認的草稿。'],['一份麵包匿名留給晚到的人，美玲只記領取時間，不公開求助者。','當天沒有合適的剩餘麵包，預留卡留白，沒人被承諾落空。'],['雨柔與美玲私下確認下次能否合作，公告欄沒有新增公開承諾。']]},
  'an-mei':{
   day:5,people:['an','mei'],title:'修理名單上的空格',opening:'美玲想替公園招募幫手，陳安卻擔心大家看見名單就以為長椅已經能坐。',prompt:'公告最需要先講清楚什麼？',first:[['先寫安全限制','陳安在第一行寫「尚未開放使用」，美玲把它移到最醒目的位置。'],['先問志工會做什麼','兩人把協助搬運與專業修繕分開，不讓熱心變成冒險。'],['先暫緩招募','美玲把紙收回，等陳安確認工項再說。']],closing:'有人願意幫忙，但名單不能代替安全檢查。',choices:[['陪他們寫清工項與禁用提醒',4],['聯絡合適的修繕人員並安排檢查',6],['讓陳安自己決定何時張貼',0]],outcomes:[['公告列出能幫忙的工項與禁用提醒，陳安才同意放在店門口。','工項尚未確認，兩人只留下禁用提醒，不召集未受訓的人。'],['修繕人員答應先檢查，志工名單只記搬運時間；長椅仍要等驗收。','人員還沒回覆，名單留在美玲抽屜，長椅繼續停用。'],['陳安帶走空白名單，等安全事項確認後自己再聯絡美玲。']]},
  'an-gran':{
   day:6,people:['an','gran'],title:'長椅旁的老地方',opening:'周奶奶記得從前在長椅旁等朋友，陳安則看著如今鬆動的木板。',prompt:'要怎麼同時照顧回憶與眼前的安全？',first:[['先聽周奶奶記得的人','周奶奶說起等朋友的傍晚，沒要求陳安立刻把椅子修好。'],['先請陳安說現況','陳安指出還沒確認的接縫，周奶奶把腳步停在安全線外。'],['先找附近可坐的地方','兩人找到另一處可以停下來說話的樹蔭。']],closing:'回憶可以留下，但不能把危險寫成已經修好。',choices:[['陪他們立一張臨時安全提醒',4],['一起記下修繕前後要核對的地方',6],['讓他們改天再談',0]],outcomes:[['提醒牌寫著「暫勿使用」，周奶奶在旁邊補了一句這裡曾有人等朋友。','牌子還沒固定，兩人先把椅子周圍標出來，不讓人誤坐。'],['陳安記下需要複查的接縫，周奶奶願意等安全確認後再帶朋友來。','檢查尚未完成，兩人只留下待辦清單，沒有對外宣布開放。'],['周奶奶和陳安到樹蔭下談完，長椅仍照原本狀態等候檢查。']]},
  'mei-gran':{
   day:6,people:['mei','gran'],title:'老街的新指路牌',opening:'周奶奶說老街有個名字已不常用，美玲想把它寫在店門旁，怕年輕人反而找不到路。',prompt:'指路牌需要讓誰看懂？',first:[['先問周奶奶舊名的範圍','周奶奶指出只包含轉角那一段，不是整條街。'],['先問美玲現在怎麼指路','美玲用雜貨店和公園作地標，周奶奶說這樣她也聽得懂。'],['先帶兩人到街角看','她們發現牌子若擋到門口，指對方向也沒用。']],closing:'她們想把舊名和今天的走法都留下。',choices:[['陪兩人寫一張新舊地名對照',4],['邀居民試讀並調整指向',6],['讓美玲先保留草稿',0]],outcomes:[['小牌同時寫舊街名與現在的地標，周奶奶認得，美玲的客人也找得到。','舊名的範圍還有爭議，兩人只先寫地標，沒有替老街定名。'],['試讀的人指出箭頭會指錯巷口，她們改好方向才把牌掛起來。','還沒找到合適位置，牌子留在店裡試讀，沒有先掛到街上。'],['美玲把草稿收在櫃台，周奶奶約好下次再核對，不急著掛牌。']]}
 };
 // Each shared result has a place in the town and a character-specific next encounter.
 const tracePlaces={
  'hao-ning':['school',24,4],'hao-an':['park',25,10],'hao-mei':['shop',14,3],
  'yu-gran':['bakery',9,10],'ning-mei':['school',11,14],
  'hao-yu':['bakery',9,5],'hao-gran':['cafe',14,1],
  'ning-yu':['bakery',11,10],'ning-an':['park',19,14],
  'ning-gran':['school',28,11],'yu-an':['park',8,10],
  'yu-mei':['shop',26,5],'an-mei':['shop',26,12],
  'an-gran':['park',21,4],'mei-gran':['shop',15,3]
 };
 const nextLines={
  'hao-ning':{hao:['我留下一張重寫計畫，今天先把企劃第一步做完。','昨天沒找到合適的開頭，我先自己改一行。','我和子寧各圈出一小段，今天再看她的進展。','時間還沒對上，紙先留在資料夾裡。','空白紙還在桌上，誰想開始都能用。'],ning:['窗邊的第一步提示還在，我今天敢再寫一行。','昨天沒有寫完，我先把題目帶回學校。','我先圈出能寫的一段，下次再拿給許浩看。','我們沒能一起整理，我先自己分一小段。','那張紙先留白，想好再寫。']},
  'hao-an':{hao:['昨天走到第一棵樹就回來，今天我願意再走那一段。','昨天太暗了，我改約早點出門。','邀請寫了安全路線，我下週再問同事願不願意走。','還有一處沒確認，我不把邀請先轉給同事。','我和陳安先自己走，還沒邀別人。'],an:['短路線的休息點寫進值日簿，只有確認過的地方能走。','昨天沒走完，這條線還留著待試。','公告寫清安全路線與休息處，之後還要巡園。','安全確認沒做完，邀請仍收在我手裡。','許浩想先自己試走，我把提醒交給他。']},
  'hao-mei':{hao:['匿名回覆已經貼出，我只談能公開的部分。','求助者昨天沒回來，回覆仍在抽屜。','我確認了可用的時間，今天只做答應得了的事。','協助還沒核對好，我沒有先留下聯絡承諾。','便條留在美玲店裡，我尊重當事人。'],mei:['留言板有匿名回覆，想問的人可以私下來店裡。','當事人還沒同意，我沒有擅自貼出她的事。','我只寫下確定能提供的協助，聯絡方式留得安全。','可提供的時間還沒查好，便條先收著。','便條還在店裡，我們先等本人回來。']},
  'yu-gran':{yu:['我照周奶奶選的口味試做，袋上寫明保存方式。','份量仍要調整，試作品沒有急著送出。','試吃意見留在店裡，下一批我會按回饋調整。','試吃人還不夠，我先保留意見紙。','我和周奶奶自己試做，還沒拿去分享。'],gran:['這份是我自己選的口味，不用替每位長者決定。','雨柔還在調整，我等她準備好再試。','我說了喜歡與不喜歡，讓雨柔知道下次怎麼改。','意見紙還在店裡，等更多人試過再說。','我們先自己試做，不用替別人報名。']},
  'ning-mei':{ning:['提示卡可以修改，我今天敢再補一行。','卡片還在資料夾裡，我先把那段說明寫清楚。','同學留下不同解法，我不必假裝只有一種答案。','今天沒等到同學，邀請先留在店裡。','何時貼上由我決定；現在先留在書包。'],mei:['留言板上有可補充的提示，誰看不懂也能留言。','提示卡還沒貼，我把空位留給子寧。','同學留下幾種解法，我把卡片放在容易找到的位置。','邀請還沒收到回覆，今天沒有新增解法。','子寧還在想，我沒有替她把卡片貼出來。']},
  'hao-yu':{hao:['袋上寫明今天可取的時間；需要時我再來拿。','昨天沒有剩麵包，我照自己的安排吃飯。','保存方式確認過了，我只取安全的一小份。','保存時間還不確定，我先不請雨柔預留。','我會自己問雨柔，沒有公開取用名單。'],yu:['今天只留能安全食用的份量，時間也寫在袋上。','昨天售完了，我沒有答應許浩一份不存在的麵包。','我們先試一次小份取用，再聽許浩的感受。','保存時間還在核對，今天暫停試辦。','許浩會自己來問，我沒有寫公開的取用名單。']},
  'hao-gran':{hao:['我找到更清楚的舊招牌角度，照片背後只留已確認的街名。','年份還沒查到，背面仍空著。','照片主人確認了名字，我才幫忙把紙套收好。','人還聯絡不上，我沒有把猜測寫成名字。','照片還在紙套裡，等周奶奶想談時再看。'],gran:['背面寫了查到的街名，還不知道的地方留白。','年份仍待查，我先夾一張鉛筆便條。','照片主人點頭後，名字才寫到背面。','還沒有聯絡上本人，我先不替他署名。','我把照片收好，哪天想寫再拿出來。']},
  'ning-yu':{ning:['半份麵粉我量過了，下次再算糖量。','昨天烤箱沒有空位，我只有寫好第一步。','換算卡可以擦改，今天我想再核對一個單位。','卡片單位還沒查完，我不拿那個數字烤麵包。','試作本留在店裡，我準備好再去拿。'],yu:['第一杯麵粉是子寧量的；我把這一步寫進試作本。','烤箱沒空位，昨天只寫了步驟，還沒試烤。','可擦改的換算卡留在工作台，我先核對再使用。','單位沒確認，今天照原食譜做。','我把試作本留給她，不催她算出答案。']},
  'ning-an':{ning:['轉角的數字我寫明來源，沒量過的地方仍畫問號。','地面太滑沒能試走，我不把測量值當通行證明。','試走者指出不好轉彎處，我把圖例跟著改了。','還沒有人試走，那一段仍標著待確認。','我把尺交給陳安，圖上先不畫安全路線。'],an:['複核過的一段可以畫上路線，其他地方繼續檢查。','雨後沒能試走，圖上只留測量紀錄。','我按試走回饋改了轉角的路線。','沒人試走的那段仍不能標成可通行。','圖上保留問號，我自己再去量。']},
  'ning-gran':{ning:['兩種寫法我分年代記下，沒有把舊名塗掉。','年份還缺來源，我只交已查到的部分。','鄰居補了另一個讀音，我把每個人的說法分開記。','鄰居還沒回覆，卡片上仍留空格。','那個問題留在筆記裡，之後再問周奶奶。'],gran:['子寧並列不同年份，熟悉的舊名也在裡面。','舊地圖還在查，不能替整條街定名。','鄰居說了另一種讀音，我也想聽聽他怎麼記得。','鄰居還沒回覆，我們先保留已確認的說法。','我想起更多時再告訴她，現在先留白。']},
  'yu-an':{yu:['桌子退到內側，推車能通過時我才擺出麵包。','通道不夠寬，分享桌仍收在店裡。','今天改在店內領取，門口的路留給行人。','取用時間還沒訂好，我沒有張貼公告。','桌子先收好，我自己再找安全的位置。'],an:['試過店門口的走法，桌腳沒有擋住通道。','那個位置不能擺桌，我把尺寸記下來。','店內領取的動線不會把推車擠到路上。','公告暫緩，先確認何時能在店內取用。','雨柔會自己核對尺寸，我不替她宣布開放。']},
  'yu-mei':{yu:['公告寫明試辦日和份量，不讓人白跑一趟。','份量沒算好，我先不貼供應承諾。','昨天匿名留了一份，今天只照實際剩餘量安排。','昨天沒有合適的剩餘麵包，我不假裝有人領到了。','我先和美玲私下確認，店門沒有新公告。'],mei:['留言板只寫可提供的日期，不公開誰需要麵包。','草稿還在抽屜，等雨柔確認份量。','預留卡只記時間，不記求助者姓名。','預留卡仍空白，昨天沒有合適的麵包。','兩間店私下聯絡，不把未定的事貼上去。']},
  'an-mei':{an:['公告寫清工項與禁用提醒，長椅仍要驗收。','工項沒確認，只能先留下禁用提醒。','修繕人員答應檢查，志工目前只負責搬運。','人員還沒回覆，椅子繼續停用。','空白名單在我手裡，安全事項確認後再找人。'],mei:['我只招募確認過的工作，沒有寫長椅已開放。','名單仍在抽屜，門口只有禁用提醒。','檢查已約好，我只替搬運志工記時間。','修繕人員還沒回覆，我沒有張貼名單。','陳安會自己決定何時張貼，我不先替他找人。']},
  'an-gran':{an:['提醒牌寫著暫勿使用，我再檢查接縫才談開放。','牌子沒固定，我先圍出不能坐的範圍。','待辦清單列好接縫，還沒驗收不能坐。','檢查尚未完成，今天仍不對外宣布開放。','長椅還是原來的狀態，我們先在樹下說話。'],gran:['等朋友的往事寫在提醒旁，沒有人說椅子修好了。','牌子還沒固定，我站在安全線外等消息。','陳安把要複查的地方寫好，我等安全確認再帶朋友來。','昨天只有待辦清單，還沒有開放的消息。','我們在樹下談完，這張長椅還要等。']},
  'mei-gran':{mei:['小牌有舊名與現在的地標，客人找得到路。','舊名範圍還有爭議，我只先寫現有地標。','試讀者指出錯的箭頭，今天我掛的是改好方向的牌。','位置還沒選好，牌子留在店裡試讀。','草稿先放在櫃台，沒有掛到街上。'],gran:['舊街名留下來了，現在的地標也在旁邊。','舊名範圍還要核對，我不替大家先定名。','箭頭改對了，我才敢帶人照牌子走。','牌子還在店裡，等位置確認再掛。','我和美玲下次再核對，今天先不掛牌。']}
 };
 function ensure(state){
  const object=value=>value&&typeof value==='object'&&!Array.isArray(value);
  if(!object(state.jointFlags))state.jointFlags={};if(!object(state.jointDrafts))state.jointDrafts={};
  for(const [id,flag] of Object.entries(state.jointFlags))if(!stories[id]||!object(flag)||!Number.isInteger(flag.day)||flag.day<stories[id].day||flag.day>state.day||typeof flag.title!=='string'||typeof flag.first!=='string'||typeof flag.choice!=='string'||typeof flag.outcome!=='string'||typeof flag.success!=='boolean'||typeof flag.acted!=='boolean'||!Array.isArray(flag.people)||flag.people.length!==2||!flag.people.every((person,index)=>person===stories[id].people[index]))delete state.jointFlags[id];
  for(const [id,draft] of Object.entries(state.jointDrafts))if(!stories[id]||!object(draft)||state.jointFlags[id]||!Number.isInteger(draft.day)||draft.day<stories[id].day||draft.day>state.day||(Object.hasOwn(draft,'first')&&draft.first!==null&&(!Number.isInteger(draft.first)||draft.first<0||draft.first>2)))delete state.jointDrafts[id];
  return state
 }
 function available(state,id,present){ensure(state);const story=stories[id];return !!story&&!state.finished&&!state.gathering&&state.day>=story.day&&state.scene==='cafe'&&!state.jointFlags[id]&&story.people.every(person=>present.includes(person)&&globalThis.LUMINA_ARCS.arcCount(state,person)>=2)}
 function candidates(state,present){return Object.keys(stories).filter(id=>available(state,id,present)).sort((a,b)=>Number(!!state.jointDrafts[b])-Number(!!state.jointDrafts[a])||stories[a].day-stories[b].day)}
 function traces(state,scene){ensure(state);return Object.entries(state.jointFlags).filter(([id])=>tracePlaces[id]?.[0]===scene).map(([id,record])=>({id,title:stories[id].title,day:record.day,outcome:record.outcome,success:record.success,acted:record.acted,x:tracePlaces[id][1],y:tracePlaces[id][2]})).sort((a,b)=>a.day-b.day)}
 function nextDayLines(state,person){ensure(state);const matches=Object.entries(state.jointFlags).filter(([id,record])=>record.day<state.day&&stories[id]?.people.includes(person));if(!matches.length)return [];const latest=Math.max(...matches.map(([,record])=>record.day));return matches.filter(([,record])=>record.day===latest).map(([id,record])=>{const choice=stories[id].choices.findIndex(([label])=>label===record.choice);return nextLines[id]?.[person]?.[choice===2?4:choice*2+(record.success?0:1)]}).filter(Boolean)}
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
 root.LUMINA_JOINT={stories,ensure,available,candidates,traces,nextDayLines,view,saveExchange,advance,recap};
})(typeof window==='undefined'?globalThis:window);
