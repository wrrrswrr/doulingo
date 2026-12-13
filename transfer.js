// 存檔轉移：把這個瀏覽器的進度打包成連結，在另一個瀏覽器打開就能還原。
// 主要用途：社群 App 的內建瀏覽器（Threads、IG、LINE…）無法下載檔案，
// 換到手機瀏覽器時把進度一起帶過去，不必重玩。
const saveTransfer=(()=>{
 const key="doulingo";
 const ua=navigator.userAgent;
 const inApp=/Instagram|FBAN|FBAV|FB_IAB|FBIOS|Line\/|Threads|Barcelona|MicroMessenger|KAKAOTALK|TikTok|musical_ly|BytedanceWebview|Twitter|Snapchat|Pinterest|DcardApp/i.test(ua);
 const isLine=/Line\//i.test(ua);
 const isAndroid=/Android/i.test(ua);
 const isIOS=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);

 const encode=bytes=>{
  let text="";
  for(let i=0;i<bytes.length;i+=0x8000)text+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
  return btoa(text).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
 };
 const decode=text=>Uint8Array.from(atob(text.replace(/-/g,"+").replace(/_/g,"/")),char=>char.charCodeAt(0));
 const pipe=async(bytes,stream)=>new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

 async function pack(){
  const raw=new TextEncoder().encode(localStorage.getItem(key)||"{}");
  if(typeof CompressionStream!=="undefined"){
   try{return "z"+encode(await pipe(raw,new CompressionStream("gzip")))}catch{}
  }
  return "j"+encode(raw);
 }
 async function unpack(code){
  const bytes=decode(code.slice(1));
  const raw=code[0]==="z"?await pipe(bytes,new DecompressionStream("gzip")):bytes;
  const text=new TextDecoder().decode(raw);
  JSON.parse(text);
  return text;
 }

 // 進度放在 # 後面，不會送到伺服器
 async function link({to}={}){
  const url=new URL(location.pathname,location.origin);
  url.hash=`save=${await pack()}${to?`&to=${to}`:""}`;
  return url.href;
 }
 // 事先產生連結，按鈕按下時就能同步複製（Safari 要求在點擊當下寫入剪貼簿）
 function prepare(options){
  const prepared={href:null};
  prepared.promise=link(options).then(href=>prepared.href=href).catch(()=>null);
  return prepared;
 }

 function copyText(text){
  const fallback=()=>{
   const area=document.createElement("textarea");
   area.value=text;area.setAttribute("readonly","");area.style.cssText="position:fixed;top:0;left:0;opacity:0";
   document.body.append(area);area.select();
   let ok=false;try{ok=document.execCommand("copy")}catch{}
   area.remove();
   return ok;
  };
  if(navigator.clipboard?.writeText)return navigator.clipboard.writeText(text).then(()=>true,fallback);
  return Promise.resolve(fallback());
 }

 function openExternal(prepared,notify=()=>{}){
  const launch=href=>{
   if(!href){notify("目前無法產生存檔連結，請再試一次");return}
   void copyText(href);
   // 讓 App 選單的「在瀏覽器中開啟」也帶著進度
   history.replaceState(history.state,"",href);
   if(isLine){
    const url=new URL(href);url.searchParams.set("openExternalBrowser","1");
    location.href=url.href;
   }else if(isAndroid){
    // Android 的 intent 連結不能帶 #，進度改放在 ? 後面
    const url=new URL(href),query=new URLSearchParams(url.hash.slice(1));
    url.hash="";for(const [name,value] of query)url.searchParams.set(name,value);
    location.href=`intent://${url.host}${url.pathname}${url.search}#Intent;scheme=${url.protocol.slice(0,-1)};action=android.intent.action.VIEW;end`;
   }else if(isIOS){
    location.href="x-safari-"+href;
   }
   notify(isIOS?"如果 Safari 沒有自動開啟：點右上角「⋯」選「在瀏覽器中開啟」，或打開 Safari 貼上剛剛複製的連結，進度會一起帶過去":"如果沒有自動跳到瀏覽器：點右上角「⋯」選「在瀏覽器中開啟」，或打開瀏覽器貼上剛剛複製的連結，進度會一起帶過去");
  };
  if(prepared.href)launch(prepared.href);
  else prepared.promise.then(launch);
 }

 function restoreURL(){
  if(!/[#&]save=/.test(location.hash))return;
  history.replaceState(history.state,"",location.pathname+location.search);
 }

 // 開啟時若網址帶著存檔，先匯入再重新載入頁面
 const params=new URLSearchParams(location.hash.slice(1));
 const query=new URLSearchParams(location.search);
 const incoming=params.get("save")||query.get("save");
 const destination=params.get("to")||query.get("to");
 if(incoming){
  (async()=>{
   const clean=new URL(location.pathname,location.origin);
   for(const [name,value] of query)if(!["save","to","openExternalBrowser"].includes(name))clean.searchParams.set(name,value);
   try{
    const text=await unpack(incoming);
    const current=localStorage.getItem(key);
    if(text!==current){
     let local={};try{local=JSON.parse(current||"{}")}catch{}
     const hasLocal=local.done>0||!!local.finale||!!local.recap;
     if(!hasLocal||confirm("要用連結帶來的進度，取代這個瀏覽器目前的進度嗎？")){
      localStorage.setItem(key,text);
      if(destination)sessionStorage.setItem("doulingo-open",destination);
     }
    }else if(destination)sessionStorage.setItem("doulingo-open",destination);
   }catch{alert("這個存檔連結無法讀取，可能複製得不完整")}
   location.replace(clean.href);
  })();
 }

 return {importing:!!incoming,inApp,prepare,openExternal,copyText,restoreURL,link};
})();
