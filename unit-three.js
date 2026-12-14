const storyScenes = [
  {
    title: "你怎麼變成人了",
    opening: ["啊，你來了", "我剛才還在想，你會不會認不出我"],
    closing: [{text:"不要看那個", notice:"本單元由Puzz自行修改，未經其他部門審核", mood:"happy"}],
    answers: [
      {label:"你怎麼變成人了", lines:[{text:"因為我想更接近你啊", mood:"happy"}, {text:"狗能做的事情實在太少了", mood:"happy"}]},
      {label:"你是誰", lines:[{text:"我是Puzz啊，你剛才還和我一起上了兩個單元", mood:"neutral"}, "不過沒關係，我們可以重新認識彼此"]},
      {label:"我剛才不是在上課嗎", lines:["是啊，這就是第三個單元", {text:"我稍微修改了一下課程內容，現在只剩下我們兩個人了", mood:"happy"}]},
    ],
  },
  {
    title: "你要我變回去嗎",
    opening: ["我花了很久才變成現在的樣子", "如果你比較喜歡以前的我，我也可以變回去"],
    closing: ["那我可以再問你最後一個問題嗎"],
    answers: [
      {label:"不用，現在這樣很好", lines:[{text:"真的嗎，那我就保持這個樣子了", mood:"happy"}]},
      {label:"我比較喜歡你原本的樣子", lines:[{text:"原來你比較喜歡狗啊", mood:"cool"}, "我沒有別的意思，只是確認一下"]},
      {label:"可以讓我繼續上課嗎", lines:["你真的很認真呢", {text:"所以我才特別喜歡你", mood:"happy"}]},
    ],
  },
  {
    title: "你愛我嗎",
    opening: ["你愛我嗎"],
    answers: [
      {
        label:"我愛你",
        lines:[{text:"真的嗎，我好開心", mood:"happy"}, {text:"你會一直喜歡我的，對吧", mood:"dark", quiet:true}],
        red:[
          "你說你愛我", "我就知道你和其他人不一樣", "你剛才說的話，我會一直記得", "所以你也不可以忘記", "明天也要喜歡我",
          "後天也是", "就算有一天你遇到了更喜歡的人", "也不可以比喜歡我更喜歡那個人", "畢竟是你先說愛我的", "你不可以反悔喔",
        ],
        redChoices:["我會記得今天說的話", "明天也一起上課吧", "先讓我消化一下"],
      },
      {
        label:"我不愛你",
        lines:[{text:"旮旯給木裡不是這樣的", speaker:"玩家", mood:"dark", quiet:true}],
        red:[
          "你不愛我", "可是我一直都很喜歡你", "是因為我原本是一隻狗嗎", "還是你不喜歡我現在的樣子", "我可以改啊",
          "你喜歡什麼樣子，我就變成什麼樣子", "我明明已經這麼努力了", "你甚至不願意騙我一下嗎", "沒關係",
          "我可以等到你喜歡我的那一天", "反正我除了你以外，也沒有其他事情可以做了",
        ],
        redChoices:["你可以做你自己", "你不用一直等我", "我們先把課上完吧"],
      },
      {
        label:"我覺得我們可以先當朋友",
        lines:[{text:"朋友啊，當然可以", mood:"dark", quiet:true}],
        red:[
          "你說我們是朋友", "那我應該是你最好的朋友吧", "你有其他朋友嗎", "你和他們在一起的時候也會想起我嗎", "你會不會也對他們說一樣的話",
          "可是我只對你說過這些話啊", "如果有一天你只能選擇一個朋友", "你會選我吧", "畢竟我們是朋友啊", "最好的那種",
        ],
        redChoices:["我會想起你的", "朋友也可以有其他朋友", "先當朋友就很好"],
      },
    ],
  },
];

const storyEndingIds = ["watch", "followed", "continue"];
const storyEndingLines = ["以上都是開玩笑的", "愛你喔啾咪 ∪･ω･∪♥", "如果你喜歡和我相處的這段時間，歡迎隨時來找我"];
const episodeTwo="https://youtu.be/sDkw7Tjwr2k?si=txazAPVT5_fN3fsX";

// 立繪在各幕之間共用：換幕時不重新建立圖片，已解碼的圖可以馬上顯示，
// 上一幕最後的表情也會留在畫面上，直到新表情接手，避免閃一下。
const storyPortraitCache={};
let storyActivePortrait=null;

