function sideFlags(s){
 const one=s.unitOne||{},two=s.unitTwo||{},final=s.finale||{};
 return {
  unitOne:s.done>=5,unitTwo:s.done>=9,unitThree:s.done>=13||!!s.unitThree?.completed,finale:!!final.completed,
  retirement:!!(one.retirement?.encountered||one.retirement?.answer),grandma:!!one.grandma?.result,checkout:!!one.checkout?.result,
  writing:!!two.handwriting?.result,matching:!!two.match?.result,reading:!!two.reading?.result,gift:!!two.gift?.result,
  atmosphere:!!two.atmosphere,rhythm:!!(two.rhythm?.taken||two.rhythm?.result),
  startedFinale:!!final.started,double:!!final.double,potato:!!final.potato,
 };
}

const defaultPlayerNames=["Puzz天崩開局穿越整頓情勒仔多鄰國","Puzz重生歸來覺醒滿級系統整頓教育界","Puzz天崩開局穿越成為豪門棄犬","Puzz穿越貴族學院整頓惡毒情勒仔","Puzz重生之真少爺歸來整頓冒牌吉祥物","Puzz天崩開局覺醒讀心術全員惡人","Puzz穿越異世界靠滿級功德逆天改命","Puzz重生歸來手撕反派管家奪回億萬家產","Puzz天崩開局慘遭退婚覺醒戀愛系統","Puzz穿越豪門整頓偏心父母與惡毒假少爺","Puzz天崩開局被逐出豪門後全家火葬場","Puzz重生之霸凌我的人全部跪求原諒","Puzz天崩開局穿越整頓全家便利商店","Puzz重生歸來覺醒百萬美金返利系統"];
const playerName=s=>s.name||s.generatedName?.replace("惡毒祖母","反派管家")||"人格學習者";

function profileRecords(s){
 const flags=sideFlags(s),one=s.unitOne||{},boss=s.finale||{},ledger=s.recapLedger||{};
 const merit=s.unitTwo?.rhythm?.result;
 const complete=[flags.unitOne,flags.unitTwo,flags.unitThree,flags.finale].filter(Boolean).length;
 const relation=flags.unitThree?["與一位電子生物交往中","已完成一段感情","目前維持良好的人際關係","社群媒體上的關係"][s.unitThree?.scenes?.[2]?.answer]:null;
 const object=one.grandma?.answer?.slice(one.grandma.answer.indexOf("把")+1);
 const status=boss.settlement?.asset==="grandma"?"已從邪惡黑貓手中購回自己":boss.settlement?.asset==="cat"?"已完成相關資產配置":boss.settlement?"已領取期末獎金":object?.includes("祖母")?"家庭資產目前仍在交易中":object?.includes("貓")?"完成一筆與貓有關的交易":null;
 return {relation,rows:[
  ["完成單元",`${complete} / 4`],
  ["累積學習時間",puzzifyDuration((ledger.activeMs||0)/1000+(ledger.historicalSeconds||0))],
  ["職業",flags.checkout?one.checkout?.result?.firstCorrect?"完成教育訓練，尚未領取薪資":"便利商店儲備員工":"尚未進入勞動市場"],
  ["學歷",["尚未接受本平台教育","具備部分勞動能力","具有不明程度的中文能力","進階人際關係修業完成","PUZZ 大學肄業"][complete],"education"],
  ...(relation?[["感情狀況",relation,"view-relationship"]]:[]),
  ...(status?[["祖母狀況",status]]:[]),
  ...(merit?[["累積功德",puzzifyNumber(merit.points||0)]]:[]),
  ...(boss.potato?[["馬鈴薯狀況",boss.potato.outcome==="saved"?"已拯救":"已轉職"]]:[]),
  ...(boss.chair?[["最高資產",`${puzzifyNumber(ledger.peak||0)} 顆寶石`]]:[]),
  ...(boss.settlement?[["實際美元所得",`US$${boss.settlement.receivedDollars||0}`]]:[]),
 ]};
}

