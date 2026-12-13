let preparedPuzzifyAudio=null;

function makePuzzifyAudio(winner){
 const audio=new Audio(`assets/puzzify/${puzzifyTrackName(winner)}.mp3`);
 audio.preload="auto";
 audio.loop=true;
 audio.volume=puzzifyVolumes[winner];
 audio.currentTime=puzzifyChoruses[winner];
 return audio;
}

function primePuzzifyAudio(winner){
 preparedPuzzifyAudio?.audio.pause();
 const entry={winner,audio:makePuzzifyAudio(winner)};
 preparedPuzzifyAudio=entry;
 entry.audio.muted=true;
 entry.audio.play().then(()=>{
  if(preparedPuzzifyAudio!==entry)return;
  entry.audio.pause();
  entry.audio.currentTime=puzzifyChoruses[winner];
 }).catch(()=>{});
}

function mountPuzzify(root,data,{position,muted,firstView,onPosition,onFinish,exit,exitLabel="返回首頁"}) {
 const cards=data.cards,person=puzzifyPeople[data.winner],motion=!motionReduced();
 let index=Math.max(0,Math.min(cards.length,position||0));
 const readyAudio=preparedPuzzifyAudio;
 preparedPuzzifyAudio=null;
 if(readyAudio&&readyAudio.winner!==data.winner)readyAudio.audio.pause();
 const playback=readyAudio?.winner===data.winner?readyAudio.audio:makePuzzifyAudio(data.winner);
 playback.muted=muted;
 const cue=puzzifyChoruses[data.winner],volume=puzzifyVolumes[data.winner];
 playback.currentTime=cue;
 playback.volume=0;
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
  const fraction=Math.max(0,Math.min(1,(playback.currentTime-cue)/puzzifyMusicFade));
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

 async function saveImage(){
  try{
   await fontsReady;
   const blob=await puzzifyBlob(puzzifyCanvas(null,data));
   if(abort.signal.aborted)return;
   const url=download(blob,"Puzzify-2026-年度人格-9x16.png");
   status("PNG 已準備好",url);
  }catch{status("目前無法建立回顧圖片")}
 }

 async function saveVideo(button){
  if(recording)return;
  recording=true;button.disabled=true;
  button.textContent="讀取配樂…";
  try{
   const blob=await makePuzzifyVideo(data,abort.signal,amount=>{
    const text=`正在製作 ${Math.min(99,Math.floor(amount*100))}%`;
    if(button.isConnected&&button.textContent!==text)button.textContent=text;
   });
   if(abort.signal.aborted)return;
   const extension=blob.type==="video/mp4"?"mp4":"webm";
   download(blob,`Puzzify-2026-年度回顧.${extension}`);
   status(`影片已下載（${extension.toUpperCase()}）`);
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
   playback.volume=0;playback.currentTime=cue;fadeComplete=false;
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
  playback.pause();abort.abort();cancelAnimationFrame(clock);cancelAnimationFrame(fadeFrame);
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
