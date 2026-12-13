const puzzifyThemes={
 cover:["#d4ff56","#211138","#652bd6"],time:["#f68e79","#2b1938","#5a264a"],favorite:["#5426ae","#faf2df","#e8fe64"],
 ranking:["#253963","#ffefcc","#f0fb78"],skills:["#f4b745","#231939","#542b8d"],habits:["#f6cfdf","#331a45","#8d2b59"],
 love:["#62184f","#ffebdb","#ffaed3"],money:["#14433d","#fff3d4","#bbef89"],special:["#263067","#ffefda","#dcb9ff"],
 aura:["#30214b","#fff1de","#f6a0bb"],genre:["#ffe887","#301749","#652bad"],single:["#2f245d","#fff4dc","#ffac86"],
 person:["#241b3a","#fff2dc","#fdc3a2"],matches:["#d7e1ad","#2d1946","#603788"],summary:["#241b36","#fff5e6","#e4ff78"],
 outro:["#281f3e","#fff5e6","#e4ff78"],
};
const puzzifyChoruses=[49,23.6,26,21,17,53,5,47,51,20,49,7,39,38.2,24];
// Gains match the measured loudness of the opening excerpts.
const puzzifyVolumes=[.46,.99,.36,.55,.46,.23,.62,.23,.25,.54,.26,.70,.24,.24,.72];
const puzzifyMusicFade=3;
const puzzifyTrackName=winner=>String(winner+1).padStart(2,"0");
// 結果圖配色跟著插圖走：插圖主色偏亮 → 淺底深字；偏暗 → 深底淺字。
// 強調色取插圖第二色，不夠清楚就往文字色靠，直到對比度至少 4.5。
const puzzifyRGB=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
const puzzifyMix=(from,to,amount)=>{
 const a=puzzifyRGB(from),b=puzzifyRGB(to);
 return "#"+a.map((value,i)=>Math.round(value+(b[i]-value)*amount).toString(16).padStart(2,"0")).join("");
};
const puzzifyLuminance=hex=>{
 const [r,g,b]=puzzifyRGB(hex).map(value=>{value/=255;return value<=.03928?value/12.92:((value+.055)/1.055)**2.4});
 return .2126*r+.7152*g+.0722*b;
};
const puzzifyContrast=(a,b)=>{const x=puzzifyLuminance(a),y=puzzifyLuminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
function puzzifySummaryPalette(winner){
 const [main,second]=puzzifyPeople[winner].colors;
 const light=puzzifyLuminance(main)>.4;
 const base=light?puzzifyMix(main,"#ffffff",.5):puzzifyMix(main,"#0b0a14",.58);
 const ink=light?"#1d1830":"#fff5e6";
 const panel=puzzifyMix(base,ink,light?.1:.09);
 let accent=ink;
 search:for(const color of [second,main])for(let step=0;step<=10;step++){
  const candidate=puzzifyMix(color,ink,step*.1);
  if(Math.min(puzzifyContrast(candidate,base),puzzifyContrast(candidate,panel))>=4.5){accent=candidate;break search}
 }
 return {base,ink,accent,panel};
}

function puzzifyViewTheme(winner,kind){
 if(kind==="summary"){const palette=puzzifySummaryPalette(winner);return [palette.base,palette.ink,palette.accent]}
 const theme=puzzifyThemes[kind];
 if(!["person","aura","single"].includes(kind))return theme;
 const colors=puzzifyPeople[winner].colors;
 const tint=(from,to,mix)=>"#"+[1,3,5].map(i=>{
  const a=parseInt(from.slice(i,i+2),16),b=parseInt(to.slice(i,i+2),16);
  return Math.round(a+(b-a)*mix).toString(16).padStart(2,"0");
 }).join("");
 return [tint(theme[0],colors[0],.22),theme[1],tint("#ffeadb",colors[1],.30)];
}

function puzzifyReadyFonts(data){
 if(!document.fonts)return Promise.resolve();
 const text=JSON.stringify([data,puzzifyPeople[data.winner],puzzifyDimensions])+
  "PUZZIFY WRAPPED 0123456789分秒年度人格單曲今年留下的紀錄最合拍最不合拍待確認資產已轉移禁止移動品質合格感謝遊玩歡迎把年度回顧分享到IG分享時標註我們"+puzzifyDisclaimer;
 const glyphs=[...new Set(text)].join("");
 return Promise.allSettled([700,900].map(weight=>document.fonts.load(`${weight} 40px ${puzzifyFont}`,glyphs)));
}

function puzzifyCanvas(card,data,animate=1) {
 const canvas=document.createElement("canvas");
 canvas.width=1080;canvas.height=1920;
 puzzifyPaint(canvas,card,data,animate);
 return canvas;
}

function puzzifyPaint(canvas,card,data,animate=1) {
 const ctx=canvas.getContext("2d"),w=canvas.width,h=canvas.height;
 const person=puzzifyPeople[data.winner],kind=card?.kind||"summary";
 const [base,ink,accent]=puzzifyViewTheme(data.winner,kind);
 const accent2=["aura","genre","person","summary","single","matches"].includes(kind)?person.colors[0]:accent;
 ctx.fillStyle=base;ctx.fillRect(0,0,w,h);
 ctx.save();ctx.translate(w*.74,0);ctx.rotate(-.25);ctx.fillStyle=accent2+"34";ctx.fillRect(0,-20,280,h*1.45);ctx.restore();
 ctx.save();ctx.translate(w-10,295);ctx.rotate(-.4);ctx.strokeStyle=accent+"58";ctx.lineWidth=4;
 for(let i=0;i<12;i++){ctx.beginPath();ctx.ellipse(0,0,130+i*37,70+i*24,.38,0,2*Math.PI);ctx.stroke()}
 ctx.restore();ctx.fillStyle=ctx.createPattern(puzzifyGrain(),"repeat");ctx.fillRect(0,0,w,h);
 const box=(x,y,width,height,r,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,width,height,r);ctx.fill()};
 const type=(text,x,y,size,color=ink,weight=750,width=w)=>{ctx.font=`${weight} ${size}px ${puzzifyFont}`;ctx.fillStyle=color;ctx.fillText(text,x,y,width)};
 function fitLines(text,size,width,limit,weight){
  ctx.font=`${weight} ${size}px ${puzzifyFont}`;
  if(limit===1)return [String(text)];
  const words=copyChunks(String(text));
  const lines=[];let line="";
  for(const word of words){
   if(line&&ctx.measureText(line+word).width>width){lines.push(line.trimEnd());line=""}
   line+=line?word:word.trimStart();
  }
  if(line)lines.push(line.trim());
  const fitted=lines.slice(0,limit);
  if(lines.length>limit){
   const last=limit-1;
   while(fitted[last]&&ctx.measureText(fitted[last]+"…").width>width)fitted[last]=fitted[last].slice(0,-1);
   fitted[last]+="…";
  }
  return fitted;
 }
 function wrap(text,x,y,size,width,leading=size*1.37,limit=5,color=ink,weight=750){
  const lines=fitLines(text,size,width,limit,weight);
  lines.forEach((line,i)=>type(line,x,y+i*leading,size,color,weight,width));
  return y+lines.length*leading;
 }
 const footer=h-72;

 if(kind==="outro"){
  ctx.textAlign="center";
  type("感謝遊玩",w/2,814,110,ink,900,w-140);
  box(w/2-45,875,90,5,2,accent);
  type("歡迎把年度回顧分享到 IG",w/2,1005,45,ink,750,w-140);
  type("分享時標註我們",w/2,1089,37,ink,650,w-140);
  type("@mbti_survivalguide",w/2,1185,56,accent,900,w-140);
  return;
 }

 if(!card){
  const palette=puzzifySummaryPalette(data.winner),panel=palette.panel;
  ctx.fillStyle=palette.base;ctx.fillRect(0,0,w,h);
  ctx.globalAlpha=.6;ctx.fillStyle=ctx.createPattern(puzzifyGrain(),"repeat");ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;
  const left=80,right=1000,column=right-left;
  const rule=y=>box(left,y,column,2,0,ink+"3b");
  const artY=155,normalArtHeight=331,scoreWidth=172,scoreGap=15;
  const titleSize=person.name.length>=9?75:88;
  const description=fitLines(systemCopy(person.description),34,column,3,650);
  const songX=left+184,songWidth=right-songX-24;
  const song=fitLines(person.song,34,songWidth,3,850);
  const artist=fitLines(person.artist,25,songWidth,2,700);
  const atmosphere=fitLines(`${person.genre}  ·  ${person.aura}`,25,songWidth,2,700);
  const songHeight=Math.max(198,72+song.length*41+artist.length*31+atmosphere.length*33+22);
  const factRows=data.facts.map(fact=>fitLines(fact,29,column-62,2,650));
  const remarks=fitLines(systemCopy(person.remark),26,column,2,650);
  const groups=[
   {id:"song",height:songHeight,gap:32,share:2},
   {id:"scores",height:172,gap:36,share:3},
   ...(factRows.length?[{id:"facts",height:48+factRows.reduce((sum,lines)=>sum+lines.length*39+10,0),gap:29,share:2}]:[]),
   {id:"pair",height:78,gap:24,share:1},
   {id:"remarks",height:remarks.length*38+5,gap:20,share:1},
  ];
  const bottom=1744;
  const identityHeight=183+description.length*50;
  const required=groups.reduce((sum,section)=>sum+section.height+section.gap,0);
  const artHeight=Math.min(normalArtHeight,bottom-artY-identityHeight-required);
  const extra=bottom-artY-artHeight-identityHeight-required;
  const shares=groups.reduce((sum,section)=>sum+section.share,0);
  let cursor=artY+artHeight+identityHeight;
  const position={};
  for(const section of groups){
   cursor+=section.gap+extra*section.share/shares;
   position[section.id]=cursor;
   cursor+=section.height;
  }

  type("PUZZIFY / 2026",left,113,49,accent,900);
  ctx.textAlign="right";type("年度人格",right,112,28,ink,800);ctx.textAlign="left";
  ctx.save();ctx.beginPath();ctx.roundRect(left,artY,column,artHeight,12);ctx.clip();
  puzzifyArt(ctx,data.winner,left,artY,column,artHeight,{banner:true});
  ctx.restore();
  const artBottom=artY+artHeight;
  wrap(data.name,left,artBottom+51,29,column,36,1,accent,800);
  wrap(person.name,left-3,artBottom+147,titleSize,column,97,1,ink,900);
  description.forEach((line,i)=>type(line,left,artBottom+215+i*50,34,ink,650,column));

  const songTop=position.song;
  box(left,songTop,column,songHeight,14,panel);
  puzzifyArt(ctx,data.winner,left+22,songTop+(songHeight-132)/2,132,132);
  type("年度單曲",songX,songTop+38,23,accent,850);
  let y=songTop+82;
  for(const line of song){type(line,songX,y,34,ink,850,songWidth);y+=41}
  for(const line of artist){type(line,songX,y,25,ink,700,songWidth);y+=31}
  y+=6;
  for(const line of atmosphere){type(line,songX,y,25,accent,700,songWidth);y+=33}

  const scoresTop=position.scores;
  type("五維分數",left,scoresTop+29,30,accent,900);
  data.scores.forEach((score,i)=>{
   const x=left+i*(scoreWidth+scoreGap),cardTop=scoresTop+49;
   box(x,cardTop,scoreWidth,117,9,panel);
   type(puzzifyDimensions[i],x+14,cardTop+33,24,ink,700);
   type(String(score),x+14,cardTop+85,49,ink,900);
   box(x+14,cardTop+99,scoreWidth-28,5,2,ink+"40");
   box(x+14,cardTop+99,Math.max(1,(scoreWidth-28)*score/100),5,2,accent);
  });
  if(factRows.length){
   y=position.facts+28;
   type("今年留下的紀錄",left,y,28,accent,900);y+=45;
   for(const [i,lines] of factRows.entries()){
    type(String(i+1).padStart(2,"0"),left,y,22,accent,800);
    for(const line of lines){type(line,left+56,y,29,ink,650,column-62);y+=39}
    y+=10;
   }
  }
  rule(position.pair);
  type("最合拍",left,position.pair+30,24,accent,850);type("最不合拍",left+478,position.pair+30,24,accent,850);
  type(puzzifyPeople[person.with].name,left,position.pair+70,29,ink,850);
  type(puzzifyPeople[person.against].name,left+478,position.pair+70,29,ink,850);
  remarks.forEach((line,i)=>type(line,left,position.remarks+28+i*38,26,ink,650,column));
  type(puzzifyDisclaimer,left,footer-52,23,ink,650);
  rule(footer-28);
  type("《MBTI生存指南》  @mbti_survivalguide",left,footer+21,27,accent,850);
  return;
 }

 const left=76,right=1004,span=right-left;
 const line=(y)=>box(left,y,span,2,0,ink+"48");
 const smallStamp=kind!=="cover"?"PUZZIFY / 2026":"WRAPPED / 2026";
 type(smallStamp,left,191,32,ink,850);
 line(224);
 type("《MBTI生存指南》  @mbti_survivalguide",left,footer-37,28,ink,700);
 let y=342;
 type(card.label,left,y,42,accent,850);
 if(kind==="cover"){
  ctx.save();ctx.translate(870,1310);ctx.rotate(-.34);
  type("26",-510,0,510,accent+"22",900);ctx.restore();
  ["您的 2026","年度回顧"].forEach((line,i)=>type(line,left-4,510+i*140,128,ink,900));
  puzzifySymbol(ctx,"cover",210,780,665,"#7951d2","#302143");
  wrap(card.detail?.[0]||"",left,1578,39,span,57,2,ink,750);
  return;
 }
 if(kind==="time"){
  const duration=puzzifyDuration(Math.max(0,Number(card.counter??data.time)||0));
  ctx.font=`900 137px ${puzzifyFont}`;
  const width=ctx.measureText(duration).width;
  const fontSize=Math.floor(Math.min(137,137*span/Math.max(1,width)));
  ctx.font=`900 ${fontSize}px ${puzzifyFont}`;
  ctx.fillStyle=ink;
  ctx.fillText(puzzifyDuration((Number(card.counter??data.time)||0)*animate),left,704,span);
  ctx.save();ctx.translate(547,1100);
  for(let i=0;i<36;i++){ctx.rotate(Math.PI/18);ctx.fillStyle=i%3===0?accent:accent+"64";ctx.fillRect(-4,177,8,i%3===0?45:22)}
  ctx.beginPath();ctx.arc(0,0,171,0,2*Math.PI);ctx.strokeStyle=ink+"60";ctx.lineWidth=3;ctx.stroke();
  ctx.rotate(-Math.PI/2+animate*Math.PI*1.85);
  ctx.fillStyle=ink;ctx.beginPath();ctx.roundRect(-16,-7,167,14,7);ctx.fill();ctx.restore();
  y=1512;
 }else{
  const size=kind==="person"?95:kind==="single"?74:card.title.length<12?93:69;
  y=wrap(card.title,left-2,514,size,span,Math.ceil(size*1.18),3,ink,900)+14;
  if(kind==="person"||kind==="single"){
   const ah=kind==="person"?455:672;
   ctx.save();ctx.beginPath();ctx.roundRect(left,y-37,span,ah,18);ctx.clip();
   const sourceHeight=span*320/360;
   puzzifyArt(ctx,data.winner,left,y-37+(ah-sourceHeight)/2,span,sourceHeight);
   ctx.restore();y+=ah+18;
  }else if(!card.rows?.length&&kind!=="skills"&&kind!=="habits"){
   const a=kind==="aura"?person.colors[0]:accent;
   const b=kind==="aura"?person.colors[1]:accent2;
   const size=kind==="favorite"?503:520;
   puzzifySymbol(ctx,kind,(w-size)/2,y,size,a,b);y+=size+62;
  }
 }
 const detail=kind==="matches"?[]:card.detail||[];
 if(kind==="skills"||kind==="habits"){
  y+=37;
  for(const lineText of detail){
   box(left,y-34,12,31,4,accent);
   y=wrap(systemCopy(lineText),left+38,y,43,span-38,62,2,ink,750)+32;
  }
 }else if(kind==="favorite"&&card.counter){
  y=wrap(`您今年主動播放了 ${Math.floor(card.counter*animate)} 次`,left,y,44,span,64,2,ink,900)+12;
  for(const line of detail.slice(1))y=wrap(systemCopy(line),left,y,34,span,47,2,ink,700);
 }else for(const line of detail)y=wrap(systemCopy(line),left,y,kind==="person"?36:40,span,kind==="person"?50:57,3,ink,720)+9;
 if(card.rows?.length){
  if(kind==="person"){
   y+=16;
   card.rows.forEach(([label,value],i)=>{
    const x=left+i*187;
    box(x,y-32,171,125,11,ink+"20");
    type(label,x+11,y+1,29,ink,800);type(value,x+11,y+53,58,ink,900);
    box(x+11,y+70,148,6,3,ink+"37");box(x+11,y+70,Math.max(1,148*Number(value)/100),6,3,accent2);
   });
  }else if(kind==="matches"){
   y+=55;
   card.rows.forEach(([label,value],i)=>{
    box(left,y-44,span,284,18,i===0?"#f8fad379":"#7a5aab33");
    type(label,left+35,y+18,36,accent,900);
    type(value,left+35,y+104,61,ink,900);
    wrap(card.detail?.[i]||"",left+35,y+177,37,span-70,51,2,ink,700);
    ctx.save();ctx.translate(right-120,y+41);ctx.rotate(i?-.39:.30);
    ctx.lineWidth=5;ctx.strokeStyle=accent;ctx.beginPath();ctx.roundRect(-33,-14,52,29,13);ctx.roundRect(i?16:-3,4,51,29,13);ctx.stroke();ctx.restore();
    y+=321;
   });
  }else{
   const total=Number(String(card.rows[0]?.[1]||0).replaceAll(",",""))||1;
   y+=31;
   const spare=(card.note?footer-149:footer-118)-(y-45);
   const step=Math.min(kind==="money"?126:146,Math.max(70,Math.floor(spare/card.rows.length)));
   for(const [i,[label,value]] of card.rows.entries()){
    box(left,y-45,span,step-10,11,ink+"19");
    if(kind==="ranking"){
     const width=Math.min(span,span*(Number(String(value).replaceAll(",",""))||0)/total);
     box(left,y-45,width,step-10,11,accent+"30");
     type(String(i+1).padStart(2,"0"),left+18,y+14,28,accent,900);
    }
    const baseline=y+13+Math.max(0,step-94)*.37;
    type(label,left+(kind==="ranking"?93:23),baseline,kind==="ranking"?46:37,ink,800);
    ctx.textAlign="right";type(value,right-22,baseline+1,kind==="ranking"?47:39,accent,900);ctx.textAlign="left";
    y+=step;
   }
  }
 }
 if(card.note)wrap(card.note,left,footer-102,27,span,35,2,ink,600);
}