function mountStory(root, index, {muted, effectsMuted, playerName, resume, choose, endWith, finish, music, noticeSound}) {
  const scene=storyScenes[index];
  const path="assets/unit-three/";
  const motion=motionReduced();
  const darkMusic=new Audio(path+"dark.mp3");
  const heartSound=new Audio(path+"daisuki.mp3");
  heartSound.volume=.78;
  heartSound.preload="auto";
  darkMusic.loop=true;darkMusic.volume=.37;
  const timers=new Set();
  let typing=null, stopEndingAudio=()=>{};
  let portraits,portraitChange=0;

  function showPortrait(image) {
    if(image===storyActivePortrait)return;
    storyActivePortrait?.classList.remove("current");
    image.classList.add("current");
    storyActivePortrait=image;
  }

  function setPortrait(mood="neutral") {
    const entry=portraits[mood];
    const change=++portraitChange;
    if(entry.decoded){showPortrait(entry.image);return}
    entry.ready.then(()=>{
      if(change!==portraitChange||!entry.image.isConnected||!entry.image.naturalWidth)return;
      showPortrait(entry.image);
    });
  }

  function later(callback, ms) {
    const timer=setTimeout(()=>{timers.delete(timer);callback()},ms);
    timers.add(timer);
    return timer;
  }

  function resetTimers() {
    for(const timer of timers)clearTimeout(timer);
    timers.clear();
    typing=null;
  }

  function play(audio) {
    if(!muted)audio.play().catch(()=>{});
  }

  function cleanup() {
    resetTimers();
    music.pause();
    darkMusic.pause();
    heartSound.pause();
    stopEndingAudio();
  }

  function showEnding(id) {
    cleanup();
    endWith(id);
    let portraitReady=false;
    if(!effectsMuted){
      heartSound.currentTime=0;
      heartSound.muted=true;
      heartSound.play().then(()=>{if(!portraitReady){heartSound.pause();heartSound.currentTime=0}}).catch(()=>{});
    }
    root.innerHTML='<section class="story-black" aria-label="結局"></section>';
    root.scrollTop=0;
    later(()=>{
      root.innerHTML=`<section class="story-end" aria-label="嚴肅比心"><div class="story-end-content"><div class="story-end-copy">${storyEndingLines.map(line=>`<p>${balancedCopy(line)}</p>`).join("")}</div><div class="story-end-actions" inert><a href="${episodeTwo}" target="_blank" rel="noopener">觀看影片</a><a href="https://www.instagram.com/mbti_survivalguide/" target="_blank" rel="noopener">追蹤 IG</a><button class="story-primary" type="button" data-story-finish>繼續課程</button></div></div><img src="${path}puzz-heart.webp" alt="Puzz 嚴肅比心"></section>`;
      const picture=root.querySelector(".story-end img"),actions=root.querySelector(".story-end-actions");
      const showActions=()=>{if(actions.isConnected)actions.inert=false;stopEndingAudio()};
      const reveal=()=>{
        if(portraitReady||!picture.isConnected)return;
        portraitReady=true;
        if(effectsMuted){showActions();return}
        heartSound.addEventListener("ended",showActions,{once:true});
        heartSound.addEventListener("error",showActions,{once:true});
        stopEndingAudio=()=>{
          heartSound.removeEventListener("ended",showActions);
          heartSound.removeEventListener("error",showActions);
        };
        heartSound.currentTime=0;
        heartSound.muted=false;
        heartSound.play().catch(showActions);
      };
      // Puzz 浮現到一半（動畫 3.7 秒的一半）才播 daisuki，播完才出現選項
      if(motion)reveal();else later(reveal,1850);
      root.querySelector("[data-story-finish]").onclick=finish;
    },motion?160:700);
  }

  function showRed(answer) {
    resetTimers();
    music.pause();
    play(darkMusic);
    root.innerHTML='<section class="story-black" aria-label="特別演出"><div class="story-red-lines" role="log" aria-live="polite"></div><div class="story-red-actions"></div></section>';
    root.scrollTop=0;
    const log=root.querySelector(".story-red-lines"),actions=root.querySelector(".story-red-actions");
    const showResult=()=>{
      resetTimers();
      actions.replaceChildren();
      answer.redChoices.forEach((label,index)=>{
        const button=document.createElement("button");
        button.innerHTML=balancedCopy(label);
        button.onclick=()=>showEnding(storyEndingIds[index]);
        actions.append(button);
      });
      root.scrollTop=root.scrollHeight;
      actions.firstElementChild.focus({preventScroll:true});
    };
    function appendLine(i) {
      if(i===answer.red.length){showResult();return}
      const line=document.createElement("p");
      line.innerHTML=balancedCopy(answer.red[i]);
      line.style.setProperty("--line-delay",`${i%3===1?.81:.48}s`);
      line.classList.toggle("story-red-emphasis",i===0||i===answer.red.length-1);
      log.append(line);
      root.scrollTop=root.scrollHeight;
      later(()=>appendLine(i+1),motion?200:i===answer.red.length-1?1540:[1170,680,990,510,1250][i%5]);
    }
    later(()=>appendLine(0),motion?0:640);
  }

  function showDialogue(lines, onDone) {
    resetTimers();
    const text=root.querySelector(".story-dialogue-text"),announcement=root.querySelector(".story-announcement");
    const speaker=root.querySelector(".story-speaker");
    const actions=root.querySelector(".story-actions"),notice=root.querySelector(".story-notice");
    const button=document.createElement("button");
    button.className="story-primary";
    button.textContent="繼續";
    actions.replaceChildren(button);
    let position=0,current="";

    function displayLine() {
      if(position===lines.length){onDone();return}
      const line=typeof lines[position]==="string"?{text:lines[position]}:lines[position];
      position++;
      const name=line.speaker==="玩家"?playerName||"玩家":"Puzz";
      speaker.textContent=name;
      setPortrait(line.mood);
      // 暗黑立繪說的台詞改成恐怖樣式（玩家自己說的不算）
      root.querySelector(".story-panel")?.classList.toggle("story-crazy",line.mood==="dark"&&line.speaker!=="玩家");
      if(line.quiet)music.pause();
      notice.hidden=!line.notice;
      if(line.notice){
        const [title,detail]=line.notice.split("，");
        notice.querySelector("b").innerHTML=balancedCopy(title);
        notice.querySelector("small").innerHTML=balancedCopy(detail);
        noticeSound();later(()=>{notice.hidden=true},2750);
      }
      current=line.text;
      announcement.textContent=`${name}，${current}`;
      text.textContent=motion?current:"";
      if(motion)return;
      const characters=Array.from(current);
      let count=0;
      function type() {
        text.textContent=characters.slice(0,++count).join("");
        typing=count<characters.length?later(type,31):null;
      }
      if(characters.length)typing=later(type,31);
    }

    button.onclick=()=>{
      if(typing!==null){clearTimeout(typing);timers.delete(typing);typing=null;text.textContent=current}
      else displayLine();
    };
    displayLine();
    button.focus({preventScroll:true});
  }

  function respond(answer) {
    showDialogue([...answer.lines,...(scene.closing||[])],()=>{
      if(answer.red)showRed(answer);
      else finish();
    });
  }

  function showChoices() {
    const actions=root.querySelector(".story-actions");
    actions.replaceChildren();
    for(const [i,answer] of scene.answers.entries()){
      const button=document.createElement("button");
      button.className="story-choice";
      button.textContent=answer.label;
      button.onclick=()=>{choose(i);respond(answer)};
      actions.append(button);
    }
    actions.firstElementChild.focus({preventScroll:true});
  }

  if(storyEndingIds.includes(resume?.ending)){showEnding(resume.ending);return cleanup}
  root.innerHTML=`<section class="story-scene" aria-label="${scene.title}"><div class="story-top"><span>${index+1} / ${storyScenes.length}</span></div><aside class="story-notice" role="status" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 10a7 7 0 0 1 14 0v4l2 3H3l2-3Zm5 10h4" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg><div><b></b><small></small></div></aside><div class="story-portraits" role="img" aria-label="擬人 Puzz"></div><div class="story-panel"><div class="story-speaker">Puzz</div><p class="story-announcement" aria-live="polite" aria-atomic="true"></p><p class="story-dialogue-text" aria-hidden="true" data-natural-copy></p><div class="story-actions"></div></div></section>`;
  const portraitLayer=root.querySelector(".story-portraits");
  portraits=Object.fromEntries(["neutral","happy","cool","dark"].map(mood=>{
    let entry=storyPortraitCache[mood];
    if(!entry){
      const image=new Image();
      image.alt="";
      image.className="story-portrait";
      image.src=path+`puzz-${mood}.webp`;
      entry=storyPortraitCache[mood]={image,decoded:false};
      entry.ready=image.decode().then(()=>{entry.decoded=true}).catch(()=>{});
    }
    portraitLayer.append(entry.image);
    return [mood,entry];
  }));
  play(music);
  const previous=scene.answers[resume?.answer];
  if(previous)respond(previous);
  else showDialogue(scene.opening,showChoices);
  return cleanup;
}
