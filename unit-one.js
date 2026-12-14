const unitOneMedia = {
  sixtySeven: "assets/unit-one/67.mp3",
  wood: "assets/unit-one/wooden-fish-leveled.wav",
  idol: "assets/unit-one/idol.mp3",
  grandma: "assets/unit-one/sell-your-grandma-leveled.wav",
  family: "assets/unit-one/family-mart.mp3",
  px: "assets/unit-one/px-mart.mp3",
};

function grandmaSaleAsset(answer) {
  if (!Array.isArray(answer)) return null;
  const afterBa = answer.indexOf("把") + 1;
  if (!afterBa) return null;
  const object = answer.slice(afterBa);
  return object.includes("祖母") ? "grandma" : object.includes("貓") ? "cat" : null;
}

const unitOneQuestions = [
  {
    id: "birthday", t: "normalChoice", k: "情境選擇", name: "祖父生日",
    p: "請選擇一則適當的祝福",
    dialogue: "您的朋友宣布今天是他八十歲祖父的生日",
    options: [
      ["祝爺爺生日快樂", "您的祝福已成功傳達"],
      ["有沒有要抽Gogoro", "祖父目前沒有提供抽獎活動"],
      ["大展鴻圖", "我們祝福祖父的事業發展"],
      ["阿公67", "經過確認，祖父今年八十歲", "sixtySeven"],
    ],
  },
  {
    id: "retirement", t: "normalChoice", k: "圖片選擇", name: "值得信賴的對象",
    p: "請選擇一個值得信賴的對象",
    images: ["professional.png", "grave.webp", "mrbeast.png", null],
    options: [
      ["穿著西裝的專業人士", "您似乎對西裝抱有一定程度的信任"],
      ["一座墓碑", "至少對方不會向您撒謊"],
      ["手捧美金的野獸先生", "恭喜，您已被選中"],
      ["Puzz", "正確，本題由Puzz負責審核"],
    ],
  },
  {
    id: "grandma", t: "normalListening", k: "聽力排列", name: "語音排列",
    p: "請翻譯您聽到的內容",
    tiles: ["貓", "把", "我的", "祖母", "賣掉了"],
    replies: {
      "貓把我的祖母賣掉了": "正確，您的聽力表現相當良好",
      "我的貓把祖母賣掉了": "我們建議您重新評估這隻貓",
      "我的祖母把貓賣掉了": "您聽錯了本次交易的主要對象",
      "祖母把我的貓賣掉了": "您的祖母具有一定程度的商業能力",
    },
  },
  {
    id: "fill", t: "normalChoice", k: "填空", name: "吉米的工作",
    p: "請選擇最適合的答案",
    sentence: ["不幸的是，吉米因為", "而失去了他的工作"],
    options: [
      ["在辦公室大跳", "吉米大跳的時候，主管就在旁邊蹲"],
      ["賣掉了公司的印表機", "相關部門正在確認印表機的下落"],
      ["成為了一名日本偶像", "我們祝福吉米的演藝事業", "idol"],
      ["台股大跌", "我們已將此事列入吉米的財務紀錄"],
    ],
  },
  {
    id: "checkout", t: "normalListening", k: "聽力排列", name: "全家教育訓練",
    p: "請依照您聽到的內容排列句子",
    tiles: [
      "不上這個破課了，去全家刷條碼", "客人走進商店", "登等等登登登 等登登登等登", "您好歡迎光臨",
      "拿起客人放在桌上的麵包", "逼", "拿起客人放在桌上的飲料", "逼", "請問有會員嗎",
      "在螢幕上輸入手機號碼", "幫我按一下前面確認喔", "發票幫你存裡面嗎", "這樣總共是四十九元",
      "雙手接過客人的100元鈔票", "按下結帳", "從彈出的收銀盤撈出50元和1元", "用雙手遞給客人", "謝謝",
    ],
  },
];