function puzzifyRenderer(canvas,data){
 const ctx=canvas.getContext("2d");
 const frame=document.createElement("canvas");
 frame.width=canvas.width;frame.height=canvas.height;
 let cachedCard=-1,cachedCount=-1;
 return (index,elapsed,motion=true,refresh=false)=>{
  const card=data.cards[index]||null;
  const counting=motion&&(card?.kind==="time"||card?.kind==="favorite"&&card.counter);
  const tick=counting?Math.min(15,Math.floor(elapsed*21)):15;
  if(refresh||index!==cachedCard||tick!==cachedCount){
   const progress=1-(1-tick/15)**3;
   puzzifyPaint(frame,card,data,progress);
   cachedCard=index;cachedCount=tick;
  }
  const intro=motion&&card?Math.min(1,elapsed/.31):1;
  if(intro<1){
   ctx.fillStyle=puzzifyViewTheme(data.winner,card.kind)[0];ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.globalAlpha=.55+.45*intro;
   ctx.drawImage(frame,0,Math.round((1-intro)**2*39));
   ctx.globalAlpha=1;
  }else ctx.drawImage(frame,0,0);
 };
}

function puzzifyBlob(canvas){
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("無法建立圖片")),"image/png"));
}

function puzzifyExportAudio(winner,signal){
 // A local file can load a classic script. Chrome blocks routing file:// media elements into Web Audio.
 window.puzzifyAudioClips??={};
 return new Promise((resolve,reject)=>{
  const script=document.createElement("script"),key=winner+1;
  const cleanup=()=>{
   signal.removeEventListener("abort",cancel);
   script.remove();
   delete window.puzzifyAudioClips[key];
  };
  const cancel=()=>{cleanup();reject(new DOMException("取消匯出","AbortError"))};
  script.onload=()=>{
   const encoded=window.puzzifyAudioClips[key];
   cleanup();
   if(!encoded){reject(new Error("無法讀取這首歌的副歌片段"));return}
   resolve(Uint8Array.from(atob(encoded),character=>character.charCodeAt(0)).buffer);
  };
  script.onerror=()=>{cleanup();reject(new Error("找不到這首歌的副歌片段"))};
  script.src=`assets/puzzify/clip-${puzzifyTrackName(winner)}.js`;
  if(signal.aborted){cancel();return}
  signal.addEventListener("abort",cancel,{once:true});
  document.head.append(script);
 });
}

