let preparedPuzzifyAudio=null;
const puzzifyClipURLs=new Map();

function makePuzzifyAudio(winner){
 const audio=new Audio(`assets/puzzify/${puzzifyTrackName(winner)}.mp3`);
 audio.preload="auto";
 audio.loop=true;
 audio.volume=puzzifyVolumes[winner];
 audio.currentTime=puzzifyChoruses[winner];
 return audio;
}

// 副歌片段（clip-XX.js）只有一兩 MB，整段下載後就能立即播放，不必等完整 mp3 跳到副歌。
function loadPuzzifyClip(winner){
 if(!puzzifyClipURLs.has(winner)){
  puzzifyClipURLs.set(winner,puzzifyExportAudio(winner,new AbortController().signal)
   .then(bytes=>{const url=URL.createObjectURL(new Blob([bytes],{type:"audio/mpeg"}));puzzifyClipURLs.set(winner,Promise.resolve(url));return url})
   .catch(()=>{puzzifyClipURLs.delete(winner);return null}));
 }
 return puzzifyClipURLs.get(winner);
}

// 在使用者點擊的當下播放再立刻暫停，App 內建瀏覽器之後才允許這個元素自動出聲。
function unlockPuzzifyMedia(audio){
 try{const attempt=audio.play();audio.pause();attempt?.catch(()=>{})}catch{}
}

function primePuzzifyAudio(winner){
 preparedPuzzifyAudio?.full.pause();
 const entry={winner,full:makePuzzifyAudio(winner),clip:new Audio()};
 entry.clip.preload="auto";
 preparedPuzzifyAudio=entry;
 unlockPuzzifyMedia(entry.full);
 unlockPuzzifyMedia(entry.clip);
 entry.full.currentTime=puzzifyChoruses[winner];
 void loadPuzzifyClip(winner);
}