// 圖片題沿用原本的關卡與計分資料，讓舊存檔的作答仍可計分
const legacyPictureAnswers = ["坐在搖椅上編織的祖母", "在夜店擔任 DJ 的祖父", "看著股票暴跌的祖母", "墳墓"];
function pictureAnswerScoreIndex(answer) {
  const index = unitOneQuestions[1].options.findIndex(([label]) => label === answer);
  return index >= 0 ? [0, 3, 2, 1][index] : legacyPictureAnswers.indexOf(answer);
}
const choseGrave = answer => answer === "一座墓碑" || answer === legacyPictureAnswers[3];

const retakeBirthday={
 ...unitOneQuestions[0],variant:"social",name:"社群留言",
 p:"您會留下哪一則留言",
 dialogue:"朋友上傳了祖父八十歲生日的照片",
 options:[
  ["祝祖父生日快樂，平安健康","您的留言已送出"],
  ["已讀亂回：請問抽獎到幾點","主辦方尚未發布抽獎辦法"],
  ["問祖父願不願意上台大跳","相關演出仍在協調中"],
  ["留言：祖父今年又是67歲","我們仍然採用原本的年齡紀錄","sixtySeven"],
 ],
};

// 全家那題只放部分句子時的評語，越前面越優先
function checkoutPartialReply(tiles, answer) {
  const count = tile => answer.filter(item => item === tile).length;
  const has = index => count(tiles[index]) > 0;
  const only = index => answer.length === count(tiles[index]);
  const beeps = count("逼");
  if (answer.length === 1 || only(5)) {
    if (has(0)) return "您已完成教育訓練中最真實的部分，門市表示可以理解";
    if (has(1)) return "客人走進了商店，然後就沒有然後了";
    if (has(2)) return "您成功把自己訓練成一扇自動門";
    if (has(3)) return "您已掌握本門市最常使用的一句話，其他的交給緣分";
    if (has(4) || has(6)) return "您拿起了商品，然後跟客人一起站在原地";
    if (beeps) return beeps > 1 ? "您逼了兩聲，但沒有任何商品，收銀機正在懷疑人生" : "您只逼了一聲，收銀機已將您登記為一項商品";
    if (has(8)) return "您只問了有沒有會員，客人到現在還在等下一句";
    if (has(9)) return "您輸入了一支手機號碼，我們不確定是誰的";
    if (has(10)) return "客人按了確認，但他不知道自己確認了什麼";
    if (has(11)) return "發票已經存好了，雖然沒有任何東西被買走";
    if (has(12)) return "您直接報了價格，客人還沒拿任何東西就欠了四十九元";
    if (has(13)) return "您收下了一百元，然後就沒有然後了，客人正在考慮報警";
    if (has(14)) return "您按下了結帳，收銀機現在只收到您的決心";
    if (has(15)) return "您從收銀盤撈出了51元，請問這是要給誰的";
    if (has(16)) return "您用雙手遞出了空氣，非常有禮貌";
    if (has(17)) return "您只說了謝謝，客人到現在還不知道自己謝了什麼";
  }
  if (!has(0) && answer.length === tiles.length - 1) return "您決定好好上完這堂課，我們有點感動";
  if (has(0) && answer.length <= 3) return "您很快就決定不上這個破課了，這份果斷值得嘉許";
  if (has(13) && !has(15)) return "您收了客人的一百元，沒有找錢，門市本月業績將大幅成長";
  if (has(15) && !has(13)) return "您把錢給了客人，但沒有收他的錢，本月虧損由您負責";
  if ((has(4) || has(6)) && !beeps) return "您沒有掃描任何商品，這筆交易在系統裡不存在";
  if (beeps && !has(4) && !has(6)) return "您掃描了空氣，本門市暫時無法替空氣開立發票";
  if (!has(3) && !has(17)) return "您全程沒有打招呼也沒有道謝，效率很高，態度有待加強";
  if (!has(8) && !has(9) && !has(10)) return "您跳過了會員流程，客人的點數我們先收下了";
  if (!has(12)) return "您沒有告訴客人要付多少錢，結帳全憑客人的良心";
  if (answer.length <= tiles.length / 2) return "您只做了一半不到的流程，剩下的交給下一位店員";
  return "您漏掉了幾個步驟，客人沒有發現，但我們發現了";
}

