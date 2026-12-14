const gameGlyph = `<svg class="love-glyph" viewBox="0 0 112 112" aria-hidden="true">
 <g fill="none" stroke="currentColor" stroke-width="3.1" stroke-linecap="round" stroke-linejoin="round">
  <path d="M25 16Q55 15 81 6M30 19l4 8m13-10 3 8m23-13-5 11M22 37l4-8 62-3 6 10M55 28l-2 9m-20 2 39-4"/>
  <path d="M24 39l-8 14 7-2-7 15 9-3m-6 9-3 7m9-8-1 8m54-42 9 12-9 1 10 13-11-2m7 8 5 8m-12-7v9" stroke-width="2.7"/>
  <path d="M30 46h17m-13 4v9h12v-9m-20 15h24M30 70h15v12H29Zm37-25 15-1m-13 7v8h11v-9m-18 15h24M65 70h15v12H66Z"/>
  <path d="M57 43l-5 10 7 2-6 9m7 3-5 10-5-2m-34 11q23 4 42 1 24-4 38-3M31 93l-4 7m17-7q-3 9 7 12 12 5 20-6m-14-7 2 5m20-5 5 5"/>
 </g></svg>`;

function systemCopy(text){
 return String(text).replace(/。+(?=\s*(?:$|\r?\n|[」』]))/gu,"").replace(/。+/gu,"，");
}

const copySegmenter=typeof Intl.Segmenter==="function"?new Intl.Segmenter("zh-Hant",{granularity:"word"}):null;

