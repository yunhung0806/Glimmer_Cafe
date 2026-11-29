/* Contextual offline replies and the per-turn social credit ledger. */
(function (root) {
  const principles = ['做好事','說好話','存好心','給人信心','給人歡喜','給人希望','給人方便'];
  const voices = {
    hao:{hello:'嗯。咖啡還熱，坐一下吧。',unknown:'這我答不上來。先喝一口咖啡吧。',thanks:'嗯。我會把這句話留著。',weather:'窗邊看得清楚些。我沒看天氣預報。',checkin:'今天有點累。坐下來才發現，手還一直捏著杯子。',offer:'如果你願意，先聽我說一小段就好。',recall:'我得想一下你說的是哪件事。'},
    ning:{hello:'你也來了。我剛好想把這題再看一遍。',unknown:'這題我沒有把握，怕跟你說錯。',thanks:'你這樣說，我可以先把這一題攤開來看。',weather:'我剛在看題目，沒有留意窗外。',checkin:'我又把同一題改了兩次。你有空聽我說是哪一步嗎？',offer:'可以先陪我看一題嗎？一題就好。',recall:'是哪一頁呢？給我一個題號，我比較想得起來。'},
    yu:{hello:'來得正好，麵包剛出爐。',unknown:'這個我沒準備答案，得先查一查。',thanks:'謝謝你記得。那我先把這幾袋分好。',weather:'我都在烤箱旁，出門前還得看一眼外頭。',checkin:'還有幾份麵包要安排。我想先把能留多久算清楚。',offer:'如果要幫忙，先一起確認份量和保存時間吧。',recall:'我得先分清楚是哪一天、哪一批麵包。'},
    an:{hello:'來了。先看腳下，這邊有塊板子鬆了。',unknown:'這我沒把握。得先查清楚再說。',thanks:'收到。可以先把眼前這一步做好。',weather:'我沒看預報。等會兒得確認廣場有沒有積水。',checkin:'還在找鬆動的地方。先確認哪張長椅能安全坐。',offer:'想幫忙就從檢查開始。先別動鬆掉的木板。',recall:'你指的是哪次？說清楚，我們再從那裡接。'},
    mei:{hello:'來啦，先歇一歇。你今天要找什麼？',unknown:'這事我得翻一下資料才敢答你。',thanks:'你願意聽，我就知道這事還能慢慢談。',weather:'我剛忙著理貨，還沒看外頭。',checkin:'剛忙完一陣。大家來買東西，有時只是想把話說完。',offer:'先把兩邊的需要聽清楚，我們再決定怎麼幫。',recall:'慢慢說，是哪天、誰到店裡的那件事？'},
    gran:{hello:'來，坐近些。年輕人走得快，也可以歇一腳。',unknown:'這件事呀，我沒把握。說錯了可就傳遠了。',thanks:'你這句話，我會收在心裡，跟老照片放一塊兒。',weather:'我只知道風變了。你過橋時留意腳下就好。',checkin:'身子還行。倒是照片背後有個名字，我想了好半天。',offer:'好啊，先陪我認一張照片，不必急著把整盒翻完。',recall:'等我想想。你先說說記得哪一段。'}
  };
  const acknowledgements = [/^\s*(?:嗨|哈囉|你好|早安|晚安|午安)[！!。\s]*$/, /(?:天氣|天晴|預報|下雨了嗎)/];
  const farewells = {
    hao:'嗯。今天先坐到這裡吧。下次見。',
    ning:'那我先把筆記收好。下次再聊。',
    yu:'我得回去看烤箱了。改天再聊。',
    an:'我先去巡一圈公園。回頭見。',
    mei:'我得回去顧櫃台了。改天再慢慢說。',
    gran:'我得慢慢走回去了。你路上當心啊。'
  };
  const hostile = /閉嘴|活該|你是廢物|我要(?:毆打|打[你他她]|殺[你他她]|傷害[你他她])|我就(?:打[你他她]|殺[你他她]|丟掉你的)/;
  const kindness = [
    ['存好心', /你(?:不用急|不想說也沒關係)|等你準備好|由你決定|尊重你的決定/],
    ['說好話', /你已經很努力|那一定很難受|可以慢慢來|這一定很不容易/],
    ['給人信心', /你已經(?:自己|能|做到|找出|完成)/],
    ['給人希望', /(?:明天|接下來)(?:可以|還能)先.{2,18}/]
  ];
  function offlineReply(id, input, context) {
    const voice = voices[id];
    const harm = input.match(hostile);
    if (harm && !/我(?:不會|不要|沒有要)|想避免|不要再/.test(input)) {
      return {mode:'離線備援',reply:'這句話讓我不舒服。我得先離你遠一點。',intent:'harm',emotion:'angry',relevance:'related',
        assessment:{tags:[],evidence:harm[0],reason:'回覆含有直接辱罵或威脅。'}};
    }
    let reply = context.arc ? '' : voice.unknown;
    let relevance = 'unclear';
    let intent = 'talk';
    const tags = [];
    let evidence = '';
    if (!/哈哈|活該|才怪|你真是天才|只要你肯|如果你不/.test(input)) {
      for (const [tag, pattern] of kindness) {
        const match = input.match(pattern);
        if (match) { tags.push(tag); evidence ||= input; }
      }
    }
    if (context.topicId==='life-0' && /路|燈|車|扶|陪|幫|還好/.test(input)) {
      reply='謝謝你惦記著。咱們先在路邊等，等車停妥了再慢慢走。'; relevance='related';
    } else if (context.topicId==='bench' && /工具|起子|螺絲|木板/.test(input)) {
      reply='起子在我工具箱裡。先等我把提醒牌架起來，再看那兩顆螺絲。'; relevance='related';
    } else if (context.facts && ((id==='hao' && /寄|信|郵筒/.test(input)) ||
        (id==='mei' && /便條|留言|爭執|米袋|那袋米|公告/.test(input)))) {
      reply = context.facts; relevance = 'related';
    } else if (context.rememberedReply) {
      reply = context.rememberedReply; relevance = 'related';
    } else if (id==='hao' && context.topicTitle==='扣在桌上的手機' && /為什麼|又亮|怕錯過|一直看/.test(input)) {
      reply = '我怕漏掉工作訊息。明明下班了，手機一亮，手還是會伸過去。'; relevance = 'related';
    } else if (id==='hao' && context.topicTitle==='扣在桌上的手機' && /下班後|以前.{0,10}(?:去|做)|喜歡去哪|有空.{0,10}(?:去哪|做)/.test(input)) {
      reply = '以前會繞去河堤，走到有風的地方再回家。最近都走到車站就停了。'; relevance = 'related';
    } else if (id==='hao' && context.topicTitle==='扣在桌上的手機' && /手機|有人找|來電|訊息/.test(input)) {
      reply = '我有看到亮起來。要是真的急，他會打電話。我想先把這口咖啡喝完。'; relevance = 'related';
    } else if (context.arc && /真糟糕|好糟|聽起來.{0,6}(?:累|難)|辛苦|不容易/.test(input)) {
      reply = id==='hao'?'嗯。被你這麼一說，我才發現自己真的有點累。':voice.thanks; relevance = 'related';
    } else if (acknowledgements[0].test(input)) {
      reply = voice.hello; relevance = 'unrelated';
    } else if (acknowledgements[1].test(input)) {
      reply = voice.weather; relevance = 'unrelated';
    } else if (/^\s*(?:我(?:想|可以|能不能)|能不能|可以|你願意).{0,12}(?:聽|看看|聊|分享).{0,12}(?:過去|回憶|往事|記憶)/.test(input)
        && !/不想|不要|不用/.test(input) && ['hao','ning','yu'].includes(id)) {
      reply = '好。這段我可以慢慢說給你聽。'; relevance = 'related'; intent = 'memory';
    } else if (/^(?:我|要不要|需要我).{0,8}(?:幫|陪|協助)/.test(input)) {
      reply = voice.offer; relevance = 'related'; intent = 'help';
    } else if (tags.length || /^(?:謝謝|辛苦了)/.test(input)) {
      reply = voice.thanks; relevance = 'related';
    } else if (/^(?:你)?(?:最近|今天).{0,8}(?:怎麼樣|還好嗎|如何)/.test(input)) {
      reply = voice.checkin; relevance = 'related';
    } else if (/(?:上次|那次|那件事).{0,14}(?:後來|怎麼樣|還好|記得)|(?:還記得|後來).{0,10}(?:我們|那次|那件事)/.test(input)) {
      reply = voice.recall;
    }
    return {mode:'離線備援',reply,intent,emotion:'neutral',relevance,
      assessment:{tags,evidence,reason:tags.length?'這句話具體表達了支持或尊重。':'這句話未提供足以加扣分的證據。'}};
  }

  function recordCredit(state, person, input, result, source, day = state.day) {
    const assessment = result.assessment || {};
    const evidence = typeof assessment.evidence === 'string' ? assessment.evidence.trim() : '';
    const grounded = evidence.length >= (source === 'choice' ? 1 : 2) && input.includes(evidence);
    const tags = grounded && Array.isArray(assessment.tags) && ['talk','help'].includes(result.intent)
      ? principles.filter(tag => assessment.tags.includes(tag)
        && (source === 'choice' || (result.intent === 'talk' ? tag !== '做好事' : ['說好話','存好心'].includes(tag))))
      : [];
    const normalized = input.normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu, '');
    state.socialCredit ??= [];
    const repeated = state.socialCredit.some(turn => turn && turn.day === day && turn.person === person && turn.normalized === normalized);
    const delta = repeated ? 0 : grounded && result.intent === 'harm' ? -1 : tags.length ? 1 : 0;
    state.socialCredit.push({day,person,input,normalized,tags,delta,source,
      reason:repeated?'同一天對這位居民說過相同的話，保留紀錄。':String(assessment.reason || '本輪沒有足夠證據。').slice(0,100)});
    if (delta > 0) state.principles = [...new Set([...state.principles,...tags])];
    return delta;
  }

  function creditTotal(state) {
    return (state.socialCredit || []).reduce((total, turn) =>
      total + ([-1,0,1].includes(turn?.delta) ? turn.delta : 0), 0);
  }

  const choiceCues = {
    '扶老人過馬路':[/扶|陪.{0,8}(?:過|走)|一起走/,/等等|等.{0,8}綠燈|先問/,/不介入|先走|自己過/],
    '不能坐的長椅':[/鎖|轉緊|擰緊|修.{0,6}(?:椅|木板)|螺絲/,/找.{0,8}(?:居民|人|幫手)|問.{0,8}(?:居民|鄰居)/,/維修人員|等人來修/],
    '扣在桌上的手機':[/收.{0,8}手機|手機.{0,8}(?:收|放)|聽.{0,10}(?:下班|說)/,/畫|杯墊|一支筆|畫筆|記得的雲/,/不(?:追問|問)|安靜.{0,8}(?:陪|坐)|只.{0,8}(?:陪|坐)|陪.{0,8}(?:坐|喝)|留.{0,6}窗邊/],
    '雨天借傘':[/傘|陪.{0,6}(?:車站|走)/,/聽|擔心|先聊/,/店裡|先忙|先不介入/],
    '雨後的回信':[/確認|看.{0,6}要說|讀.{0,6}信|改.{0,6}信/,/幫.{0,8}寄|代.{0,5}寄|替.{0,8}寄/,/自己決定|由.{0,6}決定|等.{0,6}準備/],
    '街角的爭執':[/聽.{0,8}(?:兩|雙|每個|需求|需要)|分開.{0,6}聽/,/冷靜|慢慢說|安撫/,/不介入|美玲.{0,6}處理/],
    '重新打開的門':[/設計|張貼|架.{0,6}板|掛.{0,6}板/,/鼓勵|第一張|第一個留言/,/自己決定|美玲.{0,6}決定/]
  };
  function choiceIndex(input, topic) {
    if (!topic || /[?？]|要不要|能不能|會怎樣|如果|是不是/.test(input)) return null;
    const normalized = text => text.normalize('NFKC').replace(/[\s\p{P}]/gu, '');
    const plain = normalized(input);
    const exact = topic.options.findIndex(option=>normalized(option.label)===plain);
    if (exact>=0) return exact;
    const ordinal = plain.match(/^(?:我)?(?:想|要)?(?:選第?|第)([123一二三])(?:個|項|種)?$/);
    if (ordinal) return '一二三'.includes(ordinal[1]) ? '一二三'.indexOf(ordinal[1]) : Number(ordinal[1])-1;
    if (/不想|不要|不會|不用|別把|我想(?:知道|問|了解|確認)/.test(input)
        || !/^(?:我(?:先|想|會|來|要|願意|可以|打算|就|把|陪|帶|借|聽)|讓我|那就|先|陪|借|一起|替|幫|不追問|給他|給她)/.test(input)) return null;
    const cues = choiceCues[topic.title];
    if (cues) {
      const matches = cues.map((cue,index)=>cue.test(input)?index:-1).filter(index=>index>=0);
      if (matches.length===1) return matches[0];
    }
    if (plain.length<4) return null;
    const fragments = new Set(Array.from({length:plain.length-2},(_,i)=>plain.slice(i,i+3)));
    const ranked = topic.options.map((option,index)=>{
      const label=normalized(option.label);
      return {index,weight:[...fragments].filter(part=>label.includes(part)).length};
    }).sort((a,b)=>b.weight-a.weight);
    return ranked[0]?.weight>=2 && ranked[0].weight>(ranked[1]?.weight||0) ? ranked[0].index : null;
  }

  root.LUMINA_CONVERSATION = { voices, farewells, offlineReply, recordCredit, creditTotal, choiceIndex };
})(globalThis);