// 影片時間軸：每張卡片的起點（秒）、結尾卡片與總長度
function puzzifyVideoTimeline(data){
 const outroStart=27.5,length=outroStart+3.5;
 const weights=data.cards.map(card=>card.kind==="person"?1.4:card.kind==="cover"?1.12:1);
 const scale=outroStart/weights.reduce((sum,w)=>sum+w,0);
 const entries=[0];
 weights.slice(0,-1).forEach(weight=>entries.push(entries.at(-1)+weight*scale));
 entries.push(outroStart);
 return {length,entries,videoData:{...data,cards:[...data.cards,{kind:"outro"}]}};
}

async function puzzifyClipBytes(winner,signal){
 // 回顧播放時已經下載過副歌片段的話，直接沿用
 if(typeof puzzifyClipURLs!=="undefined"&&puzzifyClipURLs.has(winner)){
  const url=await puzzifyClipURLs.get(winner);
  if(url){try{return await (await fetch(url)).arrayBuffer()}catch{}}
 }
 return puzzifyExportAudio(winner,signal);
}

function puzzifyLoadMuxer(){
 if(window.Mp4Muxer)return Promise.resolve();
 return new Promise((resolve,reject)=>{
  const script=document.createElement("script");
  script.src="vendor/mp4-muxer.js";
  script.onload=()=>window.Mp4Muxer?resolve():reject(new Error("無法載入影片元件"));
  script.onerror=()=>reject(new Error("無法載入影片元件"));
  document.head.append(script);
 });
}