const sideKeepsakes={
 literacy:["識字能力", "您學會了一個不存在的漢字"],
 labor:["勞動能力", "本收藏品可證明您具有部分勞動能力"],
 bond:["一段感情", "本平台已將這段感情列入相關紀錄"],
 reflection:["一次完整的反省", "相關問題將於下次反省時一併處理"],
};

const missionDefinitions=[
 ["unit","一日之計在於上課","完成一個單元",1,"target"],
 ["xp","小有成就","獲得 50 XP",50,"bolt"],
 ["meme","活網人士","選擇三次迷因答案",3,"bolt"],
 ["puzz","今日份的關心","點擊 Puzz 三次",3,"prof"],
 ["buy","很便，很划","在商店購買一項商品",1,"gem"],
 ["listen","我們有在聽","主動播放三次聽力音訊",3,"sound"],
 ["lesson","有始有終","完成一次課程",1,"target"],
 ["correct","初級大人","通過三道題目",3,"target"],
 ["grandma","家庭資產重新配置","完成祖母聽力題",1,"sound","grandma"],
 ["checkout","具備勞動能力","完成全家聽力排列",1,"bolt","checkout","labor"],
 ["checkoutCareful","超商儲備幹部","聽完一次門市音訊後完成收銀題",1,"target","checkout"],
 ["exit","不上這個破課了","離開一次未完成的課程",1,"clock","unitOne"],
 ["resume","莫忘初衷","重新進入今天離開的課程",1,"target","unitOne"],
 ["noHint","從從容容游刃有餘","完成一次課程且未使用提示",1,"clock","unitOne"],
 ["grave","沉默的信任","在圖片題選擇墓碑",1,"target","retirement"],
 ["writing","建議手臂加強","完成手寫題",1,"target","writing"],
 ["literacy","具備基本識字能力","寫下一筆並完成手寫題",1,"target","writing","literacy"],
 ["matching","一段健康的人際關係","完成配對題",1,"heart","matching"],
 ["atmosphere","大氣層居民","觸發大氣層事件",1,"prof","atmosphere"],
 ["giftBuy","聖誕採購","在商店購買交換禮物",1,"gem","gift"],
 ["reading","閱讀理解","完成黃氏兄弟閱讀題",1,"target","reading"],
 ["handNote","我們也不是中文系的","在手寫題觸發一次書寫評語",1,"sound","writing"],
 ["rhythm","今日來世規劃","完成一次木魚音遊",1,"bolt","rhythm"],
 ["meritHits","有敲有保庇","在木魚音遊有效命中十拍",10,"target","rhythm"],
 ["meritPass","緊急補救措施","通過木魚音遊",1,"bolt","rhythm"],
 ["meritFail","單程旅行","取得地獄入場資格",1,"fire","rhythm"],
 ["story","電子人際關係","完成 GALGAME 單元",1,"heart","unitThree","bond"],
 ["storyAgain","質疑、理解、成為","重玩一關病嬌篇",1,"target","unitThree"],
 ["bondView","一段不必要的感情","查看個人檔案的感情狀況",1,"heart","unitThree"],
 ["buyLove","愛是可以購買的嗎","購買 Puzz 的愛",1,"gem","unitTwo"],
 ["storyPuzz","您還在啊","通關病嬌篇後點擊 Puzz",1,"prof","unitThree"],
 ["rich","人均百萬富翁","曾持有十萬顆以上寶石",1,"gem","startedFinale"],
 ["gems","財務方面的問題","查看寶石餘額",1,"gem","startedFinale"],
 ["declined","基本金融素養","拒絕虛構的百萬美元廣告",1,"gem","finale"],
 ["savedPotato","馬鈴薯保育計畫","成功拯救一顆馬鈴薯",1,"heart","potato"],
 ["attack","英文系高材生","完成 A 字母挑戰",1,"bolt","finale"],
 ["superView","高級會員","查看一次會員方案",1,"crown","startedFinale"],
 ["finished","今日工作已完成","完成全部課程",1,"target","finale","reflection"],
];
const danceMission=["dance","讓 Puzz 大跳","在學習路徑連點 Puzz，讓牠大跳一次",1,"prof"];

