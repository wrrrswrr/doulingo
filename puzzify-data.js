const puzzifyDimensions=["混沌","人情","利益","沉浸","行動"];
const puzzifyPeople=[
 {name:"乞丐",score:[55,45,90,70,80],colors:["#A18C6B","#FFD447"],aura:"紙箱褐 × 招財金",genre:"街頭財富 Pop",song:"恭喜發財",artist:"劉德華（Andy Lau）",with:1,against:9,keywords:"資源感知・機會・務實",art:"紙箱和零錢鐵碗",description:"您能迅速發現值得利用的機會，也擅長找到對自己有利的解決方案。有些事情，您認為可以由其他人提供。",remark:"我們注意到您在本平台取得了不少資源，目前付費金額仍為0元。我們沒有生氣，我們只是記下來了"},
 {name:"在逃祖母",score:[25,40,90,30,65],colors:["#D5B04C","#287F65"],aura:"退休金金 × 祖母綠",genre:"銀髮台語 Pop",song:"歡喜就好",artist:"陳雷（Chen Lei）",with:0,against:2,keywords:"自由・果斷・資產配置",art:"花布行李箱和單程機票",description:"您清楚自己想要什麼，重視實際利益和個人自由。必要時，您會果斷離開現場。",remark:"如果本平台突然倒閉，我們認為您應該是最先離開的人"},
 {name:"濕掉的衛生紙",score:[35,95,20,85,45],colors:["#8BAFD1","#F1EFEA"],aura:"淚水藍 × 衛生紙白",genre:"情緒崩潰 Indie",song:"For the Damaged Coda",artist:"Blonde Redhead",with:9,against:1,keywords:"共感・投入・吸水",art:"雨中的皺紙和水漬",description:"即使事情與自己無關，您也可能投入大量感情。您擅長照顧別人，有時也會吸收過多情緒。",remark:"您目前的吸水量已超出產品原先的設計範圍"},
 {name:"未登記的神明",score:[85,90,20,75,80],colors:["#E2BC4F","#98938A"],aura:"功德金 × 香灰灰",genre:"民間宗教 Spiritual",song:"大悲咒",artist:"大悲咒誦唱",with:5,against:8,keywords:"善意・神蹟・資格待確認",art:"蓮花座與神職登記文件",description:"您願意為他人付出，處理方式有時超出一般人的理解。您可能在幫忙的同時創造下一個待解問題。",remark:"您的部分行為具有神蹟性質，但目前尚未獲得相關單位認證"},
 {name:"低成本恐怖片主角",score:[80,45,40,95,35],colors:["#191919","#BC2435"],aura:"螢幕黑 × 警告紅",genre:"詭異復古情歌 Doo-wop",song:"Forever",artist:"The Little Dippers",with:7,against:6,keywords:"好奇・探索・半開的門",art:"半開的房門與錄影帶",description:"即使已察覺情況不對，您往往會繼續確認接下來會發生什麼。您的好奇心有時會暫時取代求生本能。",remark:"在一般恐怖電影中，您應該是負責打開那扇門的人。由於經費不足，本片未聘請鬼怪"},
 {name:"大型活動災害",score:[95,65,45,80,95],colors:["#ED4949","#49CA83"],aura:"舞台紅 × 緊急出口綠",genre:"災難派對 Dance Pop",song:"Trouble Maker",artist:"Trouble Maker（트러블 메이커）",with:3,against:6,keywords:"行動力・派對・行政成本",art:"掉落的迪斯可球與封鎖線",description:"您喜歡變化與刺激，會親自讓事情發生。您確實能改變現場氣氛，方向則有待觀察。",remark:"您的出席通常會使活動產生額外的行政成本"},
 {name:"未受邀嘉賓",score:[25,30,45,15,25],colors:["#F1EDE2","#D65C5C"],aura:"邀請函白 × 拒絕紅",genre:"場外等待 Lounge",song:"Mii Channel Theme",artist:"Nintendo／戶高一生（Kazumi Totaka）",with:9,against:5,keywords:"界線・冷靜・場外",art:"印有 NOT INVITED 的邀請函",description:"您在混亂中能保持冷靜，有明確的個人界線。即使大家都很興奮，您也能照自己的步調待著。",remark:"我們原本沒有將您列入活動名單。但既然您已經在這裡了"},
 {name:"肉體出席者",score:[55,50,50,65,30],colors:["#B8BCC5","#8CA9D3"],aura:"會議室灰 × 待機藍",genre:"神遊 Pop",song:"不專心",artist:"黃氏兄弟（Huang Brothers）",with:4,against:5,keywords:"旁觀・神遊・已出席",art:"會議桌、枕頭與簽到表",description:"您喜歡從旁觀者的角度參與活動。別人以為您在認真聆聽時，您可能正在思考完全無關的事情。",remark:"根據本平台的紀錄，您確實有出席。至於您的意識是否全程在場，我們無法確認"},
 {name:"被告",score:[90,25,80,65,85],colors:["#886B50","#697D5A"],aura:"卷宗褐 × 監視器綠",genre:"司法 K-pop",song:"체포하겠어（You're Under Arrest）",artist:"ILLIT（아일릿）",with:0,against:3,keywords:"規則漏洞・行動・案卷",art:"法院卷宗與一副手銬",description:"您擅長找到規則尚未禁止的做法。您的解決方式有時也會成為問題的一部分。",remark:"您的部分操作紀錄已交由相關部門保存。我們目前尚未聘請律師"},
 {name:"高麗菜",score:[25,80,20,40,30],colors:["#A7C975","#F0EAD9"],aura:"菜葉綠 × 米飯白",genre:"佛系田園 Pop",song:"Capybara（Капибара）",artist:"Сто-Личный Она-Нас & Betsy",with:2,against:0,keywords:"簡單・穩定・生鮮",art:"超市葉菜與營養標籤",description:"您能從簡單的事情獲得滿足，也願意配合他人，同時保留自己的生活步調。",remark:"經過本平台長時間的觀察，您目前仍然是一顆相當健康的高麗菜"},
 {name:"未爆彈",score:[95,35,45,75,15],colors:["#EFC334","#60666D"],aura:"警戒黃 × 水泥灰",genre:"延遲爆發 K-pop",song:"BANG BANG BANG（뱅뱅뱅）",artist:"BIGBANG（빅뱅）",with:4,against:13,keywords:"延遲・反差・禁止移動",art:"警戒封條與停住的計時器",description:"您平時看起來相當冷靜。遇到真正感興趣的事時，您的反應可能與平常形成很大的反差。",remark:"目前尚未發生事故。但我們不建議移動您"},
 {name:"非法繁殖的哥布林",score:[90,40,15,85,40],colors:["#748945","#9876C0"],aura:"苔蘚綠 × 幫派紫",genre:"地下街頭 Hip-Hop",song:"Grand Theft Auto: San Andreas (Official Theme Song)",artist:"Michael Hunter",with:5,against:13,keywords:"低成本快樂・不合規・街頭",art:"街頭蛋殼與不明生物的蛋",description:"比起追求成就，您更重視當下是否有趣。您擅長用很低的成本，對一些沒有實際用途的事保持熱情。",remark:"您的生活方式已超出一般人類的觀察範圍。本平台正在確認您是否屬於保育類動物"},
 {name:"情緒勒索有限公司",score:[45,90,85,80,65],colors:["#CA829A","#394764"],aura:"感情粉 × 公文藍",genre:"企業戀愛 K-pop",song:"연애의 조건（Love Options）",artist:"BESTie（베스티）",with:8,against:6,keywords:"回應・組織・情感收支",art:"愛心、合約與年度財報",description:"您擅長察覺情緒變化，也重視關係中的回應。您的感情具有相當程度的組織管理能力。",remark:"您的情感需求目前已達到成立公司的最低規模。建議依法辦理相關登記"},
 {name:"企業耗材",score:[15,55,55,75,95],colors:["#B8BCBE","#3456A4"],aura:"影印機灰 × 群青藍",genre:"青春消耗系 J-pop",song:"群青（Gunjō）",artist:"YOASOBI",with:1,against:11,keywords:"責任感・執行力・碳粉告急",art:"夕陽下的影印機和文件",description:"您習慣把眼前的事情做完，即使過程不合理也會優先處理。有時您甚至會忘記自己為什麼在做這件事。",remark:"您目前仍在企業可接受的耗損範圍內。剩餘使用壽命：3%"},
 {name:"精神盲盒",score:[50,50,50,50,50],colors:["#A68AD9","#F58DC4"],aura:"隨機紫 × 混亂彩虹",genre:"精神混亂 Eurodance",song:"HEYYEYAAEYAAAEYAEYAA (Fabulous Secret Powers)",artist:"SLACKCiRCUS",with:7,against:12,keywords:"彈性・反差・內容物待確認",art:"彩虹光裡的問號盲盒",description:"您在不同情境可能展現完全不同的性格，也常能同時理解相互矛盾的觀點。",remark:"本平台無法保證每次開封皆為相同人格。本商品不接受因內容物不符預期而提出的退換貨申請"},
];