// 全部放完，而且有七成以上的句子前後順序正確，就算全對
// 用最長共同子序列計算：照正確順序排下來的句子最多有幾句
function checkoutMostlyRight(tiles, answer) {
  if (!Array.isArray(answer) || answer.length < tiles.length) return false;
  let row = new Array(answer.length + 1).fill(0);
  for (const tile of tiles) {
    const next = [0];
    for (let j = 0; j < answer.length; j++) next.push(tile === answer[j] ? row[j] + 1 : Math.max(row[j + 1], next[j]));
    row = next;
  }
  return row[answer.length] >= tiles.length * 0.7;
}

function checkoutReply(tiles, answer) {
  if (answer.length < tiles.length) return checkoutPartialReply(tiles, answer);
  if (checkoutMostlyRight(tiles, answer)) return "正確，您已具備部分勞動能力";
  const at=index=>answer.indexOf(tiles[index]);
  const firstBeep=at(5),lastBeep=answer.lastIndexOf("逼");
  if(at(17)===0)return "您似乎非常希望這位顧客離開";
  if(at(15)<at(13))return "您目前可能不適合負責現金交易。建議先收到錢，再把錢給出去";
  if(firstBeep+1===lastBeep)return "您可能需要重新掃描其中一項商品。麵包不會因為逼兩聲就變成飲料";
  if(at(3)<at(1))return "您已向尚未進門的客人打招呼。很少有員工能把服務做到店外";
  if(at(16)<at(15))return "您已用雙手遞出尚未從收銀盤拿到的東西";
  if(at(17)<at(12))return "您謝謝了客人，但目前尚未告知他應該謝什麼";
  if(at(13)<at(12))return "客人還沒聽到金額就先付錢了，他比我們還相信您";
  if(at(14)<at(13))return "您按下了結帳，但收銀機現在只能收到您的決心";
  if(at(10)<at(9))return "客人按了確認。至於確認了什麼，我們還沒輸入";
  if(at(9)<at(8))return "您先輸入手機號碼才問有沒有會員。您似乎比客人更了解自己的會員狀態";
  if(firstBeep<Math.min(at(4),at(6)))return "您先掃描了空氣。本門市暫時無法替空氣開立發票";
  if(lastBeep<Math.max(at(4),at(6)))return "還有商品沒拿到，條碼已經感受到您的敬業";
  if(at(11)<at(8))return "您先把發票存進去了。目前還沒找到可以存的地方";
  if(at(0)>at(1))return "客人都進門了，您才決定不上這個破課。請先照顧眼前的麵包";
  return "與門市原本的順序略有出入。您的教育訓練時數照算，薪水也是";
}

