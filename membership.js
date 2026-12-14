function membershipPlans(state){
 const flags=sideFlags(state);
 return [
  {id:"free",name:"Doulingo Free",price:"免費",line:"適合暫時不希望與本平台建立財務關係的使用者",features:["一般課程內容","有限程度的關心","一般大小的 Puzz","基本的人際關係","正常的學習體驗"]},
  {id:"super",name:"SUPER Doulingo",price:"NT$670／月",line:"您值得更好的學習體驗",features:["無限愛心","增加 Puzz 對您的友善程度","每天獲得一次被原諒的機會",...(flags.unitThree?["減少約 15% 的情緒勒索"]:[]),"優先取得系統的反省結果","享有較高解析度的 Puzz","提供一份全職工作"]},
  {id:"max",name:"Doulingo MAX",price:"NT$6,700／月",line:"成為一位更高級的使用者",features:["SUPER Doulingo 全部功能","無限相關紀錄",...(flags.unitThree?["解鎖 Puzz 的眼睛高光"]:[]),...(flags.atmosphere?["享有大氣層往返交通服務"]:[]),"每天獲得三次完整的私人空間","可以向 Puzz 提出問題","Puzz 不一定回答"]},
  ...(flags.finale?[{id:"grandma",name:"Doulingo GRANDMA",price:"NT$1,000,000／年",line:"成為本平台最具有經濟實力的人",features:["您將成為 Puzz 的祖母","優先領取其他使用者的一百萬美元","永久保留排行榜第一名","不需要再完成任何教育訓練","成為本平台的相關部門","享有所有 Puzz 會員的尊重"]}]:[]),
 ];
}

function renderMembership(root,state,{mascot,exit,attempt,failure}){
 const plans=membershipPlans(state);
 const links=[
  ["觀看《MBTI生存指南》","兩集影片都可以免費觀看。",episodeTwo,"觀看第二集"],
  ["與 Puzz 保持聯繫","Puzz 目前主要在 Instagram 活動。","https://www.instagram.com/mbti_survivalguide/","前往 Instagram"],
  ["協助本平台進行產品研發","有想看的迷因、題目或遊戲機制，歡迎提供給我們。",puzzifyFormURL,"提供我的點子"],
 ];
 const shell=body=>{
  root.innerHTML=`<section class="membership"><div class="membership-wrap"><header class="member-nav"><strong>Doulingo</strong><button type="button" data-member-close aria-label="關閉會員頁">×</button></header>${body}</div></section>`;
  root.querySelectorAll("[data-member-close]").forEach(button=>button.onclick=exit);
 };
 function supporter(){
  shell(`<div class="member-support"><p class="member-caption">Doulingo SUPPORTER · NT$0</p><h1>其實您不需要花錢支持我們</h1><div class="member-links">${links.map(([title,sub,href,label])=>`<article><h2>${title}</h2><p>${sub}</p><a href="${href}" target="_blank" rel="noopener noreferrer">${label} ↗</a></article>`).join("")}</div><button type="button" class="member-action" data-member-close>繼續免費使用</button></div>`);
  root.querySelector(".member-action").focus({preventScroll:true});
 }
 function checkout(plan){
  shell(`<section class="member-checkout"><a class="member-back" href="#super">← 返回方案</a><h1>結帳</h1><div class="member-receipt"><p>${plan.name}</p><strong>${plan.price}</strong></div><div class="member-wallet"><span class="member-card-chip" aria-hidden="true"></span><span>預設付款方式</span><span aria-hidden="true">••••</span></div><button class="member-action" type="button" id="member-pay">確認付款</button><div id="member-payment-note" role="status"></div></section>`);
  root.querySelector(".member-back").onclick=event=>{event.preventDefault();catalog()};
  root.querySelector("#member-pay").onclick=event=>{
   const button=event.currentTarget;
   button.disabled=true;button.textContent="處理付款中";
   attempt(plan.id);
   setTimeout(()=>{
    if(!button.isConnected)return;
    failure();
    button.remove();
    root.querySelector("#member-payment-note").innerHTML='<div class="member-payment-error"><strong>付款失敗</strong><p>我們找到了您想付的錢。現在還在找我們自己的收款帳戶。</p></div><button class="member-action" id="member-supporter" type="button">查看免費支持方式</button>';
    root.querySelector("#member-supporter").onclick=supporter;
   },850);
  };
 }
 function catalog(){
  const order=[...plans.slice(1),plans[0]];
  shell(`<div class="member-intro"><div class="member-hero-art">${mascot("happy")}</div><h1>學到超出預期</h1><p>選擇您的 Doulingo 會員方案</p></div><div class="member-plans">${order.map(plan=>`<article class="member-plan member-${plan.id}"><h2>${plan.name}</h2><p class="member-price">${plan.price}</p><p>${plan.line}</p><ul>${plan.features.map(text=>`<li>${text}</li>`).join("")}</ul><button type="button" class="member-action" data-plan="${plan.id}">${plan.id==="free"?"繼續免費使用":"訂閱"}</button></article>`).join("")}</div><button type="button" class="member-support-link" id="open-supporter">查看免費支持方式</button>`);
  root.querySelector("#open-supporter").onclick=supporter;
  root.querySelectorAll("[data-plan]").forEach(button=>button.onclick=()=>{
   const plan=plans.find(item=>item.id===button.dataset.plan);
   if(plan.id==="free")exit();
   else checkout(plan);
  });
 }
 catalog();
}