async function puzzifyCodecConfigs(sampleRate,channels){
 if(typeof VideoEncoder==="undefined"||typeof AudioEncoder==="undefined"||typeof VideoFrame==="undefined"||typeof AudioData==="undefined")return null;
 let video=null,audio=null;
 for(const codec of ["avc1.640028","avc1.4d0028","avc1.42002a"]){
  const config={codec,width:1080,height:1920,bitrate:4500000,framerate:24,avc:{format:"avc"}};
  try{if((await VideoEncoder.isConfigSupported(config)).supported){video=config;break}}catch{}
 }
 const audioConfig={codec:"mp4a.40.2",sampleRate,numberOfChannels:channels,bitrate:160000};
 try{if((await AudioEncoder.isConfigSupported(audioConfig)).supported)audio=audioConfig}catch{}
 return video&&audio?{video,audio}:null;
}

// 用 WebCodecs 逐格編碼成一般 MP4：時間長度寫在檔頭，相簿的進度條才會正確；
// 而且不必即時錄製，比實際長度快得多。
async function makePuzzifyVideoEncoded(data,signal,progress,bytes){
 const abortError=()=>new DOMException("取消匯出","AbortError");
 const OfflineContext=window.OfflineAudioContext||window.webkitOfflineAudioContext;
 if(!OfflineContext)return null;
 const decoded=await new OfflineContext(2,1,44100).decodeAudioData(bytes.slice(0));
 const sampleRate=decoded.sampleRate,channels=Math.min(2,decoded.numberOfChannels);
 const configs=await puzzifyCodecConfigs(sampleRate,channels);
 if(!configs)return null;
 await puzzifyLoadMuxer();
 await puzzifyReadyFonts(data);
 if(signal.aborted)throw abortError();

 const {length,entries,videoData}=puzzifyVideoTimeline(data);
 // 音樂淡入淡出（與原本錄製版相同）
 const mixer=new OfflineContext(channels,Math.ceil(length*sampleRate),sampleRate);
 const song=mixer.createBufferSource(),gain=mixer.createGain(),volume=puzzifyVolumes[data.winner];
 song.buffer=decoded;
 gain.gain.setValueAtTime(0,0);
 gain.gain.linearRampToValueAtTime(volume,puzzifyMusicFade);
 gain.gain.setValueAtTime(volume,length-puzzifyMusicFade);
 gain.gain.linearRampToValueAtTime(0,length);
 song.connect(gain).connect(mixer.destination);
 song.start(0);
 const mixed=await mixer.startRendering();
 if(signal.aborted)throw abortError();

 const target=new Mp4Muxer.ArrayBufferTarget();
 const muxer=new Mp4Muxer.Muxer({target,fastStart:"in-memory",firstTimestampBehavior:"offset",
  video:{codec:"avc",width:1080,height:1920,frameRate:24},
  audio:{codec:"aac",numberOfChannels:channels,sampleRate}});
 let failure=null;
 const videoEncoder=new VideoEncoder({output:(chunk,meta)=>muxer.addVideoChunk(chunk,meta),error:error=>{failure=error}});
 const audioEncoder=new AudioEncoder({output:(chunk,meta)=>muxer.addAudioChunk(chunk,meta),error:error=>{failure=error}});
 try{
  videoEncoder.configure(configs.video);
  audioEncoder.configure(configs.audio);

  const block=4096;
  for(let start=0;start<mixed.length;start+=block){
   const frames=Math.min(block,mixed.length-start),planar=new Float32Array(frames*channels);
   for(let c=0;c<channels;c++)planar.set(mixed.getChannelData(c).subarray(start,start+frames),c*frames);
   const chunk=new AudioData({format:"f32-planar",sampleRate,numberOfFrames:frames,numberOfChannels:channels,timestamp:Math.round(start/sampleRate*1e6),data:planar});
   audioEncoder.encode(chunk);chunk.close();
  }
  await audioEncoder.flush();
  progress(.08);

  const canvas=document.createElement("canvas");
  canvas.width=1080;canvas.height=1920;
  const render=puzzifyRenderer(canvas,videoData),fps=24,total=Math.ceil(length*fps);
  for(let i=0;i<total;i++){
   if(signal.aborted)throw abortError();
   if(failure)throw failure;
   const time=i/fps,index=Math.max(0,entries.findLastIndex(start=>start<=time));
   render(index,Math.max(0,time-entries[index]));
   const frame=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});
   videoEncoder.encode(frame,{keyFrame:i%(fps*2)===0});
   frame.close();
   if(videoEncoder.encodeQueueSize>6||i%6===0){
    progress(.08+.9*i/total);
    await new Promise(resolve=>setTimeout(resolve,0));
   }
  }
  await videoEncoder.flush();
  if(failure)throw failure;
  muxer.finalize();
  progress(1);
  return new Blob([target.buffer],{type:"video/mp4"});
 }finally{
  if(videoEncoder.state!=="closed")videoEncoder.close();
  if(audioEncoder.state!=="closed")audioEncoder.close();
 }
}

