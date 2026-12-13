const unitOneMedia = {
  sixtySeven: "assets/unit-one/67.mp3",
  wood: "assets/unit-one/wooden-fish-leveled.wav",
  idol: "assets/unit-one/idol.mp3",
  grandma: "assets/unit-one/sell-your-grandma-leveled.wav",
  family: "assets/unit-one/family-mart.mp3",
  px: "assets/unit-one/px-mart.mp3",
};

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
    id: "retirement", t: "normalChoice", k: "圖片選擇", name: "退休生活",
    p: "請選出一位正在積極規劃退休生活的老人",
    images: ["grandma-knitting.png", "grandpa-dj.png", "grandma-stocks.png", "grave.png"],
    options: [
      ["坐在搖椅上編織的祖母", "這位祖母目前具有穩定的退休生活"],
      ["在夜店擔任 DJ 的祖父", "這位祖父正在拓展夜間事業"],
      ["看著股票暴跌的祖母", "這位祖母可能需要延後退休"],
      ["墳墓", "這位已完成退休生活的所有規劃", "wood"],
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
    id: "fill", t: "normalChoice", k: "填空", name: "祖父的工作",
    p: "請選擇最適合的答案",
    sentence: ["不幸的是，我的祖父因為", "而失去了他的工作"],
    options: [
      ["在辦公室大跳", "祖父目前正在尋找新的表演場地"],
      ["賣掉了公司的印表機", "相關部門正在確認印表機的下落"],
      ["成為了一名日本偶像", "我們祝福祖父的演藝事業", "idol"],
      ["台股大跌", "我們已將此事列入祖父的財務紀錄"],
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

function checkoutReply(tiles, answer) {
  if (answer.every((tile, i) => tile === tiles[i])) return "正確，您已具備部分勞動能力";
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