const puzzifyPairReasons=[
 ["一位擅長取得資源，一位擅長保管資源","對方並沒有特別想要任何東西"],
 ["可以一起離場，順便把剩下的資源帶走","一位準備離開，一位還在處理所有人的情緒"],
 ["您需要能讓事情慢下來的搭檔","對方可能早已離場，您還在替大家收拾情緒"],
 ["一位製造需要幫忙的情況，一位帶著辦法出現","一位等待認證，一位持續增加卷宗厚度"],
 ["您去確認門後有什麼，對方負責留在原位","對方連被邀請都不需要，應該也不會去開門"],
 ["活動開始後，總會有人需要補救","對方會在活動變熱鬧以前先離開"],
 ["可以一起安靜地坐在活動場外","您剛找到安靜的位置，對方就準備重新布置現場"],
 ["兩位都有好奇心，也允許對方自己行動","對方的現場變化可能打斷您的神遊"],
 ["您找得到規則的空隙，對方找得到裡面的資源","對方熱心補救，有時會生出另一份卷宗"],
 ["您的平穩可以接住對方多出來的情緒","對方在找資源，您正在享受原本的生活"],
 ["一位對不明狀況好奇，一位有個不明狀況","對方習慣把事情立即列入待辦"],
 ["不需要額外預算，就有足夠的節目效果","您還在享受過程，對方已經完成三張進度表"],
 ["一位能讀懂條款，一位擅長找出條款的空隙","您的回覆要求可能會碰上對方的個人界線"],
 ["您能把流程處理好，對方知道何時該離開","您想先把事情做完，對方正在測試還能改成什麼樣子"],
 ["可以各自神遊，彼此不需要解釋","您的內容物隨時會變，對方已經把需求寫進合約"],
];