function copyChunks(text){
 text=String(text).replace(/\s*\r?\n\s*/gu," ");
 const characters=Array.from(text),letters=[],commas=[];
 const counts=[0];
 const joined=new Set();
 const keep=(from,to)=>{
  for(let i=from+1;i<to;i++)joined.add(i);
 };
 for(const [i,char] of characters.entries()){
  if(/[\p{L}\p{N}]/u.test(char))letters.push(i);
  if(/[，、,。！？!?：:；;）)」』】》〉％%…]/u.test(char))joined.add(i);
  if(/[「『【《〈（(]/u.test(char))joined.add(i+1);
  if(char==="的"&&/\p{Script=Han}/u.test(characters[i-1]||""))joined.add(i);
  if(/[，、,！？!?]/u.test(char)&&letters.length>=2)keep(letters.at(-2),i+1);
  if(/[，、,]/u.test(char))commas.push(i);
  counts.push(letters.length);
 }
 // 可以在逗號後換行，也可以繼續讀下去，但別讓逗號後只有一個字留在上一行
 for(const comma of commas){
  const secondLetter=letters[counts[comma+1]+1];
  if(secondLetter!==undefined)keep(comma+1,secondLetter+1);
 }
 const keepMatch=({index,segment})=>{
  const start=Array.from(text.slice(0,index)).length;
  keep(start,start+Array.from(segment).length);
 };
 if(copySegmenter){
  for(const part of copySegmenter.segment(text))if(part.isWordLike&&part.segment.length>1)keepMatch(part);
 }
 const keepRuns=[
  /[A-Za-z0-9]+(?:[.,'’:/-][A-Za-z0-9]+)*|ㄏㄐㄌㄧ|別無選擇|∪･ω･∪♥/gu,
  /[0-9零〇一二兩三四五六七八九十百千萬億]+[ \u3000]*(?:美元|美金|小時|分鐘|公克|[歲秒元顆次張天個位])/gu,
  /聖誕老人|百萬獎牌|百萬\s*YouTuber|黃氏兄弟|全家入店鈴聲|自由落體|排行榜|高麗菜|配成一組|人際關係|其他人/gu,
  /霍金輪椅|花椒滷鴨|皇家禮衣|黃金鯉魚|邪惡黑貓|野獸先生|瑪利亞凱莉/gu,
 ];
 for(const pattern of keepRuns){
  for(const match of text.matchAll(pattern))keepMatch({index:match.index,segment:match[0]});
 }
 const chunks=[];
 let start=0;
 // 每個可換行的片段至少五個字，前後的標點不計入字數
 while(letters.length-counts[start]>=10){
  const remaining=letters.length-counts[start];
  const target=counts[start]+remaining/Math.floor(remaining/5);
  let boundary=-1,cost=Infinity;
  for(let end=start+1;end<characters.length;end++){
   if(counts[end]>letters.length-5)break;
   if(counts[end]-counts[start]<5||joined.has(end)||/\s/u.test(characters[end-1]))continue;
   const difference=Math.abs(counts[end]-target)-(/[，、,！？!?]/u.test(characters[end-1])?.25:0);
   if(difference<cost){boundary=end;cost=difference}
  }
  if(boundary===-1)break;
  chunks.push(characters.slice(start,boundary).join(""));
  start=boundary;
 }
 if(start<characters.length)chunks.push(characters.slice(start).join(""));
 return chunks;
}

const escapeGameCopy=text=>text.replace(/[&<>]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[char]);

function balancedCopy(text,{literal=false}={}){
 const value=literal?String(text):systemCopy(text);
 return copyChunks(value).map(chunk=>{
  const html=escapeGameCopy(chunk);
  // 用自訂標籤而不是 span，避免被「某元素裡的 span」這類樣式規則誤套
  return chunk.length>1?`<copy-chunk class="keep-together">${html}</copy-chunk>`:html;
 }).join("<wbr>");
}

// 斷行規則套用到畫面上所有「只有純文字」的元素，不限特定標籤或 class
function watchSystemCopy(root){
 const excluded="[data-natural-copy],.story-announcement,.visually-hidden,.keep-together,svg,script,style,textarea,option,title";
 function format(node){
  if(node.nodeType!==Node.ELEMENT_NODE||node.childElementCount||node.closest(excluded)||!/[\p{Script=Han}]/u.test(node.textContent))return;
  const html=balancedCopy(node.textContent,{literal:!!node.closest("[data-literal-copy]")});
  if(html!==node.innerHTML)node.innerHTML=html;
 }
 const formatTree=node=>{
  if(node.nodeType!==Node.ELEMENT_NODE)return;
  format(node);
  node.querySelectorAll("*").forEach(format);
 };
 const observer=new MutationObserver(changes=>{
  const pending=new Set();
  for(const change of changes){
   const element=change.target.nodeType===Node.ELEMENT_NODE?change.target:change.target.parentElement;
   if(element)pending.add(element);
   for(const node of change.addedNodes)if(node.nodeType===Node.ELEMENT_NODE)pending.add(node);
  }
  for(const node of pending)if(root.contains(node))formatTree(node);
 });
 observer.observe(root,{subtree:true,childList:true,characterData:true});
 formatTree(root);
}

const fishSilhouette=`<path d="M47 145C63 104 85 64 124 56C154 51 179 66 191 86C193 89 191 92 187 93C156 102 124 111 98 116C88 119 83 122 81 129C79 137 84 142 90 142C94 142 95 136 103 132C129 117 160 103 187 97C201 92 204 110 204 122C204 159 166 184 123 185C102 185 83 180 67 171C58 166 54 176 46 175C38 174 42 168 44 165C41 164 35 162 37 155C38 151 41 148 47 145Z" fill="#ffb656"/>`;
const woodenFish = `<svg class="fish-art" viewBox="18 9 232 188" aria-hidden="true">
 <g class="fish-body">${fishSilhouette}</g>
 <g class="fish-stick">
  <path d="M167 53 239 20" fill="none" stroke="#703d34" stroke-width="13" stroke-linecap="round"/>
  <path d="M168 50 238 18" fill="none" stroke="#9f6142" stroke-width="8" stroke-linecap="round"/>
  <ellipse cx="163" cy="53" rx="14" ry="11" transform="rotate(-25 163 53)" fill="#884637"/>
  <path d="M154 52Q157 47 163 47" stroke="#c47b53" stroke-width="3" fill="none" stroke-linecap="round"/>
 </g>
</svg>`;

const costumeArt={
 heart:`<path fill="#e94884" d="M533 656 454 580C421 541 452 495 496 508Q516 514 533 535Q550 514 570 508C614 495 645 541 612 580ZM780 656 701 580C668 541 699 495 743 508Q763 514 780 535Q797 514 817 508C861 495 892 541 859 580Z"/><path d="M464 544Q476 522 498 535m213 9q12-22 34-9" fill="none" stroke="#ffb9d1" stroke-width="16" stroke-linecap="round"/>`,
 shadow:`<rect x="474" y="479" width="130" height="201" rx="65" fill="#3a3456"/><rect x="708" y="479" width="132" height="201" rx="66" fill="#3a3456"/>`,
 space:`<path d="M125 720C14 616 27 393 128 239 218 104 391 26 651 19 912 20 1084 96 1176 237 1278 393 1300 620 1186 724 1136 772 1069 808 1007 824H302C235 806 174 769 125 720Z" fill="#96e3ff" fill-opacity=".12" stroke="#5689b4" stroke-width="30"/><path d="M125 720C14 616 27 393 128 239 218 104 391 26 651 19 912 20 1084 96 1176 237 1278 393 1300 620 1186 724 1136 772 1069 808 1007 824H302C235 806 174 769 125 720Z" fill="none" stroke="#dcf7ff" stroke-width="16"/><path d="M132 425Q171 246 337 159m-223 345 2-28" fill="none" stroke="#fff" stroke-opacity=".88" stroke-width="24" stroke-linecap="round"/><path d="M267 827H1042L1032 858Q1026 879 1006 879H304Q283 879 276 858Z" fill="#6997bb"/><path d="M258 775Q654 800 1051 775L1043 822Q1039 849 1014 849H294Q269 849 265 822Z" fill="#badbea"/><rect x="610" y="799" width="90" height="36" rx="12" fill="#efc748"/>`,
 heaven:`<ellipse cx="653" cy="133" rx="242" ry="49" transform="rotate(-8 653 133)" fill="none" stroke="#d69233" stroke-width="24"/><ellipse cx="653" cy="119" rx="241" ry="47" transform="rotate(-8 653 119)" fill="none" stroke="#ffe274" stroke-width="21"/>`,
 hell:`<path d="M428 296Q317 249 326 110Q404 184 466 164L482 248ZM884 296Q995 249 986 110Q908 184 846 164L830 248Z" fill="#e34b59" stroke="#922943" stroke-width="19" stroke-linejoin="round"/>`,
};
const costumeWings={
 heaven:`<path d="M383 925Q153 967 61 800Q142 817 171 801Q63 765 34 669Q203 684 299 776Q345 816 383 925ZM929 925Q1159 967 1251 800Q1170 817 1141 801Q1249 765 1278 669Q1109 684 1013 776Q967 816 929 925Z" fill="#eef7ff" stroke="#a0c6ea" stroke-width="17" stroke-linejoin="round"/><path d="M89 764Q156 809 230 803m-120 39q74 35 125 24m988-102q-67 45-141 39m120 39q-74 35-125 24" fill="none" stroke="#c2daf2" stroke-width="15" stroke-linecap="round"/>`,
 hell:`<path d="M365 942Q243 861 128 953Q159 861 61 773Q192 751 339 857ZM947 942Q1069 861 1184 953Q1153 861 1251 773Q1120 751 973 857Z" fill="#bf3858" stroke="#782942" stroke-width="19" stroke-linejoin="round"/><path d="M114 782Q191 804 225 889m973-107q-77 22-111 107" fill="none" stroke="#ee6072" stroke-width="13" stroke-linecap="round"/>`,
};

const puzzShadesTemples=`<g class="puzz-shades" fill="#211933"><path d="M365 470Q425 484 478 505l-8 26q-48-15-107-32Z"/><path d="M832 505q57-10 122-40l10 27q-65 33-123 39Z"/></g>`;
const puzzShades=`<g class="puzz-shades">
 <path d="M435 476Q502 445 604 468Q637 475 655 493Q678 475 706 468Q806 445 879 476L870 564Q862 653 823 676Q791 692 743 685Q683 678 667 574Q665 539 654 539Q643 539 641 574Q624 678 566 685Q517 692 485 676Q445 653 443 564Z" fill="#201b37" stroke="#3a3050" stroke-width="18" stroke-linejoin="round"/>
 <path d="M475 502Q522 485 575 493L480 615Q470 589 469 562Zm230 1q52-16 99-10l-98 107q-10-22-11-51Z" fill="#595078" opacity=".78"/>
 <path d="M483 515Q516 504 546 505m172 13q32-12 64-12" fill="none" stroke="#9892bd" stroke-width="11" stroke-linecap="round" opacity=".72"/>
</g>`;
const puzzGold=`<g fill="none" stroke-linecap="round"><path d="M325 757Q637 928 987 755" stroke="#b67830" stroke-width="53"/><path d="M325 751Q637 919 987 750" stroke="#f4c359" stroke-width="36"/><path d="M325 747Q637 912 987 746" stroke="#ffdc87" stroke-width="9" stroke-dasharray="22 15"/></g><path d="m651 840 78 29-17 65-61 38-62-37-16-66Z" fill="#f9c655" stroke="#b67830" stroke-width="15" stroke-linejoin="round"/><path d="m651 862 47 18-10 36-37 23-37-23-10-36Z" fill="#ffe589"/><path d="m610 881 31-13" stroke="#fff3bc" stroke-width="10" stroke-linecap="round"/>`;

// 原圖的項圈細節也分在身體底色與高光的路徑裡。
const collarParts={
 "#b178e6":["534 852","767 851","980 822","309 765","1008 760"],
 "#a065cf":["592 977","624 977","684 978","721 976","660 964","741 895","566 886","754 854","548 853","623 780","675 775","650 770"],
 "#8a45a9":["596 976","625 960"],
 "#fcdc4d":["595 962"],
 "#bf8fec":["598 976","686 976","724 975","555 857","613 792","692 785"],
 "#e8d7d3":["584 975","673 974","639 972","747 958","553 936","554 917","557 869","624 780","687 781"],
 "#fcfcfa":["691 979","595 978","718 977","674 976","647 968","754 949","757 919","559 904","742 895","603 792","699 792","562 791","624 779","683 778","669 772"],
};
const collarReds={"#b178e6":"#df5062","#a065cf":"#b8334d","#8a45a9":"#8b2946","#bf8fec":"#f07784"};

function dressedPuzz(mascot,outfit="") {
 const art=outfit==="shades"?puzzShades:outfit==="host"?puzzShades+puzzGold:costumeArt[outfit];
 if(!art)return mascot(outfit==="happy"?"happy":"normal");
 const face=outfit==="heaven"||outfit==="hell"?"happy":"normal";
 let dressed=mascot(face);
 if(costumeWings[outfit])dressed=dressed.replace('<g class="bob">',`<g class="bob"><g class="costume-wings">${costumeWings[outfit]}</g>`);
 if(outfit==="host"||outfit==="hell"){
  dressed=dressed.replace(/(<path fill="(#[0-9a-f]+)" fill-rule="evenodd" d=")([^"]*)("\/>)/g,(path,open,fill,points,close)=>{
   const parts=collarParts[fill],tint=collarReds[fill];
   if(!parts||(outfit==="hell"&&!tint))return path;
   let collar="",body="";
   for(const shape of points.split(/(?=M)/)){
    if(parts.includes(shape.match(/^M(\d+ \d+)/)?.[1]))collar+=shape;
    else body+=shape;
   }
   const outline=body?open+body+close:"";
   return outline+(outfit==="hell"&&collar?open.replace(fill,tint)+collar+close:"");
  });
 }
 if(outfit==="shades"||outfit==="host"){
  // 鏡腳先畫，再由耳朵遮住末端。
  dressed=dressed.replace('<path fill="#b178e6" fill-rule="evenodd" d="M208 762',match=>puzzShadesTemples+match);
 }
 dressed=dressed.replace(/<\/g><\/svg>$/,`<g class="costume-art">${art}</g></g></svg>`);
 return `<span class="puzz-costume outfit-${outfit}${outfit==="shades"?" puzzify-retired":""}">${dressed}</span>`;
}

const puzzAvatarOptions=[
 ["normal","經典","#def4ff"],["happy","開心","#e6f7ba"],["heart","愛心眼","#ffdded"],["shadow","無高光","#e9ddfc"],
 ["shades","墨鏡","#ffe7a3"],["host","獎金主持人","#daefee"],["space","太空","#c8deff"],["heaven","天使","#d3f3ff"],
 ["hell","惡魔","#ffcfcf"],
];

const mapBackdrops={
 moon:["月球攝影棚","#352568",`<path fill="#352568" d="M0 0h360v640H0z"/><circle cx="288" cy="114" r="62" fill="#afa4ed"/><path d="M2 552Q112 468 234 514Q295 532 360 491V640H0Z" fill="#7c68c2"/><path d="M0 590Q107 558 194 600T360 578V640H0Z" fill="#a79cde"/><ellipse cx="123" cy="581" rx="48" ry="13" fill="#7667b9"/><ellipse cx="278" cy="550" rx="31" ry="9" fill="#6a54ad"/><g fill="#fff4ca"><circle cx="81" cy="85" r="3"/><circle cx="138" cy="132" r="2"/><circle cx="208" cy="52" r="3"/><circle cx="49" cy="230" r="2"/><circle cx="313" cy="259" r="4"/><circle cx="181" cy="275" r="2"/><circle cx="108" cy="349" r="3"/><circle cx="312" cy="413" r="2"/></g>`],
 lava:["岩漿攝影棚","#651d41",`<path fill="#651d41" d="M0 0h360v640H0z"/><circle cx="288" cy="112" r="48" fill="#ee9a76"/><path d="M0 473 81 331 143 419 207 269 283 450 322 377 360 434V640H0Z" fill="#45213e"/><path d="M0 536q61-38 115 9 71 39 133-8 54-43 112-14v117H0Z" fill="#e45a62"/><path d="M0 574q75-32 137 18 51 37 114-3 42-28 109-22v73H0Z" fill="#ff965c"/><path d="M211 272l15 34-15-7-12 15-7-14Z" fill="#ef796a"/><path d="M51 84l9 13m91 80 4 11m53-131 7 11m47 146 9 11m39 94 4 12" stroke="#ffb073" stroke-width="6" stroke-linecap="round"/>`],
 sea:["海底攝影棚","#125374",`<path fill="#124d71" d="M0 0h360v640H0z"/><path d="M73 0h36l155 452-65-27ZM213 0h31l-13 438-47-23Z" fill="#56bbcf" opacity=".37"/><path d="M0 555q99-53 206-4 57 25 154-6v95H0Z" fill="#207f91"/><path d="M25 610q-5-90 7-124m-4 84q-26-48-24-62m24 77 24-40m258 99q9-61-11-108m16 82 28-48" fill="none" stroke="#84c9a4" stroke-width="9" stroke-linecap="round"/><g fill="none" stroke="#87dbe3" stroke-width="3"><circle cx="55" cy="104" r="10"/><circle cx="94" cy="155" r="5"/><circle cx="277" cy="239" r="13"/><circle cx="310" cy="199" r="6"/><circle cx="126" cy="387" r="12"/><circle cx="95" cy="344" r="5"/></g>`],
 sky:["藍天攝影棚","#3a739d",`<path fill="#519cc5" d="M0 0h360v640H0z"/><circle cx="272" cy="112" r="57" fill="#ffdd8f"/><path d="M0 146q22-36 54-15 18-37 49-6 22-13 50 26H0Zm360 147q-30-29-53-4-30-27-55 7-29-7-40 26h148ZM0 439q51-40 91 7 49-12 72 31H0Z" fill="#cbebf4"/><path d="M0 560Q88 468 189 544Q260 574 360 516V640H0Z" fill="#7fcbae"/><path d="M0 599Q92 548 187 596Q247 623 360 575V640H0Z" fill="#a8dad0"/>`],
};
function backdropArt(id){
 return mapBackdrops[id]?`<svg viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${mapBackdrops[id][2]}</svg>`:"";
}

function gameChest(open=false){
 const lid=open?
  '<path d="M15 34 19 14Q20 9 28 8l32-3q7 0 9 6l8 20-56 10Z" fill="#9c5435"/><path d="M16 31 23 12 61 7l9 14-8 8Z" fill="#efad58"/><path d="m26 29 6-16 24-3 5 14Z" fill="#754340"/><path d="m18 30 53-9 5 8-54 10Z" fill="#ffd377"/>':
  '<path d="M11 36q0-15 13-18l39-4q12 2 14 15l1 10Z" fill="#e5a55c"/><path d="M13 31q6-9 16-9l33-4q8 1 11 8l-8 4Z" fill="#f9be71"/><path d="m12 32 66-6v10l-66 7Z" fill="#ffd478"/>';
 return `<svg class="ic" viewBox="0 0 92 75" aria-hidden="true"><ellipse cx="47" cy="66" rx="34" ry="6" fill="#6f4839" opacity=".18"/><path d="M11 39 47 29l31 4v23L53 67 14 61Q11 59 11 54Z" fill="#a45832"/>${lid}<path d="M11 38l40 5 27-10v18q0 8-7 11l-19 7-37-6q-4-1-4-6Z" fill="#c27541"/><path d="M51 43l27-10v18q0 8-7 11l-20 7Z" fill="#99522f"/><path d="M11 39l40 6 27-11v6L51 51l-40-6Zm6 17 34 6v5l-35-6Z" fill="#edaf5e"/><path d="M31 47l14 2v11q0 3-4 3l-8-1q-3-1-3-4Z" fill="#ffd878"/><circle cx="38" cy="55" r="2.7" fill="#925230"/>${open?'<path d="M41 34 48 18l10 11-6 14Z" fill="#6be1fa"/><path d="m35 38-9-11 11-7 5 13Zm21 2 6-13 10 4-7 10Z" fill="#fce279"/><path d="M44 9v6m-3-3h6M77 12v9m-4-5h9M11 20v8m-4-4h8" stroke="#ffd278" stroke-width="2.3" stroke-linecap="round"/>':""}</svg>`;
}

function meritLandscape(win) {
 return win?`<svg class="merit-landscape" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <path fill="#c1e8fc" d="M0 0h360v640H0z"/><circle cx="180" cy="240" r="140" fill="#d9f2ff"/><circle cx="180" cy="240" r="107" fill="#ebf9ff"/>
  <path d="M143 545V226a37 37 0 1 1 74 0v319" fill="none" stroke="#fff5ca" stroke-width="43"/>
  <path d="M143 481V226a37 37 0 1 1 74 0v255" fill="none" stroke="#e2ac57" stroke-width="4"/>
  <path d="M0 327a44 44 0 0 1 62 25 34 34 0 0 1 38 29H0m360-62a49 49 0 0 0-73 29 39 39 0 0 0-42 30h115M0 472q43-31 87 5 37-33 81-1 37-37 81-2 44-40 111-3v169H0Z" fill="#edfbff"/>
  <path d="M0 540q46-40 104 0 37-20 79 8 37-30 75-7 51-37 102 2v97H0Z" fill="#fff"/>
  <path d="M76 161v24m-12-12h24m188-27v18m-9-9h18m-54-76v20m-10-10h20" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
 </svg>`:`<svg class="merit-landscape" viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <path fill="#331836" d="M0 0h360v640H0z"/><circle cx="180" cy="266" r="140" fill="#542041"/><circle cx="180" cy="266" r="104" fill="#652546"/>
  <path d="M0 0h88l-9 80-39-19-40 93Zm360 0h-83l7 91 39-25 37 77ZM0 640V320l51 47 17-93 62 119 44-25 66 41 66-112 17 85 37-29v287Z" fill="#29152e"/>
  <path d="M0 501q57-46 120-14 68 39 115-9 45-45 125 2v160H0Z" fill="#bd3852"/><path d="M0 552q73-45 133-12 47 25 111-20 48-38 116 6v114H0Z" fill="#ff8255"/>
  <path d="M0 592q71-35 146-10 29 8 65-13 77-40 149-8v79H0Z" fill="#ffb55f"/>
  <path d="M44 421q-25-30 10-63-7 21 9 27 10-18 6-45 42 31 18 69-14 22-43 12m240 3q-31-24-1-59 1 21 15 24 6-22 4-37 34 24 18 54-11 24-36 18" fill="#f36a58"/>
  <circle cx="89" cy="209" r="4" fill="#f89b64"/><circle cx="277" cy="182" r="5" fill="#f89b64"/><circle cx="115" cy="154" r="3" fill="#f89b64"/>
 </svg>`;
}

function atmosphereScenery(){
 return `<div class="space-vista" aria-hidden="true">
 <svg class="space-clouds" viewBox="0 0 360 310" preserveAspectRatio="none"><path fill="#d9f3ff" d="M0 38q49-22 72 16 36-3 47 29H0Zm360 50q-50-21-73 18-36-4-47 30h120ZM0 202q61-47 105 7 31-5 47 23H0Zm360 48q-41-35-76 9-36-10-56 24h132Z"/><path fill="#fff" d="M0 131q41-22 76 19 27-10 48 16H0Zm360 53q-47-27-81 16-30-7-58 21h139Z"/></svg>
 <svg class="space-earth" viewBox="0 0 240 240"><circle cx="120" cy="120" r="109" fill="#8bd8fd" opacity=".3"/><circle cx="120" cy="120" r="96" fill="#489cf1"/><path fill="#3169b9" d="M200 69a96 96 0 0 1-130 133 96 96 0 0 0 130-133"/><path fill="#89dc80" d="m53 67 24-25 25 5 11 14-10 17-25 5-7 17-15 13-26-7 7-21Zm42 48 23-13 29 11 25-7 19 20-10 13-11 32-18 22-18-12-11-25-18-7Zm80-54 9-5 18 16 3 22-19-5-12-13Z"/><path d="m52 126 24 4m73-59 20 3m10 88 12 4" stroke="#c4ebff" stroke-width="5" stroke-linecap="round"/></svg></div>`;
}

const productArt={
 fakeBackdrop:["#e2ecff",'<rect x="9" y="10" width="43" height="34" rx="4" fill="#a084e8"/><path d="m11 39 12-13 7 7 9-15 13 18v8H11Z" fill="#5b44aa"/><circle cx="20" cy="19" r="4" fill="#ffe389"/><path d="M41 41h16l-3 14h-9Z" fill="#43b5ff"/><path d="M43 42c1-11 12-11 13 0" fill="none" stroke="#2263b9" stroke-width="2"/>'],
 freeMerch:["#def5d5",'<path d="M10 24 32 13 54 24v24L32 59 10 48Z" fill="#68c644"/><path d="m10 24 22 11 22-11-22-11Z" fill="#a3e471"/><path d="m32 35 22-11v24L32 59Z" fill="#43a840"/><path d="M36 36h17v12H36Z" fill="#fffab7"/><circle cx="44.5" cy="42" r="3" fill="none" stroke="#32924f" stroke-width="2"/>'],
 atmosphereBag:["#f4e3ff",'<path d="M20 10h24l-6 11q12 8 15 24c3 16-44 16-42 0q3-16 15-24Z" fill="#b778e8"/><path d="M12 42q10-17 26-7t14-1v17q-21 11-39 0Z" fill="#8458d5"/><path d="M24 21h16m-20 7 5-3m13 13 9-5m-15 12 4-3" stroke="#ffe6ba" stroke-width="3" stroke-linecap="round"/>'],
 taroSushi:["#f5e9ff",'<path d="M10 34q0-7 10-11 19-7 31 6 4 4 4 13 0 10-19 12-22 2-26-9Z" fill="#f7efd7"/><path d="M10 33q2-15 24-19 12-2 19 6 7 9 0 15-9 8-24 6-16 0-19-8Z" fill="#a679d0"/><path d="M27 26q5-4 12-5l8 24q-4 6-12 8Z" fill="#365958"/><path d="M13 31q7-6 13-6m14-6 6 1" fill="none" stroke="#ddb6f7" stroke-width="3" stroke-linecap="round"/><path d="m17 44 5 2m3 2 4 1" stroke="#e5d5bd" stroke-width="2" stroke-linecap="round"/>'],
 airBag:["#d9f6ff",'<path d="M18 13h28l-2 13 6 22q0 9-18 9t-18-9l6-22Z" fill="#a4e9fb" stroke="#4cb9ec" stroke-width="2"/><path d="M21 21h22m-17 7-4 13" stroke="#f0fcff" stroke-width="4" stroke-linecap="round"/><path d="M24 45q3-9 9-5 6-5 10 5 6 6-8 7-13 1-11-7" fill="#f3fcff"/>'],
 stadiumTicket:["#e7ecf6",'<path d="M9 23q0-4 4-4h38q4 0 4 4v3a5 5 0 1 0 0 10v5q0 4-4 4H13q-4 0-4-4v-5a5 5 0 1 0 0-10Z" fill="#6f95c7"/><path d="M17 33q0-9 13-9t13 9" fill="#e3eeff"/><path d="M16 35h28m-23 4h17" stroke="#38b1d7" stroke-width="2.4" stroke-linecap="round"/><path d="M48 22v21" stroke="#d6edff" stroke-width="1.6" stroke-dasharray="2 3"/>'],
 landingPermit:["#e5f3ff",'<path d="m33 7 12 22-11 9-15-9Z" fill="#9477e1"/><path d="M33 8v28L19 29Z" fill="#c4a6f8"/><circle cx="33" cy="23" r="5" fill="#fcf4aa"/><path d="m27 40 5 10 7-10" fill="#ffaa62"/><path d="M10 52h44m-15-7 8 7m-29 0 8-7" stroke="#6d8bc5" stroke-width="3" stroke-linecap="round"/>'],
 gogoroDraw:["#dcf5ec",'<circle cx="18" cy="45" r="8" fill="#344758"/><circle cx="49" cy="45" r="8" fill="#344758"/><path d="M18 43h24l7-12-5-9h-8m-18 20-4-12h15l7 12" fill="#65d3a0" stroke="#1f966b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="m41 11-6 7h7l-4 7 12-11h-7l3-3Z" fill="#fbc539"/>'],
 seatPermit:["#e4f3ff",'<path d="M16 14q-2-5 4-6l3-1q5 0 6 5l5 21h11q6 0 6 7v4H22q-6 0-7-6Z" fill="#479edb"/><path d="m19 43-1 9m29-9 1 9" stroke="#2b6699" stroke-width="5" stroke-linecap="round"/><path d="M21 13l3 15m7 10h14" stroke="#aee4fa" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="47" cy="19" r="10" fill="#78c94e"/><path d="m42 19 3 3 6-6" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>'],
 monkeyInstallment:["#ffecd3",'<circle cx="15" cy="30" r="8" fill="#b07a56"/><circle cx="50" cy="30" r="8" fill="#b07a56"/><rect x="16" y="13" width="33" height="38" rx="15" fill="#8d583e"/><path d="M20 29q3-13 13-6 12-7 14 6v9q-14 17-27 0Z" fill="#f4b980"/><circle cx="27" cy="30" r="2" fill="#4b344b"/><circle cx="38" cy="30" r="2" fill="#4b344b"/><path d="M28 41h10" stroke="#5b3c48" stroke-width="3" stroke-linecap="round"/><rect x="39" y="40" width="16" height="12" rx="3" fill="#f7ce57"/>'],
 fullTime:["#e8f2ff",'<rect x="23" y="15" width="18" height="15" rx="4" fill="none" stroke="#485ca1" stroke-width="4"/><rect x="9" y="23" width="46" height="32" rx="7" fill="#6176cc"/><path d="M9 33q23 14 46 0v-3q0-7-7-7H16q-7 0-7 7Z" fill="#8399eb"/><rect x="28" y="34" width="8" height="9" rx="2" fill="#ffe079"/>'],
 purpose:["#ffeacc",'<circle cx="32" cy="32" r="23" fill="#e6a44f"/><circle cx="32" cy="31" r="18" fill="#fff3cb"/><path d="m39 18-4 17-11 10 5-18Z" fill="#f28164"/><path d="m24 45 5-18 6 8Z" fill="#6eb9eb"/><circle cx="32" cy="31" r="2.5" fill="#834a53"/>'],
 adultGuide:["#e4edff",'<path d="M12 12h34l7 7v32H12Z" fill="#6b80d9"/><path d="M18 17h25v27H18Z" fill="#8eacfa"/><path d="M12 44h38a6 6 0 0 1 0 12H12Z" fill="#4056a8"/><path d="M16 47h32a3 3 0 0 1 0 6H16Z" fill="#faf5d9"/><path d="M24 26h13m-13 7h9" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'],
 gradeB:["#ffefd1",'<rect x="10" y="10" width="44" height="38" rx="7" fill="#efb64e"/><rect x="14" y="14" width="36" height="30" rx="5" fill="#fff9e3"/><text x="31" y="38" text-anchor="middle" fill="#356da3" font-size="25" font-weight="900" font-family="Noto Sans TC, Microsoft JhengHei, sans-serif">ㄅ</text><path d="M39 42h10v14l-5-3-5 3Z" fill="#f16d71" stroke-linejoin="round"/><circle cx="44" cy="41" r="6" fill="#e7475f"/>'],
 workingBrain:["#ffe8ef",'<path d="M31 16q-7-9-15-2-12 4-10 16-5 7 1 14 0 8 13 9 10 4 12-5 6 10 16 4 9-2 9-12 7-6 2-14-1-10-12-13-8-4-16 3Z" fill="#ed85a7"/><path d="M32 16v31M16 17l4 9-7 5m-4 11 10-2 4 7m26-28-5 8 7 6m5 7-10-1-5 8" stroke="#bb4b7b" stroke-width="3" fill="none" stroke-linecap="round"/>'],
 memoryBall:["#fff2cf",'<ellipse cx="32" cy="48" rx="19" ry="8" fill="#b485cc"/><circle cx="32" cy="28" r="19" fill="#efab42"/><circle cx="30" cy="25" r="17" fill="#ffd664"/><path d="m29 15 3 7 7 3-7 3-3 8-3-8-7-3 7-3Z" fill="#fff5c0"/><circle cx="42" cy="31" r="3" fill="#f6ae4f"/>'],
 moodValue:["#ffebef",'<path d="M12 22q0-6 6-6h28q6 0 6 6v20q0 6-6 6H28l-8 8v-8h-2q-6 0-6-6Z" fill="#e977a8"/><path d="M32 41 23 32c-6-7 4-15 9-8 5-7 15 1 9 8Z" fill="#fff2f8"/><path d="m10 12 3 3m41-3-3 3" stroke="#f1a62f" stroke-width="3" stroke-linecap="round"/>'],
 review:["#e1f1fb",'<path d="M16 12h32v40H16Z" fill="#5b92c8"/><rect x="22" y="21" width="20" height="25" rx="4" fill="#a5d7f1"/><path d="M13 12h38m-32 41h26" stroke="#345886" stroke-width="5" stroke-linecap="round"/><path d="m33 25-7 9 6 1-2 8 8-11h-6Z" fill="#f8db63"/>'],
 defenseShield:["#e3f6e0",'<path d="M32 8 54 17v16q-1 16-22 25Q11 49 10 33V17Z" fill="#479ec3"/><path d="M32 13 49 20v13q-3 13-17 19-14-6-17-19V20Z" fill="#77ced7"/><path d="m24 32 6 6 12-14" stroke="#fff8c3" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'],
 chillProof:["#efeaff",'<path d="M11 15h42v34H11Z" fill="#8d77c5"/><path d="M15 19h34v26H15Z" fill="#e5daff"/><circle cx="33" cy="31" r="8" fill="#ffcc78"/><path d="M25 30h16l-2 5h-5l-1-3-1 3h-5Z" fill="#343053"/><path d="m46 43 7 14-6-2-4 3-3-12" fill="#8461bc"/>'],
 puzzLove:["#ffe6ef",'<path d="M32 53 11 31q-6-10 2-17 10-8 19 4 9-12 19-4 8 7 2 17Z" fill="#ec638e"/><path d="M25 34h5v-5a4 4 0 1 1 8 0v5h5v8h-7a4 4 0 1 1-8 0h-3Z" fill="#ffe1a0"/>'],
 space:["#e5f3ff",'<path d="M8 14h48v36H8Z" fill="#9ccae8"/><path d="M13 19h26v26H13Z" fill="#d5f3ff"/><path d="M42 19h9v26h-9Z" fill="#628fbe"/><path d="M20 33h13m-7-7v14" stroke="#73adca" stroke-width="3" stroke-linecap="round"/>'],
 marriage:["#fdebf3",'<path d="M13 11h38v42H13Z" fill="#e5a6d0"/><path d="M17 15h30v34H17Z" fill="#fff4f2"/><circle cx="27" cy="32" r="8" fill="none" stroke="#e2ad55" stroke-width="4"/><circle cx="37" cy="32" r="8" fill="none" stroke="#c785db" stroke-width="4"/><path d="m30 20 3-4 3 4" stroke="#e5a45a" stroke-width="2" fill="none"/>'],
 eyeShine:["#e8e7fa",'<path d="M7 32q25-36 50 0-25 36-50 0Z" fill="#fbf8ff"/><circle cx="32" cy="32" r="15" fill="#8072be"/><circle cx="32" cy="32" r="10" fill="#342651"/><path d="m38 14 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z" fill="#fff3b9"/>'],
 healthyRelation:["#e8f6dd",'<path d="M33 49V26m0 12L21 26m12 14 12-15" fill="none" stroke="#428f57" stroke-width="4"/><ellipse cx="21" cy="24" rx="9" ry="12" transform="rotate(-35 21 24)" fill="#8dcc63"/><ellipse cx="44" cy="23" rx="9" ry="12" transform="rotate(35 44 23)" fill="#6cb77a"/><path d="M15 44h34l-6 13H21Z" fill="#eaac7e"/>'],
 woodFish:["#ffecd8",`<g transform="translate(.7,-.5) scale(.27)"><path d="M62 149q-2-65 68-80l60 31 7 40-73 30Z" fill="#9e5638"/>${fishSilhouette}</g>`],
 woodStick:["#f6e8ff",'<path d="m23 43 26-28" stroke="#b97647" stroke-width="11" stroke-linecap="round"/><path d="m23 41 26-28" stroke="#edaa69" stroke-width="6" stroke-linecap="round"/><circle cx="17" cy="47" r="12" fill="#9c74cf"/><path d="M12 43q3-5 8-4" stroke="#e9c5f8" stroke-width="3" fill="none" stroke-linecap="round"/>'],
 heaven:["#e2f4ff",'<path d="M10 21h44v24H10Z" fill="#9bd4f4"/><path d="M11 37q10-12 16-4 10-7 19 2 4-5 9 0v11H10Z" fill="#f3fcff"/><ellipse cx="34" cy="27" rx="12" ry="5" transform="rotate(-12 34 27)" fill="none" stroke="#fcd758" stroke-width="4"/>'],
 hell:["#ffe3d7",'<path d="M9 20h46v26H9Z" fill="#862b52"/><path d="M33 43q-16-3-8-15 1 5 6 6 3-7 1-13 15 9 9 19-3 4-8 3Z" fill="#ff9153"/><path d="M11 24v18m42-18v18" stroke="#ed8c7c" stroke-width="3" stroke-dasharray="3 3"/>'],
 nextLife:["#f2e8ff",'<path d="M22 15h20v5c0 5-8 10-8 13s8 7 8 13v6H22v-6c0-6 8-10 8-13s-8-8-8-13Z" fill="#f9f2fa" stroke="#a78ece" stroke-width="2.5"/><path d="M25 23h14l-7 8Zm7 17 7 8H25Z" fill="#efbd68"/><path d="M19 13h26m-26 40h26" stroke="#7f61bd" stroke-width="5" stroke-linecap="round"/>'],
 million:["#e0f4dc",'<path d="m8 27 39-10 7 26-39 10Z" fill="#66b763"/><path d="M10 20h44v25H10Z" fill="#79d56f"/><path d="M14 25h36v15H14Z" fill="#baf0a2"/><circle cx="32" cy="32" r="9" fill="#4da353"/><path d="M28 36c10 3 9-6 3-5-5-1-3-6 4-4m-3-3v15" fill="none" stroke="#fff8cb" stroke-width="2"/>'],
 loss:["#ffe9ed",'<path d="M10 13h44v38H10Z" fill="#f8adc0"/><path d="M15 17v29h34" fill="none" stroke="#fff5f4" stroke-width="3"/><path d="m18 22 11 5 5-1 12 13m-9 1h10V30" fill="none" stroke="#b8375f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'],
 zero:["#e8effa",'<circle cx="32" cy="34" r="22" fill="#8fa3c1"/><circle cx="32" cy="30" r="20" fill="#c9d7e7"/><circle cx="32" cy="30" r="15" fill="none" stroke="#96a7c8" stroke-width="2"/><ellipse cx="32" cy="30" rx="6" ry="9" fill="none" stroke="#637ca8" stroke-width="4"/>'],
 qinGold:["#fff1ce",'<path d="M8 42 18 29h23l13 13-4 11H12Z" fill="#db9250"/><path d="M18 29h23l13 13H8Z" fill="#f3b846"/><path d="M19 29 25 15h17l10 14-4 10H21Z" fill="#e3a13d"/><path d="M25 15h17l10 14H19Z" fill="#ffdc6c"/><path d="M27 22h14" stroke="#fff1a7" stroke-width="3" stroke-linecap="round"/>'],
 freeFinance:["#e3f5df",'<path d="M18 56v-9m14 9V35m14 21V26" stroke="#6398bb" stroke-width="7" stroke-linecap="round"/><path d="m13 36 13-11 8 3 16-15m-10 0h10v10" fill="none" stroke="#55b16a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18" cy="15" r="6" fill="#f4c95c"/>'],
 retirePlan:["#e6f3da",'<path d="M13 53q17 11 39-1m-28-2 3-8m14 9 5-12m-25-5L17 15" fill="none" stroke="#925d46" stroke-width="4.3" stroke-linecap="round"/><path d="M13 15q-2-5 5-6 4-1 6 3l9 22h14q4 0 4 4v3H25q-5 0-7-6Z" fill="#bd8257"/><path d="M23 16q8-4 14 4t3 16" fill="#f4d776"/><circle cx="48" cy="17" r="7" fill="#ffd771"/>'],
 scanner:["#e2f1ff",'<path d="M15 19q0-6 7-6h22q7 0 7 6v9q0 7-7 7H35l-4 16q-1 4-5 3l-5-1q-4-1-3-5l3-14q-6-2-6-7Z" fill="#5a83c7"/><path d="M15 20q0-5 6-5h22q6 0 6 5v7H15Z" fill="#96c0f0"/><path d="M41 29l15 5m-14-4 10 12" stroke="#ed617c" stroke-width="2.5" stroke-linecap="round"/><rect x="25" y="36" width="5" height="8" rx="2.5" fill="#bce6ff"/>'],
 madeUpDict:["#e9e5ff",`<rect x="12" y="10" width="41" height="45" rx="7" fill="#8f70cb"/><path d="M18 11v41m-4-4h36" fill="none" stroke="#c1a5ec" stroke-width="2.5" stroke-linecap="round"/><g transform="translate(23 21) scale(.22)" color="#f8eeff">${gameGlyph.replace('class="love-glyph"','width="112" height="112"')}</g>`],
 skyTicket:["#e2f0ff",'<path d="M9 22h46v21H9Z" fill="#609cdb"/><path d="M13 27h25v11H13Z" fill="#a7d8f7"/><path d="m33 38 17-11-5 11-4 2-1 5-5 1 2-6Z" fill="#fff1c1"/><path d="m20 31 3 1m-5 4h7" stroke="#fbf4de" stroke-width="2" stroke-linecap="round"/>'],
 seasonWheel:["#e0f4ff",'<circle cx="27" cy="42" r="15" fill="none" stroke="#477aa8" stroke-width="4"/><circle cx="50" cy="50" r="5" fill="#84afd5"/><circle cx="30" cy="15" r="6" fill="#bd84dc"/><path d="m30 24 3 11h13l4 14m-17-20h11" stroke="#60b8d9" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'],
 potatoMerch:["#fff0d7",'<path d="M11 38q-2-10 11-18 21-12 32 6 6 14-10 21-30 12-33-9Z" fill="#c88855"/><path d="M16 34q4-14 23-15 10 2 11 9 0 9-15 14-16 5-19-8Z" fill="#edb16e"/><path d="M21 31h2m21-3h2m-11 8h2" stroke="#a9785d" stroke-width="3" stroke-linecap="round"/><path d="M51 11v9m-5-5h10" stroke="#76bf64" stroke-width="3" stroke-linecap="round"/>'],
 christmas:["#194c3e",`<g fill="#e9f7e8"><circle cx="13" cy="18" r="1.6"/><circle cx="48" cy="15" r="1.8"/><circle cx="53" cy="27" r="1.2"/><circle cx="11" cy="34" r="1.5"/></g>
 <path fill="#ffeac3" d="M6 53q8-5 16-3 11 4 24 0 6-2 12 3-5 4-13 5H18Q10 57 6 53Z"/>
 <path fill="#9d654f" d="M28 45h8v9h-8Z"/><path fill="#55ad73" d="M32 12 44 30h-5l12 17q-19 9-38 0l12-17h-5Z"/>
 <path fill="#278359" d="m32 14 12 16h-5l12 17q-11 5-19 4Z"/><path d="M22 32q9 1 19-5m-24 16q12 3 27-8" fill="none" stroke="#fbe08a" stroke-width="2.1" stroke-linecap="round"/>
 <path d="m32 5 2.2 4.7 5.2.5-3.8 3.5 1.1 5-4.7-2.6-4.7 2.6 1.1-5-3.8-3.5 5.2-.5Z" fill="#ffd761"/>
 <circle cx="34" cy="24" r="2.4" fill="#e94455"/><circle cx="25" cy="39" r="2.8" fill="#f24a5d"/><circle cx="40" cy="44" r="2.4" fill="#ffd761"/>
 <rect x="10" y="44" width="13" height="11" rx="2" fill="#c72d48"/><path d="M16.5 44v11m-6.5-8h13" stroke="#ffd27a" stroke-width="1.8"/>
 <rect x="44" y="47" width="11" height="9" rx="2" fill="#bd2541"/><path d="M49.5 47v9m-5.5-6h11" stroke="#ffe4a0" stroke-width="1.5"/>`],
 love:["#fce9f1",'<path d="M10 24h44v29H10Z" fill="#d987b6"/><path d="m10 25 22 16 22-16-22-12Z" fill="#facadd"/><path d="M32 45 22 34q-3-7 4-9 3-1 6 3 3-4 6-3 7 2 4 9Z" fill="#ec567a"/>'],
 literacy:["#e9ecff",'<path d="M10 17q13-6 22 4 9-10 22-4v31q-13-5-22 4-9-9-22-4Z" fill="#8399e4"/><path d="M32 23v27m-15-25 8 2m-8 4 8 2m14-5 8-2m-8 8 8-2" stroke="#e9efff" stroke-width="3" fill="none" stroke-linecap="round"/>'],
 labor:["#fff0d9",'<path d="M9 28h46v23H9Z" fill="#e19b62"/><path d="M13 25q1-14 19-14t19 14l-2 7H15Z" fill="#ffc95e"/><path d="M10 29h44m-30-3V15m16 11V15" fill="none" stroke="#e99a42" stroke-width="4" stroke-linecap="round"/>'],
 bond:["#f3e6ff",'<path d="M20 47q-8 0-8-11 0-7 7-11l7 5 3 9q-2 8-9 8Zm24 0q8 0 8-11 0-7-7-11l-7 5-3 9q2 8 9 8Z" fill="#9d7cde"/><path d="M32 37c-3-8-15-11-10-18 3-4 8-3 10 1 2-4 7-5 10-1 5 7-7 10-10 18Z" fill="#ed7ba5"/>'],
 reflection:["#e5f6f4",'<rect x="19" y="9" width="27" height="39" rx="12" fill="#6db5be"/><rect x="23" y="13" width="19" height="31" rx="8" fill="#c6ecf1"/><path d="m25 34 12-16m-5 20 5-7" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M33 48v9" stroke="#5796aa" stroke-width="6" stroke-linecap="round"/>'],
 potato:["#fff1dc",'<path d="M10 37q-1-12 13-19 15-8 28 3 12 11-4 23-32 13-37-7Z" fill="#d59b60"/><path d="M14 32q10-17 28-13 8 3 8 9-3 10-17 13-19 4-19-9Z" fill="#edbb80"/><path d="M22 26h2m17 3h2m-13 7h2" stroke="#af825c" stroke-width="3" stroke-linecap="round"/>'],
 fries:["#ffe9db",'<path d="m18 34-3-19 6-1 4 20m5 0-2-24h7l2 24m3-3 3-18 7 1-3 19" stroke="#f7bc49" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M13 30h38l-5 24H18Z" fill="#ed6875"/><path d="M29 38h6v9h-6Z" fill="#ffd65b"/>'],
};

function catalogIllustration(id,fallback=""){
 const drawing=productArt[id];
 return drawing?`<svg data-product-art="${id}" viewBox="0 0 64 64" aria-hidden="true"><rect x="1" y="1" width="62" height="62" rx="18" fill="${drawing[0]}"/><ellipse cx="32" cy="54" rx="17" ry="3.5" fill="#2c244a" opacity=".085"/><g class="catalog-object">${drawing[1]}</g></svg>`:fallback;
}

function christmasRewardArt(){
 return `<svg class="christmas-reward-art" viewBox="0 0 360 172" aria-hidden="true">
  <path fill="#c6e3df" d="M0 0h360v172H0z"/>
  <circle cx="278" cy="36" r="22" fill="#fdf1bf"/>
  <g fill="#fdf8e6"><circle cx="52" cy="27" r="2"/><circle cx="79" cy="46" r="1.8"/><circle cx="115" cy="18" r="2.6"/><circle cx="232" cy="26" r="1.5"/><circle cx="308" cy="58" r="2"/><circle cx="330" cy="19" r="2.4"/></g>
  <path d="M0 100Q90 52 183 100T360 81v91H0Z" fill="#9bc9bc"/>
  <g fill="#548c81"><path d="M45 55 60 79h-6l12 19H24l12-19h-6Z"/><path d="m82 69 11 19h-4l10 15H65l10-15h-4Z"/><path d="m308 70 13 20h-5l11 18h-38l11-18h-5Z"/></g>
  <path d="M0 119q63-26 124-10 103 31 236-13v76H0Z" fill="#e5f0e7"/>
  <path d="M0 133q79 21 147 0 108-35 213 1v38H0Z" fill="#fbf7eb"/>
  <ellipse cx="181" cy="132" rx="64" ry="10" fill="#b5d3c6" opacity=".54"/>
  <g transform="translate(110 9) scale(2.2)">${productArt.christmas[1]}</g>
 </svg>`;
}

const achievementSymbols={
 wildfire:"M35 12q3 10 12 20 6 13-4 21-11 10-22-1-9-8 5-24-1 12 5 12 8-2 4-12Z",
 sage:"M16 18q9-3 16 3 7-6 16-3v25q-9-2-16 5-7-7-16-5Zm16 3v27",
 persona:"M32 13 48 23v19L32 52 16 42V23Zm0 10 8 5-3 10H27l-3-10Z",
 paid:"m15 24 10 5 7-12 7 12 10-5-5 23H20Zm7 16h20",
 crossCompany:"M16 20h16v22H16Zm17 5h15v22H33Zm-12 3h6m11 7h5m-15-21 8 4",
 brandLoyalty:"M30 17c15-3 21 11 13 19-7 7-20 6-23-1-4-9 3-15 10-18Zm10 26 4 6m-15-6-2 6m11-22 4 3",
 atmosphere:"M33 14q11 8 10 21l-10 9-10-9q-1-13 10-21Zm-10 19-6 10m26-10 6 10m-16 3-3 6m0-24h6",
 blank:"M20 14h21l7 8v27H20Zm20 1v10h7m-19 6 12 11m0-11L28 42",
 abstract:"M14 40c10-8 5-18 15-21 19-6 27 21 12 26-8 3-15-5-12-11 2-4 9-4 11 0",
 thirtyStrokes:"m16 44 12-26m-5 27 12-28m-5 30 12-30m-8 30 14-22m-29 9 31 5",
 thirtySeconds:"M32 19a15 15 0 1 1 0 30 15 15 0 1 1 0-30Zm-5-6h10m-5 14v9l7 4",
 oneStroke:"M15 43c9-26 32-27 34-15 2 11-20 16-19 5",
 handwriting:"M16 45q8 3 12 0l22-22-9-9-20 21Zm21-26 9 8M17 46h31",
 storyComplete:"M32 47 15 31q-3-9 6-11 7-2 11 5 4-7 11-5 9 2 6 11Zm-11-10h9l3-6 4 6h9",
 storyReplay:"M20 25q4-9 15-8 12 1 13 13m1-10-1 11-11-2M44 40q-5 9-15 8-12-1-13-14m-1 10 1-11 11 2",
 storyPuzz:"M13 32q19-24 38 0-19 24-38 0Zm19-7a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z",
 finaleRich:"M16 21h32l6 12-22 20-22-20Zm-6 12h44m-38-12 16 32 16-32m-23 12 7-12 7 12",
 finaleDoubled:"M18 26h26m-8-8 8 8-8 8M46 40H20m8-8-8 8 8 8",
 finaleSavedPotato:"M16 37q4-15 20-14 14 1 13 14-7 14-23 13-13-1-10-13Zm15-13q0-13 12-11-1 8-12 11",
 finaleLetter:"m17 48 15-32 15 32m-25-10h20",
 finaleGangnam:"M26 43V21l20-6v21m-20 7q0 8-10 8-5 0-4-5 2-7 14-3Zm20-7q0 8-10 8-5 0-4-5 2-7 14-3Z",
 finaleDeclined:"M20 15h24v34H20Zm5 10h14m-14 7h10m-9 10 4 4 8-9",
 boughtMerch:"M17 26h30l3 23H14Zm8 0v-6a7 7 0 0 1 14 0v6m-11 9h8",
 firstAnswer:"M16 33 27 45 49 20",
 familyTrade:"M14 19h36v28H14Zm6 7h24m-24 12h5m8-7h10m-6 4 6 3-6 4",
 tradingCat:"M17 23v-8l10 7h10l10-7v8q6 4 4 15-2 12-19 12T13 38q-2-11 4-15Zm7 8h2m12 0h2m-11 7 3 2 3-2",
 grave:"M19 47V27q0-10 13-10t13 10v20m-31 1h36M32 23v14m-6-7h12",
 firstWorker:"M19 24h26v23H19Zm6 0v-9h14v9m-10 8v8m6-8v8",
 checkoutPerfect:"M16 31 36 18l10 6-10 9-4 14-11-1 6-13m13 1 6 11m-4-13 8 6",
 intern:"M19 16h26v32H19Zm7 8h12m-12 7h12m-10 9h8m-4-4v8",
 culture:"m15 21 32-6m-26 7 4 8m15-10-3 9m-16 5h22m-20 4v8h18v-8m-14 9-2 5m10-5 4 5",
 fastReader:"M17 41q1-20 17-23 12-2 17 9-16-7-19 13m-15 1h30M15 46h22m0-11 7-4",
 medal:"M22 14h20l-5 17H27Zm10 14a12 12 0 1 1 0 24 12 12 0 1 1 0-24Zm0 6v12m-6-6h12",
 christmas:"m32 12 11 14h-6l11 14H16l11-14h-6Zm0 28v10",
 loved:"M15 25h34v23H15Zm2 1 15 13 15-13m-15-2 6-6m-6 6-6-6",
 blessing:"M17 38q15-13 30 0-15 11-30 0Zm15-8V16m-7 8h14",
 hellVIP:"M33 17q-3 10 4 15 5 3 6-4 10 14-2 22-13 8-21-3-7-9 7-19-1 8 4 8 4-2 2-9Z",
 rejected:"M16 29q-2-11 9-12l7 7 7-7q11 1 9 12l-7 8-7-7-3 10-6-4-9-7Zm13 13 3 3",
 humanCare:"M15 36q3-6 8-3l5 4 11-14q7-4 10 2l-9 17q-4 8-13 5l-11-4Z",
 friesFan:"m20 30-2-11m12 10-1-15m10 15 4-13M16 29h32l-4 22H20Z",
 casinoGuest:"M13 24h38v23H13Zm8 0v23m22-23v23m-16-14h10l-7 8",
 careful:"M32 14l15 7v16q-1 10-15 14-14-4-15-14V21Zm-7 21 5 5 10-12",
 jumped:"m15 42 10-18 8 9 15-15m-8 0h8v8M16 49h31",
 subscriptionClick:"M14 23h36v22H14Zm1 6h34m-24 8h8m6 0h4",
 fivePlays:"M16 27h8l12-9v28l-12-9h-8Zm26-3q8 8 0 16m5-19q11 11 0 22",
 courseAll:"M16 25 32 16l16 9-16 10Zm6 7v12q10 7 20 0V32m7-6v14",
 wrappedAll:"M17 24h30v24H17Zm-3-5h36v8H14Zm18 0v28m0-28q-13-1-12-8 8-1 12 8 4-9 12-8 1 7-12 8Z",
 reborn:"M32 14v8m-12-4 4 7m20-7-4 7M15 40h34m-30 7h26m-23-8a10 10 0 0 1 20 0",
 continued:"M18 33h27m-13-12 13 12-13 12",
 visitor:"M19 47V16h26v31m-30 0h34m-13-16h2",
 online:"M14 24q18-13 36 0m-30 8q12-8 24 0m-18 8q6-4 12 0m-6 6h.1",
 noSettings:"M32 17v30M17 32h30m-26-9 22 18m0-18L21 41",
 bankrupt:"M16 32a16 16 0 1 1 32 0 16 16 0 1 1-32 0Zm5 12 22-23",
 hidden:"M23 24q2-10 11-8 10 2 8 9-1 4-6 6-4 1-4 6m0 7h.1",
};

function achievementBadge(id,color,earned){
 const shape=achievementSymbols[id]||achievementSymbols.hidden;
 return `<svg viewBox="0 0 64 64" aria-hidden="true" style="--award:${color}" class="award-art${earned?"":" award-locked"}">
 <rect class="award-base" x="2" y="4" width="60" height="58" rx="17"/><rect class="award-face" x="2" y="2" width="60" height="56" rx="17"/>
 <path class="award-mark" d="${shape}" fill="none" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
 </svg>`;
}