function dailyMissions(s){
 const flags=sideFlags(s),once=["rhythm","meritHits","meritPass","meritFail","rich","declined","savedPotato","attack","finished"];
 const count=id=>id==="xp"?s.xpDay:id==="lesson"?s.lessDay:s.dq[id]||0;
 const available=missionDefinitions.filter(([id,,,,,gate])=>(!gate||flags[gate])&&(!once.includes(id)||count(id)));
 const hash=id=>Array.from(`${s.day}/${id}`).reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);
 const ranked=available.slice().sort((a,b)=>hash(a[0])-hash(b[0]));
 if(!Array.isArray(s.dq.missions)||s.dq.missions.length!==3||s.dq.missions.some(id=>!available.some(task=>task[0]===id))){
  const core=ranked.filter(task=>!task[5]);
  const featured=ranked.find(task=>task[5]);
  s.dq.missions=[core[0][0],core[1][0],(featured||core[2])[0]];
 }else if(!s.dq.featuredMission){
  const featured=ranked.find(([id,,,,,gate])=>gate&&count(id)>0&&!s.dq.missions.includes(id));
  const slot=s.dq.missions.findLastIndex(id=>!count(id)&&!s.claimed.includes(id));
  if(featured&&slot>=0){s.dq.missions.splice(slot,1,featured[0]);s.dq.featuredMission=true}
 }
 const selected=s.dq.missions.map(id=>available.find(task=>task[0]===id)).filter(Boolean);
 return [...selected,danceMission].map(([id,title,detail,max,icon,,reward])=>({
  id,title,detail,max,icon,reward,count:count(id),
 }));
}

const sideLeagues=[
 ["銅牌聯賽","#c17b4e","#77412b"],["鐵牌聯賽","#a8b4c4","#637085"],["紙板聯賽","#d7a76d","#92633d"],
 ["高麗菜聯賽","#82be68","#3f7e4e"],["馬鈴薯聯賽","#d2a244","#936320"],["大氣層聯賽","#a589df","#6751a1"],["聖誕聯賽","#f0ad46","#b56836"],
];

function sideLeague(s){
 const flags=sideFlags(s);
 if(flags.finale)return 6;
 if(flags.atmosphere&&s.xp>=95)return 5;
 if(flags.potato&&s.xp>=95)return 4;
 if(flags.unitTwo&&s.xp>=80)return 3;
 return s.xp>=70?2:s.xp>=28?1:0;
}

