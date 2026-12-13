const puzzifyFormURL="https://docs.google.com/forms/d/e/1FAIpQLSdmHd4nImH5Bux82LFI_t6Ww7hJX_Jon5CxVCwX1MHAkqb_uA/viewform?usp=header";

function motionReduced(){
 return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function renderSettings(root,{state,modal,save,apply,changed,units,practice,retake,clear,escape}) {
 const switches=[["musicOff","背景音樂"],["mute","音效"]];
 const easter={money:["財富自由","本功能仍在開發中"],grandma:["祖母管理","請直接與您的祖母聯繫"],psy:["專業心理服務","我們不是心理系的"],service:["客服","您好，目前為您服務的是Puzz。若要尋找其他客服，請再次聯繫Puzz"]};
 const closing='<div class="btns"><button class="btn w" data-close>關閉</button></div>';
 const safeLinks=`<div class="settings-links"><a href="${episodeTwo}" target="_blank" rel="noopener noreferrer">YouTube 第二集</a><a href="https://www.instagram.com/mbti_survivalguide/" target="_blank" rel="noopener noreferrer">Instagram</a><a href="${puzzifyFormURL}" target="_blank" rel="noopener noreferrer">點子募集表單</a></div>`;
 root.innerHTML=`<div class="page pad settings-page"><h1>設定</h1><section class="settings-group" aria-label="聲音">${switches.map(([key,label])=>`<label class="settings-row"><span>${label}</span><input type="checkbox" role="switch" data-settings-switch="${key}" ${!state[key]?"checked":""}></label>`).join("")}</section>
  <h2>重新遊玩</h2><section class="settings-group"><button class="settings-row" data-settings="practice" ${units.length?"":"disabled"}>重新學習 <span class="settings-note">${units.length?"選擇已通過的單元":"解鎖年度結果後開放"}</span></button><button class="settings-row" data-settings="retake" ${state.finale?.completed&&state.recap?.completed?"":"disabled"}>重新測驗 <span class="settings-note">${state.finale?.completed&&state.recap?.completed?"從第一關開始":"完成課程並解鎖結果後開放"}</span></button></section>
  <h2>其他服務</h2><section class="settings-group">${Object.entries(easter).map(([id,[title]])=>`<button class="settings-row" data-settings="${id}">${title}</button>`).join("")}<button class="settings-row" data-settings="transfer">轉移進度 <span class="settings-note">換瀏覽器或換手機時接著玩</span></button><button class="settings-row" data-settings="about">關於我們</button><button class="settings-row" data-settings="privacy">隱私說明</button><button class="settings-row settings-danger" data-settings="clear">清除遊戲資料</button></section>
  <section class="settings-version"><strong>PUZZ Version 6.7.67</strong><p><span style="display:block">修正部分已知問題</span><span style="display:block">新增部分未知問題</span><span style="display:block">祖母的相關功能已獲得改善</span></p></section></div>`;
 for(const input of root.querySelectorAll("[data-settings-switch]"))input.onchange=()=>{
  const key=input.dataset.settingsSwitch;
  state[key]=!input.checked;
  changed();
  save();apply();
 };
 const actions={
  privacy:()=>modal(`<h2>隱私說明</h2><div class="settings-policy"><p>存檔留在這個瀏覽器。Puzz 想帶走，牠忘了帶隨身碟。</p><p>清除遊戲資料後，牠會失去關於您的記憶。下載過的圖還在，請勿拿來幫牠恢復記憶。</p><p>點進別人的網站後，請和他們的狗談。</p></div>${closing}`),
  about:()=>modal(`<h2>《MBTI生存指南》</h2><p>由 Doulingo 的 2.5 人團隊與 Puzz 製作。遊玩結果僅供娛樂。</p>${safeLinks}${closing}`),
  transfer:()=>{
   const prepared=saveTransfer.prepare();
   modal(`<h2>轉移進度</h2><p>每個瀏覽器的存檔是分開的。在另一個瀏覽器打開這個連結，就會帶著目前的進度繼續</p><p class="settings-transfer-note" role="status"></p><div class="btns">${saveTransfer.inApp?'<button class="btn w" id="transfer-open">用瀏覽器開啟</button><button class="btn ghost w" id="transfer-copy">複製存檔連結</button>':'<button class="btn w" id="transfer-copy">複製存檔連結</button>'}<button class="btn ghost w" data-close>關閉</button></div>`,()=>{
    const note=document.querySelector(".settings-transfer-note");
    const copied=(ok,href)=>{
     if(ok){note.textContent="已複製，到另一個瀏覽器的網址列貼上並打開";return}
     note.textContent="無法自動複製，請長按下方連結全選後複製";
     const area=document.createElement("textarea");
     area.className="settings-transfer-link";area.readOnly=true;area.value=href;
     note.after(area);area.select();
    };
    document.getElementById("transfer-copy").onclick=()=>{
     if(prepared.href)saveTransfer.copyText(prepared.href).then(ok=>copied(ok,prepared.href));
     else prepared.promise.then(href=>href&&saveTransfer.copyText(href).then(ok=>copied(ok,href)));
    };
    const open=document.getElementById("transfer-open");
    if(open)open.onclick=()=>saveTransfer.openExternal(prepared,text=>{note.textContent=text});
   });
  },
  clear:()=>modal('<h2>您確定要讓我們忘記這段關係嗎</h2><p>將清除這台裝置上本遊戲的進度、設定、收藏與年度回顧</p><div class="btns"><button class="btn w" data-close>取消</button><button class="end" id="settings-clear">清除遊戲資料</button></div>',()=>document.getElementById("settings-clear").onclick=clear),
  practice:()=>modal(`<h2>重新學習</h2><p>完成單元後，新作答會用來更新您的年度結果</p><div class="btns">${units.map(({id,title})=>`<button class="btn ghost w" data-practice="${id}">${escape(title)}</button>`).join("")}<button class="btn w" data-close>取消</button></div>`,()=>document.querySelectorAll("[data-practice]").forEach(b=>b.onclick=()=>practice(+b.dataset.practice))),
  retake:()=>modal('<h2>開始新的測驗</h2><p>從第一關開始重新抽取題目和寶箱</p><p>完成測驗後，新結果會取代上一份</p><div class="btns"><button class="btn w" data-close>取消</button><button class="end" id="settings-retake">開始重新測驗</button></div>',()=>document.getElementById("settings-retake").onclick=retake),
 };
 for(const button of root.querySelectorAll("[data-settings]"))button.onclick=()=>{
  const id=button.dataset.settings;
  if(actions[id])actions[id]();
  else modal(`<h2>${easter[id][0]}</h2><p>${easter[id][1]}</p>${closing}`);
 };
}