// Missing dimensions are left unmeasured. Explicit zero records a neutral choice.
const puzzifySignals={
 birthday:[[-2,2,null,-1,-1],[1,-1,3,0,1],[2,1,2,1,2],[3,0,-1,2,0]],
 birthdaySocial:[[-2,1,null,-1,0],[2,0,1,1,0],[2,1,0,1,2],[3,0,-1,2,0]],
 retirement:[[-3,3,-2,-1,-2],[2,1,-2,2,3],[-1,0,3,0,1],[3,-2,0,2,-2]],
 grandma:[[-2,0,0,0,1],[2,-2,2,1,1],[2,1,1,2,-1],[3,-1,-2,2,1]],
 fill:[[3,-1,-1,1,3],[1,-2,3,1,2],[2,0,-2,2,1],[-2,0,2,-1,-1]],
 // 全家：七成以上排對、全部放但順序不同、很快就不上這個破課、只放了部分
 checkout:[[-2,0,1,0,2],[2,0,0,1,1],[1,-2,2,-2,1],[0,1,null,-2,-2]],
 match:[[0,3,-1,3,0],[0,-1,3,-1,1],[1,0,-1,1,-1],[-2,0,2,0,2],[2,1,-2,1,-1]],
 // 手寫：空白、寫字、笑臉、哭臉、愛心、圓圈、打叉、塗滿、塗掉、畫圖、髒話、英文字母、數字、動物、家人、迷因、神鬼、愛、自己（順序同 handwritingShapes）
 handwriting:[[null,1,null,-3,-2],[null,0,null,1,1],[0,3,null,1,-1],[1,2,null,2,-2],[-1,3,-1,2,1],[-1,0,1,-2,-2],[1,-3,1,-1,1],[3,-1,null,2,2],[2,-1,null,-1,1],[2,1,null,2,-1],[3,-2,null,0,2],[1,-2,1,-1,1],[-2,-1,3,-1,1],[2,1,-1,2,-1],[-2,3,0,0,-1],[3,0,-1,3,1],[2,2,-2,2,0],[-1,3,-1,2,1],[1,-2,2,1,2]],
 // 配對題被系統強制換配對：接受、拆回去
 matchSwap:[[0,1,-1,1,-2],[1,-2,1,0,2]],
 reading:[[-3,1,null,-1,1],[0,2,null,1,-1],[1,3,null,2,2],[3,-2,null,1,-2]],
 gift:[[-1,2,-1,0,-1],[0,1,1,1,1],[3,0,0,2,0],[1,1,-1,0,-1]],
 storyOne:[[1,0,-1,2,2],[-1,-1,null,-1,-2],[-2,0,null,-2,1]],
 storyTwo:[[0,2,null,3,1],[0,1,null,0,2],[-2,-1,null,-2,1]],
 storyThree:[[1,3,-1,3,2],[0,-3,1,-3,1],[0,2,-1,-1,-2],[0,1,null,1,2]],
 chair:[[-1,0,1,-1,2],[3,-1,-1,2,1],[1,0,2,1,-1],[3,0,-1,2,-1]],
 double:[[0,-1,3,0,1],[1,3,-2,2,0]],
 potato:[[1,-1,3,0,0],[1,3,-3,2,2]],
 ad:[[1,0,3,2,2],[-2,0,1,-2,-1]],
};
const puzzifyCalibrated=Object.fromEntries(Object.entries(puzzifySignals).map(([id,choices])=>{
 const weight={checkout:.48,match:.75,handwriting:.48,matchSwap:.48}[id]??1;
 const center=puzzifyDimensions.map((_,i)=>{
  const measured=choices.map(choice=>choice[i]).filter(Number.isFinite);
  return measured.length?.7*measured.reduce((a,b)=>a+b,0)/measured.length:0;
 });
 return [id,choices.map(choice=>choice.map((value,i)=>value===null?null:(value-center[i])*weight))];
}));

