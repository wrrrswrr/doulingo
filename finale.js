const finaleCollections={
  potato:{title:"馬鈴薯 ×1",summary:"一顆市值約12元的馬鈴薯",image:"potato.webp"},
  fries:{title:"薯條 ×1",summary:"這顆馬鈴薯已成功轉職",image:"fries.webp"},
};

const finaleAchievements={
  finaleRich:["百萬富翁體驗版","曾經持有十萬顆以上寶石"],
  finaleDoubled:["下一位玩家在哪裡","選擇雙倍並交給下一位玩家"],
  finaleSavedPotato:["馬鈴薯保育計畫","成功拯救馬鈴薯"],
  finaleLetter:["英文系高材生","您成功掌握了英文字母A"],
  finaleGangnam:["韓國文化大使","觸發江南Style"],
  finaleDeclined:["基本金融素養","拒絕虛構百萬美元廣告"],
};

function mountFinale(root,{run,balance,changeBalance,save,unlock,collect,wasRhythmPlayed,grandmaAnswer,mascot,gem,muted,musicMuted,practice,exit,finish,primeRecap,battleSound,challengeMusic=()=>{},effects,event}) {
  const path="assets/finale/", reduced=motionReduced();
  const timers=new Set(),sounds=new Set();
  const number=value=>Number(value).toLocaleString("zh-TW");
  let removeKeys=()=>{}, frame=0;

  function later(callback,ms) {
    const id=setTimeout(()=>{timers.delete(id);callback()},ms);
    timers.add(id);
    return id;
  }

  function cleanup() {
    for(const timer of timers)clearTimeout(timer);
    timers.clear();
    for(const audio of sounds)audio.pause();
    sounds.clear();
    cancelAnimationFrame(frame);
    removeKeys();
    removeKeys=()=>{};
    battleSound(false);
  }

  function sound(file,volume=.56,loop=false) {
    const audio=new Audio(path+file);
    audio.volume=volume;
    audio.muted=muted;
    audio.loop=loop;
    sounds.add(audio);
    audio.addEventListener("ended",()=>sounds.delete(audio),{once:true});
    audio.play().catch(()=>sounds.delete(audio));
    return audio;
  }

  function taps(choices,area=root) {
    for(const [i,button] of area.querySelectorAll("[data-finale-action]").entries()){
      button.onclick=()=>{if(button.isConnected)choices[i][1]()};
    }
  }

  let typingEnd=0;
  function dialogue(lines,spoken,frying) {
    let elapsed=115;
    const pace=Math.min(38,2250/lines.join("").length);
    return lines.map((line,index)=>{
      const transformed=line===finaleCollections.fries.summary;
      const kind=transformed?"finale-fries-line":/[！!]/u.test(line)?"finale-excited":"";
      if(frying&&index===2)elapsed=Math.max(elapsed,1240);
      const text=spoken&&!reduced?copyChunks(systemCopy(line)).map(chunk=>{
        const letters=[...chunk].map(char=>{
          const at=Math.round(elapsed);
          elapsed+=char.match(/[！!？?]/u)?155:char.match(/[，、]/u)?91:pace;
          return /\s/u.test(char)?char:`<span class="finale-letter" style="--letter-at:${at}ms">${escapeGameCopy(char)}</span>`;
        }).join("");
        return chunk.length>1?`<span class="keep-together">${letters}</span>`:letters;
      }).join("<wbr>"):balancedCopy(line);
      elapsed+=132;
      if(spoken&&!reduced)typingEnd=elapsed+160;
      return `<p class="${kind}" style="--line-index:${index}">${text}</p>`;
    }).join("");
  }

  function show({title,lines=[],choices=[],theme="finale-show",visual="",extra="",small="",back=true,frying=false}) {
    cleanup();
    typingEnd=0;
    // 野獸先生挑戰（椅子、翻倍、馬鈴薯）期間持續播放挑戰 BGM
    challengeMusic(!!run.started&&run.step<=2);
    const hud=back?`<header class="finale-top"><button type="button" class="finale-exit" aria-label="返回學習路徑">×</button><div class="finale-stage-track" aria-hidden="true"><i style="width:${100*run.step/6}%"></i></div><span class="finale-balance">${gem}${number(balance())}</span></header>`:"";
    const heading=`<h1>${balancedCopy(title)}</h1>${visual}`;
    const feature=theme.startsWith("finale-show")?`<div class="finale-feature">${heading}</div>`:heading;
    const copy=lines.length?`<div class="finale-copy">${dialogue(lines,theme.startsWith("finale-show"),frying)}</div>`:"";
    root.innerHTML=`<section class="finale-panel ${theme}" aria-label="${title}">${hud}<div class="finale-inner">${small?`<p class="finale-label">${small}</p>`:""}${feature}${copy}${extra}</div>${choices.length?`<div class="finale-actions">${choices.map(([label],i)=>`<button type="button" data-finale-action class="${i===0?"finale-main-action":""}">${balancedCopy(label)}</button>`).join("")}</div>`:""}</section>`;
    const backButton=root.querySelector(".finale-exit");
    if(backButton)backButton.onclick=exit;
    taps(choices);
    // 字還在一個一個跑出來時鎖住按鈕，跑完才能按
    if(typingEnd){
      const buttons=[...root.querySelectorAll("[data-finale-action]")];
      buttons.forEach(button=>button.disabled=true);
      later(()=>buttons.forEach(button=>{if(button.isConnected)button.disabled=false}),typingEnd);
    }
    root.scrollTop=0;
    root.querySelector("h1").setAttribute("tabindex","-1");
    root.querySelector("h1").focus({preventScroll:true});
  }

  function advance() {
    run.step++;
    save();
    steps[run.step]();
  }

  const chairLabels=["第一張","第六十七張","最後一張","霍金的那張"];
  const chairReactions=[
    ["天啊吉米，這個夥計甚至沒有看剩下的九十九張椅子！","噢！我喜歡這個傢伙！"],
    ["神聖的大便！他選擇了第六十七張椅子！","吉米，為什麼每個人都在尖叫？"],
    ["天啊吉米，他直接走到了房間的另一端！","這個瘋狂的混蛋跳過了整整九十九張椅子！"],
    ["噢！該死！吉米，這甚至不是我們放在這裡的椅子！"],
  ];
  function gemRain() {
    return `<div class="finale-gem-rain" aria-hidden="true">${Array.from({length:20},(_,i)=>`<span style="--x:${i*37%100}%;--wait:${i*.048}s;--tilt:${i%2?55:-55}deg">${gem}</span>`).join("")}</div>`;
  }
  function chair() {
    if(run.chair){chairReward(false);return}
    show({title:"一百張椅子",theme:"finale-show finale-host",
      lines:["一百張椅子，只能帶走一張！","其中一張值一百萬美元","讓我們開始這個該死的挑戰吧！"],
      visual:`<div class="finale-host-puzz">${dressedPuzz(mascot,"host")}</div>`,
      choices:chairLabels.map((label,pick)=>[label,()=>{
        if(run.chair)return;
        const before=balance();
        run.chair={pick,label,award:100000,before,after:before+100000};
        changeBalance(run.chair.after);
        unlock("finaleRich");
        event("rich");
        save();
        chairReward(true);
      }]),
    });
  }
  function chairReward(animate) {
    const {pick,award}=run.chair;
    const reaction=[...chairReactions[pick]];
    if(pick===3&&wasRhythmPlayed)reaction.push("天啊吉米，又是這個傢伙！");
    show({title:"十萬顆寶石",theme:"finale-show finale-reward",visual:`<div class="finale-prize-pile" aria-hidden="true"><i>${gem}</i><i>${gem}</i><i>${gem}</i></div><div class="finale-amount">+${number(award)}</div>`,
      lines:[...reaction,"我本來只打算給你一張椅子","去他的，十萬顆寶石全送你！"],
      extra:animate?gemRain():"",choices:[["繼續",advance]],
    });
    if(animate){
      effects.coin();
      if(pick===1)playEffect("sixtySeven");
      later(effects.jackpot,450);
    }
  }
  function playEffect(file) {
    if(muted)return;
    const audio=new Audio(unitOneMedia[file]);
    audio.volume=.88;
    sounds.add(audio);
    audio.addEventListener("ended",()=>sounds.delete(audio),{once:true});
    audio.play().catch(()=>sounds.delete(audio));
  }

  function doubling() {
    if(run.double){doubleResult(false);return}
    show({title:"下一位參賽者",visual:`<div class="finale-amount">${gem}${number(balance())}</div>`,
      lines:["帶著所有的錢回家","或者把獎金翻倍，交給下一位參賽者"],
      choices:[["保留獎金",()=>decideDouble(false)],["雙倍並交給下一位玩家",()=>decideDouble(true)]],
    });
  }
  function decideDouble(doubled) {
    if(run.double)return;
    const before=balance();
    run.double={choice:doubled?"doubled":"kept",before,sent:doubled?before:0,nominal:doubled?before*2:0};
    if(doubled){changeBalance(0);unlock("finaleDoubled")}
    save();
    doubleResult(doubled);
  }
  function doubleResult(animate) {
    if(run.double.choice==="kept"){
      show({title:"獎金已保留",visual:`<div class="finale-amount">${gem}${number(run.double.before)}</div>`,
        lines:["天啊吉米，他真的拿走了我們所有的錢！","噢！該死，夥計！那是我們給他的錢！"],choices:[["繼續",advance]]});
      return;
    }
    const returned=()=>{
      show({title:"目前沒有下一位玩家",theme:"finale-system",visual:`<div class="finale-amount">${gem}0</div>`,lines:["您的獎金將由本平台暫時保管"]});
      effects.steal();later(advance,reduced?1000:2350);
    };
    if(!animate){returned();return}
    show({title:"獎金翻倍",visual:`<div class="finale-amount finale-multiplier">${gem}${number(run.double.nominal)}</div>`,
      lines:["神聖的大便！他把獎金全放棄了！","我們來歡迎下一位參賽者！"],
      extra:'<p class="finale-loading" role="status">正在邀請下一位參賽者</p>',
    });
    effects.jackpot();
    const note=root.querySelector(".finale-loading");
    later(()=>{note.textContent="呃，吉米？我們有邀請下一位參賽者嗎？"},reduced?300:2050);
    later(()=>{note.innerHTML='<span style="display:block">噢！該死！嘿，如果你正在觀看這影片，</span><span style="display:block">你沒被邀請！</span>'},reduced?550:4050);
    later(returned,reduced?850:5850);
  }

  function foodImage(key) {
    return `<div class="finale-food-slot"><img class="finale-food" src="${path}${key}.webp" alt="${key==="potato"?"馬鈴薯":"薯條"}"></div>`;
  }
  function potato() {
    if(run.potato){potatoResult();return}
    show({title:"拯救馬鈴薯",theme:"finale-show finale-food-scene",visual:foodImage("potato"),
      lines:["保留寶石，我們就把這顆馬鈴薯炸成薯條！","天啊吉米，它甚至還這麼年輕！","它的命運現在掌握在你的手中"],
      choices:[["保留所有寶石",()=>decidePotato(false)],["放棄所有寶石，拯救馬鈴薯",()=>decidePotato(true)]],
    });
  }
  function decidePotato(saved) {
    if(run.potato)return;
    const before=balance(),item=saved?"potato":"fries";
    run.potato={outcome:saved?"saved":"fries",cost:saved?before:0,before,free:saved&&before===0,item};
    if(saved){changeBalance(0);unlock("finaleSavedPotato");event("savedPotato")}
    collect(item);
    save();
    potatoResult(true);
  }
  function potatoResult(animate=false) {
    const {free,item,outcome,before}=run.potato;
    const broke=outcome==="fries"&&before===0;
    const lines=broke?["噢！該死！吉米，這個傢伙一顆寶石都沒有！", "他為了保住他的0顆寶石，放棄了這顆馬鈴薯？", "這是我見過最瘋狂的財務決定，夥計", "神聖的大便！它現在是薯條了！", finaleCollections.fries.summary]:
      free?["呃，吉米，這個傢伙沒有錢", "什麼？他剛剛把所有的錢都給了我們", "噢！該死！你知道嗎，夥計？我決定免費給你這顆馬鈴薯！", "您以0顆寶石成功拯救了一顆馬鈴薯"]:
      outcome==="saved"?["天啊吉米！這個傢伙為了一顆馬鈴薯放棄了他的全部財產！", "這絕對是我們做過最瘋狂的挑戰之一！", "嘿，夥計，你不打算對他說些什麼嗎？", "噢！該死，我忘了它是一顆馬鈴薯", "您成功拯救了一顆市值約12元的馬鈴薯"]:
      ["噢！該死！他選擇了錢！", "吉米，我們真的要這麼做嗎？", "我們別無選擇，夥計", "神聖的大便！它現在是薯條了！", finaleCollections.fries.summary];
    const frying=animate&&item==="fries";
    show({title:finaleCollections[item].title,theme:"finale-show finale-food-scene",visual:foodImage(frying?"potato":item),lines,frying,choices:[["繼續",advance]]});
    if(!frying)return;
    const picture=root.querySelector(".finale-food"),title=root.querySelector("h1");
    const copy=root.querySelector(".finale-copy"),button=root.querySelector("[data-finale-action]");
    title.textContent="拯救馬鈴薯";
    copy.classList.add("frying");button.disabled=true;effects.sizzle();
    const fries=new Image();
    fries.src=path+"fries.webp";
    later(()=>{
      picture.src=fries.src;picture.alt="薯條";title.textContent=finaleCollections.fries.title;
      copy.classList.remove("frying");if(!typingEnd)button.disabled=false;effects.pop();
    },reduced?380:1180);
  }

  function attack() {
    if(run.attack?.complete){attackResult();return}
    const data=run.attack??={hits:0,presses:0,peak:0,seconds:0,triggered:false,complete:false};
    show({title:"連續按下 A 鍵擊倒邪惡村民",theme:"finale-system finale-combat",visual:`<div class="finale-villager-arena"><img class="finale-villager" src="${path}villager.webp" alt="邪惡村民"><div class="finale-projectiles" aria-hidden="true"></div></div>`,choices:[["A",press]]});
    const arena=root.querySelector(".finale-projectiles"),villager=root.querySelector(".finale-villager"),button=root.querySelector("[data-finale-action]");
    const savedTime=data.seconds;
    let start=null,letter=0;
    let recent=[],locked=false,idleTimer=0;
    // 沒連點也沒關係：畫面出現 30 秒後，下一次點擊就直接殺出來
    const patienceAt=performance.now()+30000;
    const track=new Audio(path+"gangnam.mp3");
    track.preload="auto";
    function waitForIdle(){
      clearTimeout(idleTimer);
      timers.delete(idleTimer);
      idleTimer=later(()=>{
        if(locked)return;
        if(!document.hidden&&!muted)sound("villager.mp3",.63);
        waitForIdle();
      },5000);
    }

    function launch(auto=false) {
      const a=document.createElement("span");
      a.textContent="A";
      a.style.setProperty("--spread",`${(letter++%3-1)*9}px`);
      arena.append(a);
      later(()=>{
        a.remove();
        if(!arena.isConnected)return;
        data.hits++;
        villager.classList.remove("finale-hit");void villager.offsetWidth;villager.classList.add("finale-hit");
        if(!auto||data.hits%3===0)sound(`hurt-${data.hits%3+1}.mp3`,auto?.44:.66);
        if(!auto)save();
      },reduced?120:395);
    }
    function press() {
      if(locked)return;
      const now=performance.now();
      start??=now;data.presses++;
      data.seconds=savedTime+(now-start)/1000;
      recent=recent.filter(time=>now-time<=1550);
      recent.push(now);
      data.peak=Math.max(data.peak,recent.filter(time=>now-time<=1000).length);
      launch();
      if(recent.length>=5||data.presses>=9||now>=patienceAt)frenzy();
      else waitForIdle();
      save();
    }
    function frenzy() {
      locked=true;data.triggered=true;
      clearTimeout(idleTimer);
      timers.delete(idleTimer);
      button.setAttribute("aria-disabled","true");
      unlock("finaleGangnam");
      for(let i=0;i<17;i++)later(()=>{if(arena.isConnected)launch(true)},i*68);
      beginGangnam(track);
    }
    const key=e=>{if(e.code==="KeyA"&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();press()}};
    document.addEventListener("keydown",key);
    removeKeys=()=>document.removeEventListener("keydown",key);
    if(data.triggered)frenzy();
    else{battleSound(true);waitForIdle()}
  }

  function beginGangnam(track) {
    battleSound(false);
    track.volume=.72;
    track.muted=musicMuted;
    sounds.add(track);
    const started=performance.now();
    const {leadIn,fps,frames}=gangnamTiming;
    let audioFailed=false,paint=null,previous=-1;
    track.addEventListener("ended",completeAttack,{once:true});
    track.play().catch(()=>{audioFailed=true});
    function draw() {
      const elapsed=(performance.now()-started)/1000;
      if(!audioFailed&&track.currentTime===0&&elapsed>=3){audioFailed=true;track.pause()}
      const seconds=audioFailed?elapsed:track.currentTime;
      if(!paint){
        if(seconds<leadIn){frame=requestAnimationFrame(draw);return}
        removeKeys();
        root.innerHTML='<section class="finale-kinetic" aria-label="江南 Style 演出"><canvas width="1080" height="1920" aria-hidden="true"></canvas></section>';
        root.scrollTop=0;
        paint=createGangnamAnimation(root.querySelector("canvas"));
      }
      const index=Math.floor((seconds-leadIn)*fps);
      if(index>=frames){completeAttack();return}
      if(index!==previous){
        previous=index;
        paint(index);
      }
      frame=requestAnimationFrame(draw);
    }
    draw();
  }

  function completeAttack() {
    if(run.attack.complete)return;
    run.attack.complete=true;
    unlock("finaleLetter");
    event("attack");
    save();
    attackResult();
  }
  function attackResult() {
    show({title:"正確",theme:"finale-system finale-success",visual:mascot("happy"),lines:["您已成功掌握英文字母A"],choices:[["繼續",advance]]});
    effects.ok();
  }

  function ad() {
    const result=run.ad;
    if(result?.closed){adClosed();return}
    if(result?.claim){claimCasinoPrize();return}
    if(result?.entered){casino();return}
    if(result?.declined){decline();return}
    show({title:"課程即將完成",theme:"finale-system",visual:mascot("happy"),lines:["我們正在整理您的學習紀錄"],choices:[["繼續",()=>{}]]});
    root.firstElementChild.inert=true;
    root.insertAdjacentHTML("beforeend",`<div class="finale-ad" role="dialog" aria-modal="true" aria-labelledby="finale-ad-title"><section class="finale-ad-popup"><button class="finale-ad-x" type="button" aria-label="關閉廣告">×</button><img class="finale-prize-art" src="${path}prize.webp" alt=""><div class="finale-ad-body"><h1 id="finale-ad-title">野獸先生選中了您</h1><div class="finale-amount">$1,000,000</div><p><span class="keep-together">過去 24 小時內</span>選出 <strong class="keep-together">100 位幸運玩家</strong></p><p>每人各獲得一百萬美元，您就是其中之一</p><div class="finale-actions"><button type="button" class="finale-main-action" data-finale-action>立即領取 $1,000,000</button><button type="button" data-finale-action>我不喜歡金錢</button></div></div></section></div>`);
    const panel=root.querySelector(".finale-ad-popup"),close=root.querySelector(".finale-ad-x");
    const steps=[[-12,18],[10,-20],[-8,-27],[13,28]];
    let moves=0;
    const dodge=()=>{
      const [x,y]=steps[moves++%steps.length];
      panel.style.setProperty("--popup-x",x+"px");panel.style.setProperty("--popup-y",y+"px");
      effects.boing();
    };
    close.onclick=dodge;
    close.onpointerenter=event=>{if(event.pointerType==="mouse")dodge()};
    taps([["",()=>{run.ad={entered:true,claim:false};save();casino()}],["",()=>{run.ad={declined:true};unlock("finaleDeclined");event("declined");save();decline()}]],panel);
    root.querySelector(".finale-ad .finale-main-action").focus({preventScroll:true});
    effects.pop();
  }
  function decline() {
    show({title:"這是一種相當少見的財務觀念",theme:"finale-system",lines:["我們已為您取消成為百萬富翁的相關程序"],choices:[["繼續",completeCourse]]});
  }
  function adClosed(){
    show({title:"已返回課程",theme:"finale-system finale-return",visual:mascot("happy"),lines:["您把一百萬美元留在了廣告裡","本次實際入帳為零，謝謝您讓我們省下這筆錢"],choices:[["查看課程結算",completeCourse]]});
  }
  function casino() {
    cleanup();
    const messages=["恭喜會員 PU***Z 成功提領0元","恭喜會員 AB***67 成功收到一顆馬鈴薯","恭喜會員 GRANDMA 成功領取100萬美元","恭喜會員 PU***Z 再次成功提領0元","恭喜會員 PU***Z 成功登入","恭喜會員 PU***Z 成功關閉廣告"];
    const coins=Array.from({length:12},(_,i)=>`<i style="--x:${i*41%100}%;--wait:${i*-.7}s;--tilt:${i%2?60:-80}deg">$</i>`).join("");
    root.innerHTML=`<section class="finale-casino" aria-label="PUZZ 888 國際娛樂城"><header class="casino-brand"><span>PUZZ <b>888</b></span><em>國際娛樂城</em></header><div class="finale-marquee"><span>${messages.join("　◆　")}</span></div><div class="finale-casino-coins" aria-hidden="true">${coins}</div><div class="casino-banners" aria-hidden="true"><i>開戶禮<b>888</b></i><i>今日彩金<b>加碼</b></i><i>新手專區<b>777</b></i><i>獎池公告<b>HOT</b></i></div><button class="finale-casino-x" type="button" aria-label="關閉廣告">×</button><div class="finale-casino-inner"><div class="casino-promo"><p class="finale-casino-slots" aria-hidden="true">7　7　7</p><h1>新會員專屬百萬大禮</h1><div class="finale-casino-cash">$1,000,000</div><p>全球唯一由本平台自行認證的娛樂平台</p><button type="button" class="finale-casino-claim">立即領取</button></div><div class="casino-proof"><p><span style="display:block">營業至今已有 36 秒</span><span style="display:block">目前尚未收到任何負面評價</span><small style="display:block">本平台尚未開放評價功能</small></p></div><div class="finale-customer"><span class="finale-sunglasses">${dressedPuzz(mascot,"shades")}</span><span>您好，請問您目前缺乏多少金錢</span></div><button class="finale-casino-back" type="button">返回課程</button></div></section>`;
    root.firstElementChild.insertAdjacentHTML("afterbegin",'<div class="casino-extra-promos" aria-hidden="true"><aside><small>×　公 告</small><strong>彩金再加碼</strong></aside><aside><small>×　推 薦</small><strong>新會員限定</strong></aside><aside><small>×　即 時</small><strong>恭喜中獎</strong></aside></div>');
    const close=root.querySelector(".finale-casino-x");
    const leave=()=>{run.ad.closed=true;save();adClosed()};
    close.onclick=()=>{
      if(run.ad.moved||reduced)leave();
      else{run.ad.moved=true;save();close.classList.add("moved")}
    };
    if(run.ad.moved&&!reduced)close.classList.add("moved");
    root.querySelector(".finale-casino-back").onclick=leave;
    root.querySelector(".finale-casino-claim").onclick=claimCasinoPrize;
    if(!muted)sound("casino-jackpot.mp3",.55,true);
    root.scrollTop=0;
  }

  function claimCasinoPrize(){
    run.ad.claim=true;
    run.step=5;
    save();
    settlement();
  }

  function settlement() {
    if(run.settlement){grandma();return}
    if(!run.ad?.claim){if(run.ad?.declined)decline();else adClosed();return}
    show({title:"課程已完成",theme:"finale-system",visual:mascot("happy"),lines:["恭喜您獲得一百萬美元"],extra:'<div class="finale-amount finale-jackpot">$1,000,000</div>'});
    effects.done();later(effects.jackpot,360);
    later(()=>{
      const object=Array.isArray(grandmaAnswer)?grandmaAnswer.slice(grandmaAnswer.indexOf("把")+1):[];
      run.settlement={nominalDollars:1000000,receivedDollars:0,recipient:"您的祖母",asset:object.includes("祖母")?"grandma":object.includes("貓")?"cat":null};
      save();grandma();effects.steal();
    },reduced?400:2000);
  }
  function grandma() {
    const lines=["您的獎金已成功領取", "領取人：您的祖母", "我們很高興這筆錢最終回到了您的家庭"];
    if(run.settlement.asset==="grandma")lines.push("您的祖母已利用本次獎金重新購回自己");
    if(run.settlement.asset==="cat")lines.push("您的祖母已完成相關資產配置");
    show({title:"課程已完成",theme:"finale-system finale-settlement",visual:mascot("happy"),lines,extra:'<div class="finale-amount">$0</div>',choices:[["繼續",completeCourse]]});
  }
  function completeCourse(){
    primeRecap?.();
    run.step=6;
    save();
    bridge();
  }
  function bridge() {
    if(practice){show({title:"您已完成本次練習",theme:"finale-bridge",back:false,choices:[["查看新結果",finish]]});return}
    show({title:"您已完成所有課程",theme:"finale-bridge",back:false});
    const target=root.querySelector(".finale-inner");
    later(()=>target.insertAdjacentHTML("beforeend",'<p class="finale-bridge-copy">我們整理了您在本平台的相關紀錄</p>'),reduced?100:750);
    later(finish,reduced?1400:2950);
  }
  const steps=[chair,doubling,potato,attack,ad,settlement,bridge];
  if(run.step===0&&!run.started){
    show({title:"綜合能力測驗與財富自由",theme:"finale-system finale-intro",visual:`<div class="finale-intro-art"><i aria-hidden="true">${gem}</i>${dressedPuzz(mascot,"shadow")}<i aria-hidden="true">${gem}</i></div>`,lines:["由於前三個單元未能為本平台帶來足夠的收益","我們決定開始發錢","不要問為什麼經費不足反而要發錢"],choices:[["開始",()=>{run.started=true;save();chair();effects.coin()}]]});
  }else steps[run.step]();
  return ()=>{cleanup();challengeMusic(false)};
}