function bindWordDrag(line, scroller, insert) {
  const tiles = line.parentElement, stage = scroller.parentElement;
  let drag = null, preview = null, marker = null, frame = 0, suppressClick = false;

  function dropAt(x, y) {
    const bounds = line.getBoundingClientRect(), viewport = scroller.getBoundingClientRect();
    if (y < viewport.top || y > viewport.bottom ||
        x < bounds.left - 8 || x > bounds.right + 8 || y < bounds.top - 8 || y > bounds.bottom + 8) return null;

    const cards = [...line.children].filter(card => card !== drag.tile).map((card, index) => ({
      card, index, rect: card.getBoundingClientRect(),
    }));
    if (!cards.length) return {index: 0};
    const first = cards[0], last = cards.at(-1);
    if (y < first.rect.top) return {index: 0, card: first.card, edge: "before"};
    if (y >= last.rect.bottom) return {index: cards.length, card: last.card, edge: "after"};

    const distance = ({rect}) => Math.abs(y - (rect.top + rect.bottom) / 2);
    const closest = cards.reduce((nearest, card) => distance(card) < distance(nearest) ? card : nearest);
    const row = cards.filter(({rect}) => rect.top === closest.rect.top);
    const next = row.find(({rect}) => x < (rect.left + rect.right) / 2);
    if (next) return {index: next.index, card: next.card, edge: "before"};
    const end = row.at(-1);
    return {index: end.index + 1, card: end.card, edge: "after"};
  }

  function clearMarker() {
    marker?.removeAttribute("data-drop-edge");
    marker = null;
    line.classList.remove("word-drop-active");
  }

  function cancel() {
    if (!drag) return;
    const {tile, pointerId} = drag;
    drag = null;
    cancelAnimationFrame(frame);
    clearMarker();
    preview?.remove();
    preview = null;
    tile.classList.remove("word-drag-source");
    if (tile.hasPointerCapture(pointerId)) tile.releasePointerCapture(pointerId);
  }

  function render() {
    if (!tiles.isConnected || tiles.closest("[inert]")) {cancel();return}
    const {x, y, dx, dy} = drag, viewport = scroller.getBoundingClientRect();
    if (x >= viewport.left && x <= viewport.right) {
      const scroll = Math.max(0, y - viewport.bottom + 36) - Math.max(0, viewport.top + 36 - y);
      if (scroll) scroller.scrollTop += Math.min(13, Math.max(-13, scroll * .28));
    }
    const origin = stage.getBoundingClientRect();
    preview.style.transform = `translate(${x - dx - origin.left}px,${y - dy - origin.top - 14}px)`;
    const drop = dropAt(x, y);
    const card = drop?.card ?? null;
    if (marker !== card) {
      marker?.removeAttribute("data-drop-edge");
      marker = card;
    }
    line.classList.toggle("word-drop-active", Boolean(drop));
    if (marker && marker.dataset.dropEdge !== drop.edge) marker.dataset.dropEdge = drop.edge;
    frame = requestAnimationFrame(render);
  }

  tiles.addEventListener("pointerdown", event => {
    if (drag || !event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    const tile = event.target.closest("button.wt");
    if (!tile || tile.disabled) return;
    const rect = tile.getBoundingClientRect();
    drag = {tile, pointerId: event.pointerId, x: event.clientX, y: event.clientY,
      dx: event.clientX - rect.left, dy: event.clientY - rect.top, width: rect.width};
    tile.setPointerCapture(event.pointerId);
  });
  tiles.addEventListener("pointermove", event => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    const x = event.clientX, y = event.clientY;
    if (!preview && Math.hypot(x - drag.x, y - drag.y) < 7) return;
    Object.assign(drag, {x, y});
    if (preview) return;
    suppressClick = true;
    drag.tile.classList.add("word-drag-source");
    preview = document.createElement("div");
    preview.className = "wt word-drag-preview";
    preview.textContent = drag.tile.textContent;
    preview.style.width = `${drag.width}px`;
    preview.setAttribute("aria-hidden", "true");
    stage.append(preview);
    render();
  });
  tiles.addEventListener("pointerup", event => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    const {tile} = drag;
    const touchTap = !preview && event.pointerType === "touch";
    const drop = preview && dropAt(event.clientX, event.clientY);
    cancel();
    if (tiles.closest("[inert]")) return;
    if (drop) insert(Number(tile.dataset.u ?? tile.dataset.w), drop.index);
    if (touchTap && !tile.disabled) {
      // 拖曳後，瀏覽器有時會省略下一次觸控的 click。
      suppressClick = true;
      tile.click();
    }
  });
  for (const type of ["pointercancel", "lostpointercapture"]) {
    tiles.addEventListener(type, event => {if (event.pointerId === drag?.pointerId) cancel()});
  }
  const blockClick = event => {
    if (!suppressClick || !event.detail || !tiles.contains(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
  };
  document.addEventListener("click", blockClick, true);
  return () => {
    cancel();
    document.removeEventListener("click", blockClick, true);
  };
}