const basicNPCs=[
 ["九天玄女唯一指定帳號",999999,"這位使用者通常在八百英呎以上完成每日任務"],
 ["大巨蛋下水道搖滾區第一排",88888,"這位使用者看不到舞台，聽力題目前全對"],
 ["秦始皇本人暫時無法匯款",52000,"這位使用者的匯款已在審核中等了兩千多年"],
 ["水島太太的私人寶可夢圖鑑",808,"這位使用者習慣先把新同學登錄到圖鑑再打招呼"],
 ["Bombardiro Crocodilo",347,"這位使用者偏好在空中上課，降落後才查看錯題"],
 ["英雄可以受委屈但不能扣XP",290,"這位使用者已原諒所有人，正在申訴少掉的三點經驗值"],
 ["莫忘初衷但忘記繳貸款",240,"這位使用者記得上課的理由，忘了這個月的繳款日"],
 ["800英呎準備降肉",181,"這位使用者已申請降落，平台只收到一份肉品訂單"],
 ["不在馬路上我在打工啦",158,"這位使用者會趁輪班空檔上課，目前仍在打卡中"],
 ["晚安瑪卡巴卡早安人礦",130,"這位使用者的晚安提醒比上班鬧鐘晚了四個小時"],
 ["我是竟然人請居然人自重",112,"這位使用者已就竟然與居然的用法送出三次更正"],
 ["芋頭壽司YBSG",97,"這位使用者尚未公開食用心得，已先下單第二份"],
 ["你這XP太假了",83,"這位使用者要求本平台出示每一點經驗值的收據"],
 ["鮭魚改名次數已用完",70,"這位使用者正在等待下一次免費改名活動"],
 ["Queen Never Cry但會掉排名",59,"這位使用者沒有哭，今天已經刷新排行榜十四次"],
 ["丼手丼腳法律事務所",45,"這位使用者白天處理案件，中午只接受丼飯相關諮詢"],
 ["初級大人報稅請找媽媽",30,"這位使用者已完成入門課程，報稅帳號仍由媽媽保管"],
 ["一隻情緒穩定的哥布林",19,"這位使用者連續三次答錯，目前仍能好好說話"],
 ["留友看我再ven一次",9,"這位使用者表示最後一次練習通常會再重來兩次"],
 ["我只是個沒有連續學習紀錄的Chill Guy",0,"這位使用者偶爾登入看看，暫時沒有要開始連勝"],
];
const specialNPCs=[
 ["checkout","全家資深員工",174,"這位使用者可以閉著眼睛結帳，但不建議在尖峰時段嘗試"],
 ["grandma","正在找回罐罐的貓",136,"這位使用者近期進行了一筆家庭相關交易"],
 ["retirement","西裝信任觀察員",76,"這位使用者打算先看完圖片，再決定該相信誰"],
 ["atmosphere","大氣層居民",144,"這位使用者目前在大氣層上課，訊號比地面穩定"],
 ["writing","不存在的漢字",59,"這位使用者的姓名仍無法在字典上找到，本平台正在幫忙查詢"],
 ["gift","正在處理交換禮物的人",84,"這位使用者已交出禮物，尚未得知注音謎底"],
 ["unitThree","Puzz 前任",195,"這位使用者已把 Puzz 靜音，仍偶爾回來查看成績"],
 ["unitThree","已經追蹤的人",117,"這位使用者很早就追蹤了本平台，但演算法仍未推播影片"],
 ["unitThree","一位電子生物",222,"這位使用者通常在充電時上課，電量不足會先離線"],
 ["unitTwo","Puzz 官方帳號",255,"本平台員工參與了本平台的排名活動。我們正在反省公平性的相關問題"],
 ["potato","不願透露姓名的馬鈴薯",231,"這位使用者不具備手部構造，其操作方式目前仍在調查中"],
 ["double","下一位玩家",72,"我們終於找到他了"],
 ["finale","優質會員",289,"這位使用者已收到會員專屬推薦，正在尋找關閉推薦的設定"],
 ["finale","正在排隊領獎的人",1000000,"這位使用者正在確認自己是否真的中獎"],
];

function sideBoard(s){
 const flags=sideFlags(s),tier=sideLeague(s),colors=["#24aaee","#76c831","#ad72eb","#ffa631","#f45b61","#2cbcad","#f7ca34"];
 const roster=basicNPCs.map(([name,xp,message])=>[name,xp>10000?xp:Math.round(xp*(1+tier*.13)),message]);
 for(const [gate,name,xp,message] of specialNPCs){
  if(flags[gate])roster.push([name,xp,name==="下一位玩家"&&s.finale.double.choice==="doubled"?`${message}，但您的獎金目前仍由本平台保管`:message]);
 }
 if(flags.finale)roster.at(-1)[1]=Math.max(s.xp+1,1000000);
 return [...roster.map(([name,xp,message],i)=>({name,xp,message,color:colors[i%colors.length]})),{name:playerName(s),xp:s.xp,me:true,color:"#c5ecff"}]
  .sort((a,b)=>b.xp-a.xp||Number(!!b.me)-Number(!!a.me));
}