function mountPuzzify(root,data,{position,muted,firstView,onPosition,onFinish,exit,exitLabel="返回首頁"}) {
 const cards=data.cards,person=puzzifyPeople[data.winner],motion=!motionReduced();
 let index=Math.max(0,Math.min(cards.length,position||0));
 const readyAudio=preparedPuzzifyAudio?.winner===data.winner?preparedPuzzifyAudio:null;
 if(preparedPuzzifyAudio&&!readyAudio)preparedPuzzifyAudio.full.pause();
 preparedPuzzifyAudio=null;
 const full=readyAudio?.full||makePuzzifyAudio(data.winner),clip=readyAudio?.clip||new Audio();
 if(!readyAudio&&!muted)unlockPuzzifyMedia(clip);
 const cue=puzzifyChoruses[data.winner],volume=puzzifyVolumes[data.winner];
 // playback 是目前負責出聲的元素：副歌片段（從 0 秒開始）或完整歌曲（從 cue 開始）
 let playback=full,clipURL=null,gestureUnlocked=false;
 full.muted=clip.muted=muted;
 full.currentTime=cue;
 full.volume=0;
 const startOf=audio=>audio===clip?0:cue;
 const abort=new AbortController(),urls=new Set();
 const canvas=document.createElement("canvas");
 canvas.width=1080;canvas.height=1920;
 canvas.className="recap-frame";
 canvas.setAttribute("aria-hidden","true");
 const paint=puzzifyRenderer(canvas,data);
 const fontsReady=puzzifyReadyFonts(data);
 let fontsPaintable=false;
 const esc=value=>String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
 let playing=true,recording=false,elapsed=0,clock=0,previous=performance.now(),touch=null,pausedByBrowser=false;
 let fadeFrame=0,fadeComplete=false;
 const updateButton=()=>{
  const button=root.querySelector('[data-recap="play"]');
  if(!button)return;
  button.textContent=playing&&!pausedByBrowser?"Ⅱ":"▶";
  button.setAttribute("aria-label",pausedByBrowser?"開啟回顧音樂":playing?"暫停年度回顧":"播放年度回顧");
 };

 function fadeMusic(){
  cancelAnimationFrame(fadeFrame);
  if(fadeComplete||playback.paused||abort.signal.aborted)return;
  const fraction=Math.max(0,Math.min(1,(playback.currentTime-startOf(playback))/puzzifyMusicFade));
  playback.volume=fraction*volume;
  fadeComplete=fraction===1;
  if(!fadeComplete)fadeFrame=requestAnimationFrame(fadeMusic);
 }

 function beginMusic(){
  if(muted||!playing||document.hidden)return;
  playback.play().then(()=>{
   fadeMusic();
   if(pausedByBrowser){pausedByBrowser=false;updateButton()}
  }).catch(()=>{
   if(abort.signal.aborted||playback.paused===false)return;
   pausedByBrowser=true;
   updateButton();
  });
 }

 function useClip(url){
  if(abort.signal.aborted||!url||clipURL)return;
  if(!full.paused&&full.currentTime>cue+.3)return;
  clipURL=url;
  full.pause();
  clip.loop=false;clip.muted=muted;clip.volume=0;clip.src=url;
  playback=clip;fadeComplete=false;
  clip.addEventListener("loadedmetadata",()=>{
   if(playback===clip&&Number.isFinite(clip.duration))full.currentTime=cue+clip.duration;
  },{once:true});
  if(playing)beginMusic();
 }
 clip.addEventListener("ended",()=>{
  if(playback!==clip||abort.signal.aborted)return;
  playback=full;fadeComplete=true;full.volume=volume;
  full.play().catch(()=>{
   if(abort.signal.aborted||playback!==full)return;
   playback=clip;clip.loop=true;clip.currentTime=0;clip.volume=volume;
   clip.play().catch(()=>{});
  });
 });
 if(!muted)void loadPuzzifyClip(data.winner).then(useClip);

 // 瀏覽器擋下自動播放時，使用者點任何地方就補播
 function resumeOnGesture(){
  if(muted||abort.signal.aborted)return;
  if(!gestureUnlocked){
   gestureUnlocked=true;
   for(const audio of [full,clip])if(audio!==playback&&audio.paused)unlockPuzzifyMedia(audio);
  }
  if(playing&&playback.paused&&!document.hidden)beginMusic();
 }

 function download(blob,name){
  const url=URL.createObjectURL(blob),link=document.createElement("a");
  urls.add(url);
  link.href=url;link.download=name;document.body.append(link);link.click();link.remove();
  return url;
 }

 function status(text,preview){
  const node=root.querySelector(".recap-status");
  if(!node)return;
  node.hidden=false;
  node.textContent=text;
  if(preview){
   const link=document.createElement("a");
   link.href=preview;link.target="_blank";link.rel="noopener";link.textContent="開啟原圖";
   node.append(" ",link);
  }
 }

 // 手機優先用系統分享選單（可選「儲存影像／儲存影片」存進相簿）；
 // App 內建瀏覽器（IG、FB、LINE、Threads…）的下載連結通常沒有作用，改為提示或長按儲存。
 const inAppBrowser=/Instagram|FBAN|FBAV|FB_IAB|FBIOS|Line\/|Threads|Barcelona|MicroMessenger|KAKAOTALK|TikTok|musical_ly|BytedanceWebview|Twitter|Snapchat|Pinterest|DcardApp/i.test(navigator.userAgent);
 const touchDevice=matchMedia("(pointer:coarse)").matches;
 const canShareFile=file=>{try{return touchDevice&&!!navigator.canShare?.({files:[file]})}catch{return false}};
 const shareFile=file=>navigator.share({files:[file]});

 function offerShare(file,label){
  status("");
  const node=root.querySelector(".recap-status");
  if(!node)return;
  const button=document.createElement("button");
  button.type="button";button.className="recap-share";button.textContent=`儲存${label}`;
  button.onclick=()=>shareFile(file).then(()=>status(`已開啟分享選單，選「儲存」即可存進相簿`)).catch(error=>{if(error.name!=="AbortError")status(`無法開啟分享選單，${inAppBrowser?"請改用手機瀏覽器開啟本頁":"請再試一次"}`)});
  node.replaceChildren(`${label}已準備好 `,button);
 }

 function showLongPressSave(url){
  root.querySelector(".recap-save-sheet")?.remove();
  const sheet=document.createElement("div");
  sheet.className="recap-save-sheet";
  sheet.setAttribute("role","dialog");sheet.setAttribute("aria-label","儲存人格圖");
  sheet.innerHTML=`<img src="${url}" alt="年度人格圖"><p>長按圖片即可儲存到相簿</p><button type="button">關閉</button>`;
  sheet.querySelector("button").onclick=()=>sheet.remove();
  root.firstElementChild.append(sheet);
 }

 async function deliver(blob,name,label,{immediate=false}={}){
  const file=new File([blob],name,{type:blob.type});
  if(canShareFile(file)){
   if(immediate){
    try{await shareFile(file);status(`已開啟分享選單，選「儲存」即可存進相簿`);return}
    catch{}
   }
   offerShare(file,label);
   return;
  }
  if(inAppBrowser){
   if(blob.type.startsWith("image/")){
    const url=URL.createObjectURL(blob);urls.add(url);
    showLongPressSave(url);
    status("App 內建瀏覽器無法直接下載，請長按圖片儲存");
   }else status("這個 App 的內建瀏覽器無法下載影片，請點右上角「⋯」選「在瀏覽器中開啟」後再下載");
   return;
  }
  const url=download(blob,name);
  if(blob.type.startsWith("image/"))status("PNG 已準備好",url);
  else status(`影片已下載（${name.split(".").pop().toUpperCase()}）`);
 }

 async function saveImage(){
  try{
   await fontsReady;
   const blob=await puzzifyBlob(puzzifyCanvas(null,data));
   if(abort.signal.aborted)return;
   await deliver(blob,"Puzzify-2026-年度人格-9x16.png","人格圖",{immediate:true});
  }catch{status("目前無法建立回顧圖片")}
 }

 async function saveVideo(button){
  if(recording)return;
  if(inAppBrowser&&!canShareFile(new File([""],"probe.mp4",{type:"video/mp4"}))){
   status("這個 App 的內建瀏覽器無法下載影片，請點右上角「⋯」選「在瀏覽器中開啟」後再下載");
   return;
  }
  recording=true;button.disabled=true;
  button.textContent="讀取配樂…";
  try{
   const blob=await makePuzzifyVideo(data,abort.signal,amount=>{
    const text=`正在製作 ${Math.min(99,Math.floor(amount*100))}%`;
    if(button.isConnected&&button.textContent!==text)button.textContent=text;
   });
   if(abort.signal.aborted)return;
   const extension=blob.type==="video/mp4"?"mp4":"webm";
   await deliver(blob,`Puzzify-2026-年度回顧.${extension}`,"影片");
  }catch(error){if(error.name!=="AbortError")status(error.message)}
  finally{recording=false;button.disabled=false;button.textContent="下載影片"}
 }

 function detail(card){
  if(card)return [card.label,card.title,...(card.detail||[]).map(systemCopy),...(card.rows||[]).map(row=>row.join(" ")),card.note].filter(Boolean).join("，");
  return [data.name,person.name,systemCopy(person.description),person.song,...data.facts,puzzifyDisclaimer].join("，");
 }

 function render(){
  cancelAnimationFrame(clock);
  elapsed=0;previous=performance.now();
  const card=cards[index],summary=!card,theme=puzzifyViewTheme(data.winner,card?.kind||"summary");
  const meter=summary?"":`<div class="recap-bar" role="progressbar" aria-label="年度回顧進度" aria-valuemin="0" aria-valuemax="${cards.length}" aria-valuenow="${index+1}">${cards.map((_,i)=>`<i${i<index?' class="filled"':i===index?' class="current"':""}></i>`).join("")}</div>`;
  const back=firstView?(summary?'<button type="button" data-recap="done">完成</button>':'<span aria-hidden="true"></span>'):`<button type="button" data-recap="home" aria-label="${esc(exitLabel)}">×</button>`;
  const navigation=`<header class="recap-header">${back}<span>${summary?"年度總結":`${index+1} / ${cards.length}`}</span><div class="recap-transport"><button type="button" data-recap="play"></button>${summary&&!firstView?'<button type="button" data-recap="replay" aria-label="重新播放回顧">↺</button>':""}</div></header>`;
  const controls=summary?`<footer class="recap-dock"><div class="recap-tools"><button class="recap-primary" data-recap="save">下載人格圖</button><button data-recap="video">下載影片</button></div><p class="recap-status" role="status" hidden></p><nav class="recap-links" aria-label="節目連結"><a href="https://www.instagram.com/mbti_survivalguide/" target="_blank" rel="noopener noreferrer">Instagram</a><a href="${episodeTwo}" target="_blank" rel="noopener noreferrer">觀看第二集</a><a href="${puzzifyFormURL}" target="_blank" rel="noopener noreferrer">點子募集</a></nav></footer>`:"";
  root.innerHTML=`<section class="recap-shell ${summary?"recap-summary":"recap-playing"}" style="--recap-base:${theme[0]};--recap-ink:${theme[1]};--recap-accent:${theme[2]}">${meter}${navigation}<div class="recap-card${summary?" recap-preview":""}"><p class="visually-hidden" role="status">${esc(detail(card))}</p></div>${controls}</section>`;
  root.querySelector(".recap-card").prepend(canvas);
  root.scrollTop=0;
  onPosition(index);
  updateButton();
  if(fontsPaintable)paint(index,0,motion);
  if(summary){onFinish();return}
  const fill=root.querySelector(".recap-bar .current");
  const length=card.kind==="person"?10800:Math.min(8800,5200+((card.rows?.length||0)+(card.detail?.length||0))*550);
  const tick=now=>{
   if(!fontsPaintable){previous=now;clock=requestAnimationFrame(tick);return}
   if(playing&&!document.hidden)elapsed+=Math.max(0,Math.min(100,now-previous));
   previous=now;
   fill.style.setProperty("--recap-progress",Math.min(1,elapsed/length));
   if(motion&&elapsed<790)paint(index,elapsed/1000,true);
   if(motion&&elapsed>=790&&!fill.dataset.finished){paint(index,1,true);fill.dataset.finished="true"}
   if(elapsed>=length){go(1);return}
   clock=requestAnimationFrame(tick);
  };
  clock=requestAnimationFrame(tick);
 }

 function go(delta){
  if(recording)return;
  const target=Math.max(0,Math.min(cards.length,index+delta));
  if(target===index)return;
  index=target;
  render();
 }
 function activate(event){
  const button=event.target.closest("[data-recap]");
  if(button?.dataset.recap!=="play")resumeOnGesture();
  if(!button)return;
  const action=button.dataset.recap;
  if((action==="home"&&!firstView)||(action==="done"&&firstView&&index===cards.length)){exit();return}
  if(action==="play"){
   if(pausedByBrowser){pausedByBrowser=false;beginMusic();updateButton();return}
   playing=!playing;
   if(playing)beginMusic();else playback.pause();
   updateButton();
  }
  if(action==="replay"&&!firstView&&!recording){
   fadeComplete=false;full.pause();clip.pause();
   if(clipURL){
    playback=clip;clip.loop=false;clip.currentTime=0;
    if(Number.isFinite(clip.duration))full.currentTime=cue+clip.duration;
   }else{playback=full;full.currentTime=cue}
   playback.volume=0;
   playing=true;index=0;render();beginMusic();
  }
  if(action==="save")void saveImage();
  if(action==="video")void saveVideo(button);
 }
 function key(event){
  if(event.target.closest?.("input,select,textarea")||event.altKey||event.ctrlKey||event.metaKey)return;
  if(event.key==="ArrowLeft"||event.key==="ArrowRight"){event.preventDefault();go(event.key==="ArrowRight"?1:-1)}
  if(event.key==="Escape"&&!firstView)exit();
 }
 function pointerDown(event){
  if(index<cards.length&&event.target.closest(".recap-card"))touch={x:event.clientX,y:event.clientY};
 }
 function pointerUp(event){
  resumeOnGesture();
  if(!touch)return;
  const {x,y}=touch;touch=null;
  const dx=event.clientX-x,dy=event.clientY-y;
  if(Math.abs(dx)>=38&&Math.abs(dx)>Math.abs(dy)){go(dx<0?1:-1);return}
  if(Math.abs(dx)<12&&Math.abs(dy)<12){
   const box=canvas.getBoundingClientRect();
   go(event.clientX<box.left+box.width*.32?-1:1);
  }
 }
 const cancelPointer=()=>{touch=null};
 const visibility=()=>{if(document.hidden)playback.pause();else beginMusic()};

 root.addEventListener("click",activate);
 root.addEventListener("pointerdown",pointerDown);
 root.addEventListener("pointerup",pointerUp);
 root.addEventListener("pointercancel",cancelPointer);
 document.addEventListener("keydown",key);
 document.addEventListener("visibilitychange",visibility);
 render();
 beginMusic();
 fontsReady.then(()=>{
  if(abort.signal.aborted)return;
  fontsPaintable=true;
  paint(index,elapsed/1000,motion,true);
 });
 return ()=>{
  full.pause();clip.pause();abort.abort();cancelAnimationFrame(clock);cancelAnimationFrame(fadeFrame);
  root.removeEventListener("click",activate);
  root.removeEventListener("pointerdown",pointerDown);
  root.removeEventListener("pointerup",pointerUp);
  root.removeEventListener("pointercancel",cancelPointer);
  document.removeEventListener("keydown",key);
  document.removeEventListener("visibilitychange",visibility);
  setTimeout(()=>{for(const url of urls)URL.revokeObjectURL(url)},30000);
 };
}