function puzzifyScore(groups) {
 const weights=[.25,.25,.20,.30];
 return puzzifyDimensions.map((_,dimension)=>{
  let sum=0,weight=0;
  groups.forEach((group,i)=>{
   const measured=group.map(vector=>vector?.[dimension]).filter(value=>Number.isFinite(value));
   if(!measured.length)return;
   sum+=weights[i]*measured.reduce((a,b)=>a+b,0)/measured.length;
   weight+=weights[i];
  });
  return weight?Math.round(50+50*Math.tanh(sum/weight/.65)):50;
 });
}

// 用不同作答偏好校正，涵蓋目前的筆跡分類、舊存檔的辨識結果及配對交換
const puzzifyDistanceOffsets=[-445,-705,-654,-1076,400,-436,721,-329,-76,-390,1393,546,201,628,-767];
function puzzifyWinner(scores) {
 return puzzifyPeople.map((person,index)=>({index,distance:person.score.reduce((sum,ideal,i)=>sum+(ideal-scores[i])**2,0)-puzzifyDistanceOffsets[index]}))
  .sort((a,b)=>a.distance-b.distance||a.index-b.index)[0].index;
}

function puzzifyGroups(state) {
 const one=state.unitOne||{},two=state.unitTwo||{},story=state.unitThree?.scenes||{},boss=state.finale||{};
 const option=(list,question,result)=>puzzifyCalibrated[list][question.options.findIndex(([label])=>label===result)];
 const arrangement=Array.isArray(one.grandma?.answer)?one.grandma.answer.join(""):"";
 const grandmother=Object.keys(unitOneQuestions[2].replies).indexOf(arrangement);
 const checkoutTiles=unitOneQuestions.find(question=>question.id==="checkout")?.tiles||[],cart=one.checkout?.answer;
 const checkoutKind=!Array.isArray(cart)||!cart.length?-1:cart.length>=checkoutTiles.length?(checkoutMostlyRight(checkoutTiles,cart)?0:1):cart.includes(checkoutTiles[0])&&cart.length<=3?2:3;
 const matched=unitTwoQuestions[0].right.indexOf(two.match?.pairs?.find(([name])=>name==="您")?.[1]);
 const swap=["accepted","reverted"].indexOf(two.match?.swap);
 const writing=two.handwriting;
 const writingKind=handwritingScoreShape[writing?.shape]||writing?.shape||(writing?.strokes>0?"writing":"blank");
 const writingScore=Number.isFinite(writing?.strokes)?puzzifyCalibrated.handwriting[handwritingShapes.indexOf(writingKind)]??puzzifyCalibrated.handwriting[1]:null;
 return [
  [option(one.birthday?.variant==="social"?"birthdaySocial":"birthday",one.birthday?.variant==="social"?retakeBirthday:unitOneQuestions[0],one.birthday?.answer),puzzifyCalibrated.retirement[pictureAnswerScoreIndex(one.retirement?.answer)],puzzifyCalibrated.grandma[grandmother],option("fill",unitOneQuestions[3],one.fill?.answer),puzzifyCalibrated.checkout[checkoutKind]],
  [puzzifyCalibrated.match[matched],writingScore,option("reading",unitTwoQuestions[2],two.reading?.answer),option("gift",unitTwoQuestions[3],two.gift?.answer),puzzifyCalibrated.matchSwap[swap]],
  [puzzifyCalibrated.storyOne[story[0]?.answer],puzzifyCalibrated.storyTwo[story[1]?.answer],puzzifyCalibrated.storyThree[story[2]?.answer]],
  [puzzifyCalibrated.chair[boss.chair?.pick],puzzifyCalibrated.double[boss.double?Number(boss.double.choice==="doubled"):-1],puzzifyCalibrated.potato[boss.potato?Number(boss.potato.outcome==="saved"):-1],puzzifyCalibrated.ad[boss.ad?.entered?0:boss.ad?.declined?1:-1]],
 ];
}