const additionalAchievements=[
 ["firstAnswer","初級大人","完成第一道題目",s=>!!s.dq?.correct||s.done>0],
 ["familyTrade","家庭企業家","您重新配置了家庭相關資產",s=>s.unitOne?.grandma?.answer?.slice(s.unitOne.grandma.answer.indexOf("把")+1).includes("祖母"),true],
 ["tradingCat","貓有問題","這隻貓具備一定程度的商業能力",s=>s.unitOne?.grandma?.answer?.[0]==="貓"||s.unitOne?.grandma?.answer?.[0]==="我的"&&s.unitOne?.grandma?.answer?.[1]==="貓",true],
 ["grave","沉默的信任","您選擇相信一座墓碑",s=>choseGrave(s.unitOne?.retirement?.answer),true],
 ["firstWorker","初級勞工","您已具備部分勞動能力",s=>!!s.unitOne?.checkout?.result,true],
 ["checkoutPerfect","全家就是你家","一次完成收銀排列",s=>!!s.unitOne?.checkout?.result?.firstCorrect,true],
 ["intern","無薪實習","本次薪資為 0 元",s=>s.done>=5,true],
 ["culture","很有文化","您學會了一個不存在的字",s=>!!s.unitTwo?.handwriting?.result,true],
 ["fastReader","閱讀天才","文章播放完畢後五秒內作答",s=>!!s.unitTwo?.reading?.result&&(s.unitTwo.reading.decisionSeconds??s.unitTwo.reading.readingSeconds)<=5,true],
 ["medal","獎牌研究員","您具有部分獎牌知識",s=>s.unitTwo?.reading?.answer==="紀念頻道的成長",true],
 ["christmas","聖誕節","您成功獲得了一個節日",s=>s.chest?.claimed&&s.chest.reward==="christmas",true],
 ["loved","被愛的人","作者向您提供了一份愛",s=>s.chest?.claimed&&s.chest.reward==="love",true],
 ["blessing","不具宗教效力","您已獲得非正式祝福",s=>s.unitTwo?.rhythm?.result?.win===true,true],
 ["hellVIP","地獄 VIP","本平台不負責交通接送",s=>s.unitTwo?.rhythm?.result?.win===false,true],
 ["rejected","旮旯給木裡不是這樣的","您偏離了原始劇情",s=>s.unitThree?.scenes?.[2]?.answer===1,true],
 ["humanCare","人間尚有溫情","您成功幫助了一顆蔬菜",s=>s.finale?.potato?.outcome==="saved",true],
 ["friesFan","薯條愛好者","馬鈴薯已成功轉職",s=>s.finale?.potato?.outcome==="fries",true],
 ["casinoGuest","優質會員","您曾經距離百萬美元非常接近",s=>!!s.finale?.ad?.entered,true],
 ["careful","戒慎恐懼","您保留了自己的相關資產",s=>!!s.finale?.ad?.declined,true],
 ["jumped","一個大跳","現場氣氛已獲得重新評估",s=>s.puzzClicks>=10&&!s.recap?.completed,true],
 ["subscriptionClick","課金祖母","感謝您對本平台財務的關注",s=>!!s.membershipAttempts,true],
 ["fivePlays","您被硬控了","重播同一音訊五次",s=>Object.entries(s.unitOne||{}).some(([id,q])=>{
  const plays=q?.plays||{};
  return id==="grandma"?(plays.normal||0)+(plays.slow||0)>=5:Object.values(plays).some(count=>count>=5);
 }),true],
 ["courseAll","活網人資格證明","您已具備部分網路生活能力",s=>!!s.finale?.completed,true],
 ["wrappedAll","期末奇蹟","您成功完成本平台的相關活動",s=>!!s.recap?.completed,true],
 ["reborn","重生歸來","您獲得了一次重新開始的機會",s=>!!s.retakeVariant,true],
 ["continued","成功按下繼續","第一次從答題回饋繼續",s=>!!s.flags?.continued||s.done>0,true],
 ["visitor","使用者","第一次進入首頁",s=>!!s.flags?.visit,true],
 ["online","您仍然在線上","持續遊玩五分鐘",s=>(s.recapLedger?.activeMs||0)>=300000,true],
 ["noSettings","沒有任何問題","打開設定頁後沒有更改任何設定",s=>!!s.flags?.noSettings,true],
 ["bankrupt","一無所有","寶石餘額由正數歸零",s=>s.gems===0&&(s.recapLedger?.balance>0||s.finale?.double?.sent>0||s.finale?.potato?.cost>0),true],
];

function updateAdditionalAchievements(state){
 for(const [id,,,earned] of additionalAchievements){
  if(!state.achievements?.[id]&&earned(state)){
   state.achievements??={};state.achievements[id]=true;
  }
 }
}