async function makePuzzifyVideo(data,signal,progress) {
 const bytes=await puzzifyClipBytes(data.winner,signal);
 if(signal.aborted)throw new DOMException("取消匯出","AbortError");
 try{
  const encoded=await makePuzzifyVideoEncoded(data,signal,progress,bytes);
  if(encoded)return encoded;
 }catch(error){
  if(error.name==="AbortError")throw error;
  console.warn("WebCodecs 匯出失敗，改用即時錄製",error);
 }
 return makePuzzifyVideoRecorded(data,signal,progress,bytes);
}

// 舊瀏覽器的備用方案：即時錄製（檔頭沒有總長度，部分相簿顯示的秒數可能不準）
async function makePuzzifyVideoRecorded(data,signal,progress,bytes) {
 const canvas=document.createElement("canvas");
 canvas.width=1080;canvas.height=1920;
 const AudioEngine=window.AudioContext||window.webkitAudioContext;
 if(!canvas.captureStream||typeof MediaRecorder==="undefined"||!AudioEngine)throw new Error("此瀏覽器目前無法匯出有配樂的年度影片");
 const music=new AudioEngine();
 let stream,recorder,animation=0;
 try{
  await music.resume();
  const buffer=await music.decodeAudioData(bytes.slice(0));
  if(signal.aborted)throw new DOMException("取消匯出","AbortError");
  const destination=music.createMediaStreamDestination(),song=music.createBufferSource(),gain=music.createGain();
  song.buffer=buffer;
  gain.gain.value=0;
  song.connect(gain).connect(destination);
  stream=canvas.captureStream(24);
  stream.addTrack(destination.stream.getAudioTracks()[0]);
  const formats=["video/mp4;codecs=avc1.42001f,mp4a.40.2","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"];
  for(const mimeType of formats.filter(type=>MediaRecorder.isTypeSupported(type))){
   try{recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:4500000,audioBitsPerSecond:160000});break}catch{}
  }
  if(!recorder)throw new Error("此瀏覽器目前無法匯出有配樂的年度影片");
  await puzzifyReadyFonts(data);
  const {length,entries,videoData}=puzzifyVideoTimeline(data);
  const render=puzzifyRenderer(canvas,videoData),track=stream.getVideoTracks()[0],parts=[];
  return await new Promise((resolve,reject)=>{
   const cancel=()=>{if(recorder.state!=="inactive")recorder.stop();reject(new DOMException("取消匯出","AbortError"))};
   signal.addEventListener("abort",cancel,{once:true});
   recorder.ondataavailable=event=>{if(event.data.size)parts.push(event.data)};
   recorder.onerror=()=>{signal.removeEventListener("abort",cancel);reject(new Error("瀏覽器無法完成影片錄製"))};
   recorder.onstop=()=>{
    signal.removeEventListener("abort",cancel);
    if(signal.aborted)return;
    const type=(recorder.mimeType||parts[0]?.type||"video/webm").split(";")[0];
    if(!parts.length){reject(new Error("瀏覽器未產生影片內容"));return}
    resolve(new Blob(parts,{type}));
   };
   if(signal.aborted){cancel();return}
   render(0,0);
   recorder.start(500);
   const began=music.currentTime;
   const volume=puzzifyVolumes[data.winner];
   gain.gain.setValueAtTime(0,began);
   gain.gain.linearRampToValueAtTime(volume,began+puzzifyMusicFade);
   gain.gain.setValueAtTime(volume,began+length-puzzifyMusicFade);
   gain.gain.linearRampToValueAtTime(0,began+length);
   song.start(began);
   const draw=()=>{
    const elapsed=music.currentTime-began,index=entries.findLastIndex(time=>time<=elapsed);
    render(Math.max(0,index),Math.max(0,elapsed-entries[Math.max(0,index)]));
    track.requestFrame?.();
    progress(Math.min(1,elapsed/length));
    if(elapsed>=length){recorder.stop();return}
    animation=setTimeout(draw,42);
   };
   draw();
  });
 }finally{
  clearTimeout(animation);
  stream?.getTracks().forEach(track=>track.stop());
  void music.close();
 }
}