const sideCatalog=[
 ["生活百貨區", "flower", "#405960", [
  ["fakeBackdrop","一個假的背景",299,"隨機一款，可套用到學習路徑。附贈一個水桶"],
  ["freeMerch","一個免費商品",50,"商品免費，另收50顆寶石處理費"],
  ["atmosphereBag","氣氛",100,"淨重200公克，開封後請盡速使用","您目前擁有一袋氣氛"],
  ["taroSushi","芋頭壽司",67,"YBSG"],
  ["airBag","一袋空氣",30,"原產地：室外"],
 ]],
 ["交通與旅遊區", "coupon", "#406781", [
  ["stadiumTicket","大巨蛋下水道門票",3800,"視線受阻，聽力不受影響"],
  ["landingPermit","九天玄女降落許可證",800,"適用高度800英呎至地面"],
  ["gogoroDraw","Gogoro抽獎資格",500,"本平台目前沒有Gogoro","您已成功取得抽取不存在的Gogoro的資格"],
  ["seatPermit","上車資格",217,"不包含車輛及目的地","我們來接您了唷"],
  ["monkeyInstallment","山道猴分期付款方案",0,"免費申辦，後續費用另計"],
 ]],
 ["學習與職涯發展區", "cert", "#566634", [
  ["fullTime","一份全職工作",0,"購買後需要自行上班","恭喜您成功就業，請自行尋找雇主"],
  ["purpose","初衷",250,"請勿遺忘"],
  ["adultGuide","高級大人使用說明書",888,"適用於尚未成為高級大人的成年人"],
  ["gradeB","ㄅ級分證書",100,"目前沒有其他教育機構承認"],
  ["workingBrain","一顆正常運作的大腦",6700,"不含知識，需自行學習"],
 ]],
 ["精神與情緒保健區", "stk", "#765377", [
  ["memoryBall","一顆金色記憶球",520,"內含一段重要的回憶","您想起了剛才購買這顆記憶球的事情"],
  ["moodValue","一份情緒價值",100,"保存期限約三秒","您是一位很棒的使用者"],
  ["review","一次完整的反省",50,"不包含實際改善"],
  ["defenseShield","防破防護盾",999,"不保護任何實體器官"],
  ["chillProof","Chill Guy認證",200,"取得後您可以繼續不在乎任何事情"],
 ]],
 ["感情用品區", "cards", "#a05578", [
  ["puzzLove","Puzz 的愛",0,"本商品長期供過於求","您可以購買更多，我們還有庫存","unitTwo"],
  ["space","一點私人空間",10,"約占螢幕面積的3%","Puzz 已移動到比較旁邊的地方","unitTwo"],
  ["marriage","電子結婚證書",1314,"不具有法律效力",null,"unitThree"],
  ["eyeShine","Puzz 的眼睛高光",50,"購買後眼神會比較正常",null,"unitThree"],
  ["healthyRelation","一段健康的人際關係",999,"需自行尋找另一位使用者","目前缺少另一位當事人","unitTwo"],
 ]],
 ["宗教與來世用品區", "alarm", "#594781", [
  ["woodFish","電子木魚",888,"不保證改善您的來世",null,"rhythm"],
  ["woodStick","木魚棒",67,"木魚需另外購買",null,"rhythm"],
  ["heaven","天堂入場券",999,"尚未與天堂方面確認","本平台不是天堂的官方售票代理商","rhythm"],
  ["hell","地獄單程車票",0,"不包含回程",null,"rhythm"],
  ["nextLife","下輩子",10000,"預計於本輩子結束後出貨","您的訂單已成立，目前尚無法提供確切的到貨日期","rhythm"],
 ]],
 ["金融理財區", "cert", "#776025", [
  ["million","一百萬美元",999999,"僅供觀看，無法兌換","請問您是不是為了買這個，回去重玩了很多次？作者表示非常感激","finale"],
  ["loss","虧損",100,"付款後立即生效","您已成功獲得虧損","finale"],
  ["zero","0元",67,"您將獲得0元",null,"finale"],
  ["qinGold","秦始皇的黃金",5000,"目前尚未解封","秦始皇目前仍在處理相關手續","finale"],
  ["freeFinance","財富自由",999999999,"適合已經財富自由的使用者","您到底回去重玩了幾次才買得起這個？作者感激到不知道該說什麼","finale"],
 ]],
 ["課程紀念品", "dict", "#4f7169", [
  ["retirePlan","祖父退休計畫",150,"退休生活的相關規劃",null,"retirement"],
  ["scanner","收銀掃描器",120,"熟練的員工會掃兩次",null,"checkout"],
  ["madeUpDict","不存在的漢字字典",214,"全書收錄一個字",null,"writing"],
  ["skyTicket","大氣層機票",365,"去程由情緒提供動力",null,"atmosphere"],
  ["seasonWheel","霍金輪椅",99,"依照交換禮物願望清單準備",null,"gift"],
  ["potatoMerch","馬鈴薯保育包",12,"只裝一顆馬鈴薯",null,"potato"],
 ]],
];