const puzzifyDisclaimer="以上結果僅供娛樂，我們真的不是心理系的";
const puzzifyNumber=value=>new Intl.NumberFormat("zh-TW",{maximumFractionDigits:1}).format(value);
const puzzifyDuration=seconds=>`${Math.floor(seconds/60)}分${Math.floor(seconds%60)}秒`;

function puzzifyGrandmaFinances(state) {
 const settlement=state.finale?.settlement;
 const gotPrize=settlement?.recipient==="您的祖母"&&settlement.nominalDollars>=1000000;
 const sold=grandmaSaleAsset(state.unitOne?.grandma?.answer)==="grandma";
 const detail=gotPrize
  ? (settlement.asset==="grandma"?"祖母用獎金把自己從邪惡黑貓手中購回":"祖母領走了一百萬美元")
  : (sold?"祖母被邪惡黑貓賣掉，沒有拿到獎金把自己買回來":"祖母沒有收到一百萬美元");
 return {title:`年度最大${gotPrize?"受益人":"受害者"}：您的祖母`,detail:[detail]};
}

function createPuzzify(state,previewScores) {
 const groups=puzzifyGroups(state),scores=previewScores??puzzifyScore(groups),winner=puzzifyWinner(scores),person=puzzifyPeople[winner];
 const unitScores=groups.map((_,unit)=>puzzifyScore(groups.map((group,i)=>i===unit?group:[])));
 const one=state.unitOne||{},two=state.unitTwo||{},boss=state.finale||{},story=state.unitThree||{},ledger=state.recapLedger||{};
 const metric=(label,value)=>[label,puzzifyNumber(value)];
 const time=Math.max(0,Math.floor((ledger.activeMs||0)/1000+(ledger.historicalSeconds||0)));
 const times=record=>(record?.plays?.normal||0)+(record?.plays?.slow||0);
 const listenChoices=[
  {title:"把你阿罵賣掉",plays:times(one.grandma),seconds:one.grandma?.seconds?.grandma||0},
  {title:"全家入店鈴聲",plays:one.checkout?.plays?.normal||0,seconds:one.checkout?.seconds?.family||0},
  {title:"One Two 福利熊",plays:one.checkout?.plays?.slow||0,seconds:one.checkout?.seconds?.px||0},
 ];
 const favorite=listenChoices.slice().sort((a,b)=>b.plays-a.plays||b.seconds-a.seconds).find(item=>item.plays>0);
 const longest=listenChoices.slice().sort((a,b)=>b.seconds-a.seconds).find(item=>item.seconds>0);
 const rhythm=two.rhythm?.result;
 const habits=[
  ["家庭資產",(one.grandma?.attempts||0)+times(one.grandma)+Number(!!boss.settlement)],
  ["信任選擇",one.retirement?.attempts||Number(!!one.retirement?.answer)],
  ["全家",(one.checkout?.attempts||0)+times(one.checkout)],
  ["感情",(two.match?.pairs?.length||0)+Number(!!two.reading?.answer)+Number(!!two.gift?.answer)],
  ["財務",[boss.chair,boss.double,boss.ad,boss.settlement].filter(Boolean).length+(ledger.purchases||0)],
  ["Puzz",Object.values(story.scenes||{}).filter(scene=>scene.completed).length+(state.puzzClicks||0)],
  ["荒謬中文",(two.handwriting?.attempts||0)+(one.fill?.attempts||0)],
  ["來世",Number(!!two.rhythm)+Number(!!rhythm)+(one.retirement?.plays?.wood||0)],
  ["馬鈴薯",Number(!!boss.potato)],
 ].filter(([,count])=>count>0).sort((a,b)=>b[1]-a[1]).slice(0,5);
 const skills=[
  [boss.attack?.complete,"您成功掌握了一個英文字母"],
  [two.handwriting?.result,"您學會了一個不存在的漢字"],
  [one.checkout?.result,"您完成了一次便利商店教育訓練"],
  [story.completed,"您與一位電子生物建立了人際關係"],
  [one.grandma?.result,"您重新配置了家庭相關資產"],
  [rhythm?.taps,"您具備了敲擊木魚的基本能力"],
 ].filter(([present])=>present).map(([,line])=>line);
 const relationship=[
  "今年，您與一位電子生物建立了浪漫關係","您成功結束了一段尚未正式開始的感情",
  "您與本平台維持了良好的人際關係","您選擇以社群媒體的方式與Puzz保持聯繫",
 ][story.scenes?.[2]?.answer];
 const partner=two.match?.pairs?.find(([name])=>name==="您")?.[1];
 const facts=[
  [boss.potato?.outcome==="saved",`您用了 ${puzzifyNumber(boss.potato?.cost||0)} 顆寶石救了一顆馬鈴薯`],
  [boss.double?.sent,`您送出了 ${puzzifyNumber(boss.double?.sent||0)} 顆寶石`],
  [two.atmosphere,"您把本平台送上了大氣層"],
  [times(one.grandma),`您主動播放了 ${times(one.grandma)} 次祖母交易音訊`],
  [boss.attack?.peak,`您最高以每秒 ${puzzifyNumber(boss.attack?.peak||0)} 次的速度輸入 A`],
  [rhythm?.taps,`您在音遊裡敲了 ${rhythm?.taps} 次木魚`],
  [two.handwriting?.writingSeconds>0,`您花了 ${puzzifyNumber(two.handwriting?.writingSeconds||0)} 秒寫一個不存在的字`],
  [one.checkout?.plays?.slow,`您在全家教育訓練中聽了 ${puzzifyNumber(one.checkout?.seconds?.px||0)} 秒全聯音樂`],
  [two.reading?.result,`您花了 ${two.reading?.readingSeconds||0} 秒閱讀黃氏兄弟相關文章`],
  [boss.potato?.outcome==="fries","您的馬鈴薯已成功轉職為薯條"],
  [ledger.purchases,`您購買了 ${puzzifyNumber(ledger.purchases||0)} 件商店商品`],
  [story.completed,"您完成了三段 Puzz 對話"],
  [one.checkout?.result,"您完成了全家教育訓練"],
 ].filter(([present])=>present).map(([,line])=>line);
 const roundClock=ledger.historicalSeconds?"更新前的部分時間採用已保存的課程用時":null;
 const flash=[
  {kind:"cover",label:"PUZZIFY",title:"您的2026年度回顧",detail:["這一年，您在我們這裡留下了一些東西"]},
  {kind:"time",label:"年度使用時間",title:puzzifyDuration(time),counter:time,detail:["這段時間原本可以用來完成其他事情", "但您選擇了我們"],note:roundClock},
 ];
 if(favorite)flash.push({kind:"favorite",label:"您的年度最愛",title:`〈${favorite.title}〉`,counter:favorite.plays,detail:[`您今年主動播放了${favorite.plays}次`,favorite.title==="把你阿罵賣掉"?"您的祖母尚未對此發表意見":"我們保留了相關音訊紀錄"]});
 else if(longest)flash.push({kind:"favorite",label:"您接觸最久的內容",title:`〈${longest.title}〉`,detail:[`聆聽了 ${puzzifyNumber(longest.seconds)} 秒`]});
 if(habits.length)flash.push({kind:"ranking",label:"年度熱門內容",title:`TOP ${habits.length}`,rows:habits.map(([name,count])=>metric(name,count)),detail:["這些內容陪伴您度過了本年度相當重要的數分鐘"]});
 if(skills.length)flash.push({kind:"skills",label:"年度學習成果",title:"您學會了這些",detail:skills,note:"以上內容目前均無法用於正式履歷"});
 if(facts.length)flash.push({kind:"habits",label:"年度代表性行為",title:"我們有留下紀錄",detail:facts.slice(0,4)});
 if(relationship||partner)flash.push({kind:"love",label:"年度感情狀況",title:relationship||`您把自己與${partner}配成一組`,detail:relationship&&partner?[`配對題中，您選擇了${partner}`]:[],note:"本平台未取得任何婚姻相關資格"});
 flash.push({kind:"money",label:"年度財務報告",...puzzifyGrandmaFinances(state),rows:[metric("最高寶石餘額",ledger.peak??state.gems??0),metric("累積獲得寶石",ledger.earned||0),metric("商店支出",ledger.shop||0),metric("送給下一位玩家",boss.double?.sent||0),metric("馬鈴薯相關支出",boss.potato?.cost||0),["實際美元所得","$0"],["實際支付金額","$0"]],note:ledger.historical?"部分財務數字來自更新前可追溯的紀錄":null});
 if(rhythm)flash.push({kind:"special",label:"年度特殊紀錄",title:`累積功德 ${puzzifyNumber(rhythm.points||0)}`,rows:[metric("木魚敲擊",rhythm.taps||0),["音遊命中率",`${rhythm.accuracy||0}%`]],detail:[rhythm.win?"來世安排：地獄入場資格已取消":"來世安排：地獄入場資格已確認"]});
 else if(one.retirement?.plays?.wood)flash.push({kind:"special",label:"年度特殊紀錄",title:"來源不明的木魚聲",detail:["您曾觸發來源不明的木魚聲", "我們尚未對此進行進一步研究"]});
 else if(two.reading?.result)flash.push({kind:"special",label:"年度特殊紀錄",title:"年度閱讀時間",detail:[`您在黃氏兄弟相關文章停留了 ${two.reading.readingSeconds||0} 秒`]});
 flash.push(
  {kind:"aura",label:"年度氣場",title:person.aura,detail:[`您帶著${person.aura.replace(" × ","和")}進入了本次年度回顧`]},
  {kind:"genre",label:"年度曲風",title:person.genre,detail:["本平台依照您在遊戲中的選擇，將您分到這個曲風"]},
  {kind:"single",label:"年度單曲",title:person.song,detail:[person.artist, "Puzzify 2026 選輯"]},
  {kind:"person",label:"您的年度人格",title:person.name,detail:[person.keywords,person.description,person.remark],rows:puzzifyDimensions.map((name,i)=>metric(name,scores[i])),note:puzzifyDisclaimer},
  {kind:"matches",label:"年度人格配對",title:"合拍與不合拍",rows:[["最合拍",puzzifyPeople[person.with].name],["最不合拍",puzzifyPeople[person.against].name]],detail:puzzifyPairReasons[winner],note:"本配對為遊戲設定"},
 );
 return {time,scores,unitScores,winner,name:playerName(state),facts:facts.slice(0,3),cards:flash,favorite:favorite?.title||null};
}