function mountPuzzifyTests(root,muted){
 const sample={
  name:"測試玩家",gems:500,
  recapLedger:{activeMs:186000,peak:100500,earned:100000},
  unitOne:{grandma:{answer:["貓","把","我的","祖母","賣掉了"],plays:{normal:3},result:{}}},
  unitTwo:{rhythm:{result:{points:89,taps:25,accuracy:83,win:true}}},
  unitThree:{completed:true,scenes:{2:{answer:2}}},
  finale:{attack:{complete:true},potato:{outcome:"saved",cost:0},ad:{declined:true}},
 };
 let closePreview=null,selected=null;
 function showTests(){
  closePreview?.();
  closePreview=null;
  root.innerHTML=`<section class="puzzify-tests"><header><h1>年度人格測試</h1><a href="?">返回遊戲</a></header><div class="puzzify-test-grid">${puzzifyPeople.map((person,index)=>`<button type="button" data-test-person="${index}">${balancedCopy(person.name,{literal:true})}</button>`).join("")}</div></section>`;
  const buttons=[...root.querySelectorAll("[data-test-person]")];
  buttons.forEach((button,index)=>button.onclick=()=>{
   selected=index;
   const data=createPuzzify(sample,puzzifyPeople[index].score);
   closePreview=mountPuzzify(root,data,{
    position:data.cards.length,muted,onPosition(){},onFinish(){},exit:showTests,exitLabel:"返回結果測試",
   });
  });
  if(selected!==null)buttons[selected].focus();
 }
 showTests();
}
