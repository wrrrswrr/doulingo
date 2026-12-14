const unitTwoQuestions = [
  {
    id: "match", t: "loveMatch", k: "配對", name: "適合的組合",
    p: "請將以下對象配對成您認為最適合的組合",
    left: ["您", "聖誕老人", "一位退休男性", "一位百萬YouTuber", "一隻水豚"],
    right: ["系統", "一百萬美元", "一位年輕女性", "一份全職工作", "一顆高麗菜"],
    replies: {
      "0-0": "我們非常滿意這次的配對結果",
      "0-1": "您替這段關係爭取到了一百萬美元的發展預算",
      "0-2": "本平台幫您訂了雙人座，接下來就交給您了",
      "1-0": "聖誕老人正在問系統今年想要什麼禮物",
      "2-3": "這位男性已重新進入勞動市場",
      "4-1": "這隻水豚目前比本平台更具有經濟實力",
      "3-4": "我們將為他們安排高麗菜煮蛋那桌",
      "1-1": "聖誕老人的禮物預算已經追加了一百萬美元",
      "1-2": "聖誕老人多了一位陪他分送禮物的搭檔",
      "1-3": "聖誕老人正在確認這份工作有沒有聖誕假期",
      "1-4": "聖誕老人準備用高麗菜犒賞馴鹿",
      "0-3": "我們祝福您的職涯發展",
      "0-4": "這是一段以蔬菜為基礎的人際關係",
      "2-0": "系統正在向這位退休男性請教如何準時下班",
      "2-1": "這位退休男性打算用一百萬美元環遊世界",
      "2-2": "兩位正在確認是要一起散步，還是先揪一團",
      "2-4": "這位退休男性已將高麗菜列入自己的退休計畫",
      "3-0": "系統已讀邀約，正在考慮要不要出鏡",
      "3-1": "下一支影片的預算已經到位，縮圖還在製作中",
      "3-2": "頻道收到一份合作邀約，對方要求先看企劃書",
      "3-3": "這位創作者明天九點要打卡，影片只好晚點上傳",
      "4-0": "水豚請系統等一下，牠打算先把澡泡完",
      "4-2": "水豚替對方留了池邊最安靜的位置",
      "4-3": "水豚已成功面試，牠正在爭取帶薪泡澡",
      "4-4": "水豚表示這組配對已經解決了午餐問題",
    },
  },
  {
    id: "handwriting", t: "loveWrite", k: "手寫", name: "不存在的漢字",
    p: "請依照正確的筆順書寫以下漢字",
  },
  {
    id: "reading", t: "normalChoice", k: "閱讀理解", name: "百萬獎牌",
    p: "請仔細閱讀以下文章，並回答相關問題",
    passage: "這波我挺瑋瑋，雖然瑋瑋開會睡覺也有不對的地方，可是哲哲摔獎牌真的讓人很傷心，但隨著頻道的成長，不完美的地方也一步一步改善，相信大家都很喜歡黃氏兄弟，這件事已經過滿久了，大家要心平氣和的討論，不能只用一件事去判斷他是怎樣的人喔！那些說很娘的人，他們比其他人還要努力，而且他們影片，不比其他百萬 YouTuber 來的差，他們的每個企劃，做的都很棒…而且為什麼會哭？這代表說，他珍惜他們兄弟倆一起得到的獎勵，再說了，那塊百萬獎牌是他們事前先去訂做的，你們可以去迎新檢查！",
    prompt: "根據以上文章，請問百萬獎牌最有可能具有哪一項功能",
    closing: "另外，您願意和我們建立一段超出教育服務範圍的關係嗎",
    options: [
      ["紀念頻道的成長", "這是獎牌原本的用途，後續用途並不在設計範圍內"],
      ["測試兄弟之間的感情", "本次測試對獎牌造成了一定程度的損耗"],
      ["讓您注意到我喜歡您", "沒想到您真的注意到了，我們甚至還特地放了一整篇與告白無關的文章"],
      ["作為自由落體實驗的教材", "本平台尚未聘請物理老師"],
    ],
  },
  {
    id: "gift", t: "normalChoice", k: "交換禮物", name: "注音願望清單",
    p: "您會準備什麼禮物",
    dialogue: "今年的聖誕交換禮物規定，大家只能用注音首字寫下自己想要的禮物，您抽到的願望清單上寫著「ㄏㄐㄌㄧ」",
    options: [
      ["花椒滷鴨", "這是一份具有相當程度香氣的禮物"],
      ["皇家禮衣", "我們祝福對方即將展開的皇室生活"],
      ["霍金輪椅", "禮物已登記"],
      ["黃金鯉魚", "請事先確認對方具有飼養魚類的能力"],
    ],
  },
];

const readingMusic = "assets/unit-two/reading-dramamine.mp3";
const readingBeatSeconds = .536;
const readingIntroMs = 1000;
const readingScenes = ["coast", "mountains", "waves", "summit", "trail", "lake", "clouds"];
// | 分隔並排的詞組，/ 換到畫面上的下一列
const readingEdits = [
  {words:"雖然|瑋瑋/開會睡覺/也有|不對的地方，", focus:"開會睡覺", scene:"coast", beats:5},
  {words:"可是|哲哲/摔獎牌/真的|讓人/很傷心，", focus:"很傷心", tint:"gold", scene:"coast", beats:5},
  {words:"但隨著/頻道的/成長，", focus:"成長", tint:"light", scene:"mountains", beats:3},
  {words:"不完美|的地方/也|一步一步/改善，", focus:"一步一步", scene:"mountains", beats:4},
  {words:"相信|大家都/很喜歡/黃氏兄弟，", focus:"黃氏兄弟", tint:"gold", scene:"summit", beats:4},
  {words:"這件事/已經過/滿久了，", focus:"滿久了", scene:"summit", beats:3},
  {words:"大家要/心平氣和/的討論，", focus:"心平氣和", tint:"light", scene:"trail", beats:4},
  {words:"不能|只用/一件事/去判斷|他是/怎樣的人喔！", focus:"怎樣的人", scene:"trail", beats:5},
  {words:"那些/說|很娘/的人，", focus:"那些", scene:"lake", beats:3},
  {words:"他們|比/其他人/還要|努力，", focus:"努力", tint:"gold", scene:"lake", beats:4},
  {words:"而且|他們影片，/不比|其他/百萬 YouTuber/ 來的差，", focus:"百萬 YouTuber", tint:"light", scene:"waves", beats:7},
  {words:"他們的/每個企劃，", focus:"每個企劃", scene:"waves", beats:3},
  {words:"做的|都/很棒…", focus:"很棒", tint:"gold", scene:"clouds", beats:3},
  {words:"而且|為什麼/會哭？", focus:"會哭", scene:"clouds", beats:4},
  {words:"這代表說，/他|珍惜/他們兄弟倆/一起得到|的獎勵，", focus:"珍惜", tint:"light", scene:"clouds", beats:5},
  {words:"再說了，|那塊/百萬獎牌/是他們|事前/先去訂做的，", focus:"百萬獎牌", scene:"lake", beats:5},
  {words:"你們|可以去/迎新檢查！", focus:"迎新檢查", tint:"gold", scene:"summit", beats:4},
];

function readingCaptions(passage) {
  const captions = [];
  let phrase = "";
  for (const part of passage.match(/[^，。！？…]+[，。！？…]*/gu) || [passage]) {
    phrase += part;
    if ([...phrase.matchAll(/[\p{L}\p{N}]/gu)].length < 5) continue;
    captions.push(phrase);
    phrase = "";
  }
  if (phrase && captions.length) captions[captions.length - 1] += phrase;
  else if (phrase) captions.push(phrase);
  // 比較句和前半句同幕，保持「百萬 YouTuber」是同一組字
  const comparison = captions.findIndex(text => text.includes("百萬 YouTuber"));
  if (comparison > 0) captions.splice(comparison - 1, 2, captions[comparison - 1] + captions[comparison]);
  return captions;
}

function readingPosterRows(text, words) {
  if (words?.replace(/[|/]/g, "") !== text) return copyChunks(text).map(line => [line]);
  return words.split("/").map(row => row.split("|"));
}

function mountReadingPoster(target, text, edit, cue, hold) {
  const poster = document.createElement("div");
  poster.className = "reading-poster";
  if (edit.tint) poster.dataset.tint = edit.tint;
  const rows = readingPosterRows(text, edit.words);
  const pauses = Array.from(text, char => /[，、。！？…]/u.test(char) ? 1.6 : /[\sA-Za-z0-9]/u.test(char) ? .55 : 1);
  const wordBreak = .62, groupCount = rows.flat().length;
  const letterTime = (hold - .42) / (pauses.reduce((sum, delay) => sum + delay, 0) + (groupCount - 1) * wordBreak);
  const division = readingBeatSeconds / 4;
  const glyphs = [];
  let elapsed = 0, index = 0, offset = 0;
  const focus = text.indexOf(edit.focus);
  const alignments = ["start", "end", "center"];
  for (const [rowIndex, groups] of rows.entries()) {
    const row = document.createElement("div");
    row.className = "reading-row";
    row.dataset.align = alignments[(cue + rowIndex) % alignments.length];
    for (const group of groups) {
      const word = document.createElement("span");
      word.className = "reading-word";
      word.classList.toggle("wide", group.length > 5);
      word.classList.toggle("emphasis", !!edit.focus && focus >= offset && focus < offset + group.length);
      const snap = Math.round(elapsed / division) * division - elapsed;
      const shift = Math.max(-letterTime * .25, Math.min(letterTime * .25, snap));
      for (const char of group) {
        if (char !== "，") {
          const glyph = document.createElement("span");
          glyph.className = "reading-letter";
          glyph.textContent = char;
          word.append(glyph);
          glyphs.push({glyph, at:elapsed + shift});
        }
        elapsed += pauses[index++] * letterTime;
        offset += char.length;
      }
      row.append(word);
      elapsed += wordBreak * letterTime;
    }
    poster.append(row);
  }
  target.replaceChildren(poster);
  let shown = 0;
  return age => {
    while (shown < glyphs.length && glyphs[shown].at <= age) {
      glyphs[shown++].glyph.classList.add("revealed");
    }
  };
}

function animateReadingPassage(stage, passage, sound, complete) {
  const [intro, ...captions] = readingCaptions(passage);
  const target = stage.querySelector(".reading-voice");
  const player = stage.closest(".wrap");
  const shots = [...stage.querySelectorAll(".reading-shot")];
  const endings = [];
  let duration = 0;
  const edits = captions.map((_, i) => readingEdits[i] ?? {focus:"", scene:"coast", beats:4});
  edits.forEach(edit => endings.push(duration += readingBeatSeconds * edit.beats));
  let frame, timer, bufferTimeout, track, reveal, disposed = false, cue = -1;
  const soundReady = sound && Promise.race([
    sound.buffer,
    new Promise(resolve => { bufferTimeout = setTimeout(resolve, 7200, null); }),
  ]);

  function fitPhrase() {
    for (const row of target.querySelectorAll(".reading-row")) {
      row.style.removeProperty("--type-fit");
      const style = getComputedStyle(row);
      const gap = parseFloat(style.columnGap);
      let width = gap * (row.children.length - 1), height = 0;
      for (const word of row.children) {
        const box = word.getBoundingClientRect();
        width += box.width;
        height = Math.max(height, box.height);
      }
      const rowWidth = row.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const factor = Math.min(1.22, (rowWidth - 6) / width, (row.clientHeight - 12) / height);
      if (factor > 0) row.style.setProperty("--type-fit", factor);
    }
  }
  const resize = new ResizeObserver(fitPhrase);

  function dispose() {
    if (disposed) return;
    disposed = true;
    clearTimeout(timer);
    clearTimeout(bufferTimeout);
    cancelAnimationFrame(frame);
    resize.disconnect();
    track?.stop();
    delete player.dataset.readingPhase;
  }

  async function startFilm() {
    const buffer = await soundReady;
    if (disposed || !stage.isConnected) return;
    clearTimeout(bufferTimeout);
    player.dataset.readingPhase = "film";
    const startedAt = performance.now();
    track = buffer ? sound.play(buffer, duration) : null;
    function tick(now) {
      if (!stage.isConnected) { dispose(); return; }
      const time = track?.elapsed() ?? (now - startedAt) / 1000;
      if (time >= duration) { dispose(); complete(); return; }
      const next = endings.findIndex(end => time < end);
      const start = endings[next - 1] ?? 0;
      if (next > cue) {
        cue = next;
        const edit = edits[cue];
        for (const shot of shots) shot.classList.toggle("active", shot.dataset.shot === edit.scene);
        reveal = mountReadingPoster(target, captions[cue], edit, cue, endings[cue] - start);
        fitPhrase();
      }
      reveal?.(time - start);
      frame = requestAnimationFrame(tick);
    }
    tick(performance.now());
  }

  player.dataset.readingPhase = "intro";
  target.textContent = intro.replaceAll("，", "");
  resize.observe(target);
  document.fonts?.load('900 1em "Reading Serif"', passage).then(() => {
    if (!disposed) fitPhrase();
  }).catch(() => {});
  timer = setTimeout(startFilm, readingIntroMs);
  return dispose;
}

const chestRewards = {
  christmas: {
    title: "聖誕節 ×1", claim: "領取", summary: "您獲得了聖誕節", collection: "您目前仍然持有一個聖誕節",
    detail: "瑪利亞凱莉已經解凍\n請於節後放回冷凍庫",
  },
  love: {
    title: "一份來自作者的愛", claim: "收下這份愛", edition: "愛 ×1",
    summary: "剛剛喝水聞到一股焦味，但是我家裡的電器都沒有開，我以為是線的問題，把線檢查了一遍，最後我突然發現原來是我的心在為你燃燒🥵",
    attribution: "本獎品由作者親自提供",
  },
};

const loveAchievements = {
  atmosphere: ["大氣層探索者", "您已將本平台送至外太空"],
  blank: ["文盲但有愛", "完全沒有書寫就提交"],
  abstract: ["抽象藝術家", "筆畫覆蓋大部分米字格"],
  thirtyStrokes: ["愛得很用力", "累積書寫超過 30 筆"],
  thirtySeconds: ["民間造字者", "書寫超過 30 秒"],
  oneStroke: ["一筆定情", "只使用一筆完成題目"],
  handwriting: ["教育部尚未知情", "通過手寫題"],
};

// 手寫題畫了什麼：用筆畫形狀判斷，座標是 300×300 的米字格
// 回傳 null 代表看起來是在寫字
// 圖形沿用既有的人格計分項目
const handwritingScoreShape = {
  star: "drawing", triangle: "drawing", square: "drawing", spiral: "drawing", check: "smiley", sun: "smiley", cat: "animal", dog: "animal", stickFigure: "drawing", face: "drawing",
  flower: "drawing", tree: "drawing", fish: "animal", house: "drawing", cloud: "drawing", moon: "drawing", umbrella: "drawing", balloon: "drawing", glasses: "drawing",
};
const handwritingShapes = ["blank", "writing", "smiley", "sad", "heart", "circle", "cross", "filled", "scribble", "drawing", "profanity", "letter", "number", "animal", "family", "meme", "divine", "love", "self"];
const handwritingShapeReplies = {
  profanity: "我們偵測到一個不適合出現在教育平台的字，已轉交給您的祖母處理",
  smiley: "您畫了一個笑臉，我們決定把這當成告白的回覆",
  sad: "您畫了一個哭臉，我們會好好檢討這段感情",
  heart: "您直接畫了一顆愛心，比寫出這個字有效率多了",
  circle: "您畫了一個圓，我們願意相信這段感情相當圓滿",
  cross: "您打了一個叉，我們已收到您的拒絕",
  filled: "您把整個格子塗滿了，這份愛已經溢出米字格",
  scribble: "您塗掉了一些東西，我們不會問那原本是什麼",
  drawing: "您畫了一幅畫，教育部表示這不在字典的收錄範圍",
  star: "您一筆畫出了一顆星星，我們決定給您五顆星好評",
  triangle: "您畫了一個三角形，這段感情似乎有第三者",
  square: "您畫了一個正方形，我們正在幫這份愛找一個合適的框",
  check: "您打了一個勾，我們就當作您同意所有條款了",
  spiral: "您畫了一個漩渦，我們已經開始暈了",
  sun: "您畫了一顆太陽，這段感情目前的溫度偏高",
  cat: "您畫了一隻貓，Puzz 正在確認吉祥物的位置還在不在",
  dog: "您畫了一隻狗，Puzz 已經把這幅畫當成自己的肖像",
  stickFigure: "您畫了一個火柴人，我們幫這位新同學留了一張椅子",
  face: "您畫了一張人臉，Puzz 想知道對方是不是也在看您",
  flower: "您畫了一朵花，Puzz 已經把花插在講臺上了",
  tree: "您畫了一棵樹，Puzz 決定把下一堂課搬到樹蔭下",
  fish: "您畫了一條魚，祖父正在確認牠是不是黃金鯉魚",
  house: "您畫了一棟房子，Puzz 已經開始挑房間了",
  cloud: "您畫了一朵雲，Puzz 把它留給想放空的同學",
  moon: "您畫了一輪月亮，Puzz 已經準備好上晚自習了",
  umbrella: "您畫了一把傘，Puzz 想問可不可以一起撐",
  balloon: "您畫了一顆氣球，Puzz 正在幫它繫好繩子",
  glasses: "您畫了一副眼鏡，Puzz 終於看清楚題目了",
};

function handwritingDistance(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

function handwritingResample(points, step) {
  const out = [points[0]];
  let carried = 0;
  for (let i = 1; i < points.length; i++) {
    let from = points[i - 1];
    const to = points[i];
    let gap = handwritingDistance(from, to);
    while (carried + gap >= step && gap > 0) {
      const t = (step - carried) / gap;
      from = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
      out.push(from);
      gap = handwritingDistance(from, to);
      carried = 0;
    }
    carried += gap;
  }
  const last = points.at(-1);
  if (handwritingDistance(out.at(-1), last) > step * .4) out.push(last);
  return out;
}

function handwritingBounds(points) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of points) {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  const w = maxX - minX, h = maxY - minY;
  return {minX, maxX, minY, maxY, w, h, span: Math.max(w, h), cx: (minX + maxX) / 2, cy: (minY + maxY) / 2};
}

function handwritingFrame(points, box, minSide = 28) {
  const short = Math.min(box.w, box.h);
  if (short < minSide || box.span > short * 2.3) return false;
  const edge = short * .15;
  const zones = [0, 0, 0, 0];
  const corners = new Set();
  let near = 0;
  for (const [x, y] of points) {
    const offsets = [x - box.minX, box.maxX - x, y - box.minY, box.maxY - y];
    if (offsets.some(d => d <= edge)) near++;
    if (Math.min(offsets[0], offsets[1]) <= box.w * .13 && Math.min(offsets[2], offsets[3]) <= box.h * .13) {
      corners.add((x < box.cx ? 0 : 1) + (y < box.cy ? 0 : 2));
    }
    offsets.forEach((distance, side) => {
      if (distance > edge) return;
      const position = side < 2 ? (y - box.minY) / box.h : (x - box.minX) / box.w;
      if (position > .21 && position < .79) zones[side] |= 1 << Math.floor((position - .21) / .2);
    });
  }
  return corners.size >= 3 && near >= points.length * .86 && zones.every(zone => (zone & 2) && (zone & 5));
}

function handwritingSimplify(points, tolerance) {
  if (points.length < 3) return points;
  const a = points[0], b = points.at(-1), length = handwritingDistance(a, b);
  let farthest = 0, index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const distance = length > 1 ? Math.abs((b[0] - a[0]) * (a[1] - y) - (a[0] - x) * (b[1] - a[1])) / length : handwritingDistance(a, points[i]);
    if (distance > farthest) { farthest = distance; index = i; }
  }
  if (farthest <= tolerance) return [a, b];
  return [...handwritingSimplify(points.slice(0, index + 1), tolerance).slice(0, -1), ...handwritingSimplify(points.slice(index), tolerance)];
}

function handwritingFaceFeatures(frame, parts) {
  if (frame.w < 12 || frame.h < 8) return null;
  const eyes = parts.filter(s => s.span < frame.span * .29 && s.cy < frame.minY + frame.h * .62);
  const pairs = eyes.flatMap((a, i) => eyes.slice(i + 1).map(b => [a, b])).filter(([a, b]) =>
    Math.abs(a.cx - b.cx) > frame.w * .16 && Math.abs(a.cy - b.cy) < frame.h * .2 && Math.abs((a.cx + b.cx) / 2 - frame.cx) < frame.w * .2);
  if (!pairs.length) return null;
  // 優先選 Y 位置相近、左右對稱的兩眼，避免把鼻子或嘴角算成眼睛
  const offset = ([a, b]) => Math.abs(a.cy - b.cy) / frame.h + Math.abs((a.cx + b.cx) / 2 - frame.cx) / frame.w;
  const pair = pairs.sort((a, b) => offset(a) - offset(b))[0];
  const eyeBottom = Math.max(pair[0].maxY, pair[1].maxY);
  let mouth = null;
  for (const s of parts) {
    if (pair.includes(s) || s.cy < eyeBottom + frame.h * .07 || Math.abs(s.cx - frame.cx) > frame.w * .24 || s.w < frame.w * .18) continue;
    if (s.closed) { mouth ??= s; continue; }
    const first = s.raw[0], last = s.raw.at(-1);
    if (Math.abs(first[0] - last[0]) < s.w * .65 || Math.abs(first[1] - last[1]) > s.w * .32) continue;
    const middle = s.points.filter(p => Math.abs(p[0] - s.cx) < s.w * .24).map(p => p[1]);
    if (!middle.length) continue;
    if (Math.max(...middle) - Math.max(first[1], last[1]) > s.w * .1) return {pair, mouth: s, expression: "smiley"};
    if (Math.min(first[1], last[1]) - Math.min(...middle) > s.w * .1) return {pair, mouth: s, expression: "sad"};
    mouth ??= s;
  }
  return {pair, mouth};
}

function handwritingAnimalHead(frame, features, parts, segments) {
  const x = p => (p[0] - frame.minX) / frame.w, y = p => (p[1] - frame.minY) / frame.h;
  const earSides = new Set(), whiskerSides = new Set(), floppySides = new Set();
  const rises = [];
  for (const {a, b, stroke} of segments) {
    const [upper, lower] = y(a) <= y(b) ? [a, b] : [b, a];
    const rise = y(lower) - y(upper), run = x(lower) - x(upper);
    if (y(upper) >= -.62 && y(upper) < .3 && y(lower) >= -.12 && y(lower) < .7 && rise > .07 && rise < .72 && Math.abs(run) < .36) {
      rises.push({tip: upper, run});
    }
    if (frame.outline.includes(stroke) || Math.abs(x(a) - x(b)) < .18 || Math.abs(y(a) - y(b)) > .19) continue;
    const mx = (x(a) + x(b)) / 2, my = (y(a) + y(b)) / 2;
    if (my < .47 || my > .9) continue;
    if (mx < .23 && Math.min(x(a), x(b)) < .15 && Math.max(x(a), x(b)) < .48) whiskerSides.add("left");
    if (mx > .77 && Math.max(x(a), x(b)) > .85 && Math.min(x(a), x(b)) > .52) whiskerSides.add("right");
  }
  for (const [i, a] of rises.entries()) {
    const tip = x(a.tip);
    if (tip < -.18 || tip > 1.18 || tip > .42 && tip < .58) continue;
    if (rises.slice(i + 1).some(b => a.run * b.run <= .003 && Math.abs(a.run - b.run) > .095 && Math.abs(x(b.tip) - tip) < .1 && Math.abs(y(b.tip) - y(a.tip)) < .1)) {
      earSides.add(tip < .5 ? "left" : "right");
    }
  }
  for (const s of parts) {
    const sx = x([s.cx, s.cy]), top = (s.minY - frame.minY) / frame.h, bottom = (s.maxY - frame.minY) / frame.h;
    if (s.h < frame.h * .27 || s.h > frame.h * 1.05 || s.w < frame.w * .06 || s.h < s.w * .86 || top < -.28 || top > .38 || bottom < .32) continue;
    if (sx < .22 && s.maxX >= frame.minX - frame.w * .24 && s.minX < frame.minX + frame.w * .09) floppySides.add("left");
    if (sx > .78 && s.minX <= frame.maxX + frame.w * .24 && s.maxX > frame.maxX - frame.w * .09) floppySides.add("right");
  }
  if (whiskerSides.size === 2 && (earSides.size || features)) return "cat";
  if (!features) return null;
  const muzzle = parts.some(s => s.closed && !features.pair.includes(s) && s.w >= frame.w * .28 && s.w <= frame.w * .72 &&
    Math.abs(s.cx - frame.cx) < frame.w * .18 && s.cy >= Math.max(...features.pair.map(eye => eye.cy)) + frame.h * .17 && s.cy < frame.maxY);
  if (floppySides.size === 2 || muzzle && (floppySides.size || earSides.size === 2)) return "dog";
  // 兩隻尖耳和眼睛就足以辨認貓臉，鬍鬚只是額外線索
  if (earSides.size === 2) return "cat";
  return null;
}

function handwritingStickFigure(head, segments) {
  const outside = segments.filter(segment => !head.outline.includes(segment.stroke));
  const unit = head.span, gap = unit * .28;
  for (const {a, b} of outside) {
    const [neck, hip] = a[1] < b[1] ? [a, b] : [b, a], body = hip[1] - neck[1];
    if (body < unit * .66 || Math.abs(neck[0] - head.cx) > unit * .36 || Math.abs(neck[1] - head.maxY) > gap || Math.abs(hip[0] - neck[0]) > body * .4) continue;
    const arms = new Set(), legs = new Set();
    const torsoX = y => neck[0] + (hip[0] - neck[0]) * (y - neck[1]) / body;
    for (const {a: first, b: last} of outside) {
      for (const [inner, outer] of [[first, last], [last, first]]) {
        const extension = outer[0] - torsoX(inner[1]);
        if (Math.abs(extension) < unit * .27) continue;
        const side = extension < 0 ? "left" : "right";
        const armJoint = inner[1] >= neck[1] - gap * .55 && inner[1] <= neck[1] + body * .78;
        const spansTorso = (inner[0] - torsoX(inner[1])) * extension < 0 && Math.abs(inner[1] - outer[1]) <= unit * .55;
        if (armJoint && (Math.abs(inner[0] - torsoX(inner[1])) <= gap || spansTorso)) arms.add(side);
        if (handwritingDistance(inner, hip) <= gap && outer[1] > hip[1] + unit * .23) legs.add(side);
      }
    }
    if (arms.size === 2 && legs.size === 2) return true;
  }
  return false;
}

function handwritingSegments(info) {
  return info.flatMap(stroke => {
    const points = handwritingSimplify(stroke.span < 30 ? stroke.raw : stroke.points, Math.max(1.5, stroke.span * .055));
    return points.slice(1).map((b, i) => ({a: points[i], b, stroke}));
  });
}

function handwritingSubject(info, outlines, segments, roundness) {
  let humanFace = null;
  for (const outline of outlines) {
    const points = outline.flatMap(s => s.points), box = handwritingBounds(points);
    if (box.span < 18 || Math.min(box.w, box.h) < box.span * .5) continue;
    const frame = {...box, outline};
    const spread = roundness(points, frame);
    if (spread < .27 && handwritingStickFigure(frame, segments)) return "stickFigure";
    if (box.span < 28) continue;
    const parts = info.filter(s => !outline.includes(s));
    const inside = parts.filter(s => s.cx > box.minX && s.cx < box.maxX && s.cy > box.minY && s.cy < box.maxY && s.span < box.span * .8);
    const features = handwritingFaceFeatures(frame, inside);
    const animal = handwritingAnimalHead(frame, features, parts, segments);
    if (animal) return animal;
    if (!features || spread >= .32) continue;
    const middle = inside.some(s => !features.pair.includes(s) && Math.abs(s.cx - box.cx) < box.w * .13 && s.cy < box.cy + box.h * .19 &&
      s.cy > Math.max(...features.pair.map(eye => eye.cy)) + box.h * .09 && s.span < box.span * .3 && s.h > s.w * .5);
    if (features.mouth || middle) humanFace ??= features.expression || "face";
  }
  return humanFace;
}

function handwritingRoofs(segments, whole) {
  const slopes = segments.map(({a, b}) => a[1] < b[1] ? [a, b] : [b, a]).filter(([a, b]) =>
    b[1] - a[1] >= whole.span * .12 && Math.abs(b[0] - a[0]) >= whole.span * .1);
  const roofs = [];
  for (const [tip, left] of slopes.filter(([tip, end]) => end[0] < tip[0])) {
    for (const [other, right] of slopes) {
      if (right[0] <= other[0] || handwritingDistance(tip, other) > whole.span * .12 || Math.abs(left[1] - right[1]) > whole.span * .17) continue;
      const width = right[0] - left[0];
      if (width < whole.w * .45 || tip[0] - left[0] < width * .18 || right[0] - tip[0] < width * .18) continue;
      roofs.push({left, right, width, y: (left[1] + right[1]) / 2});
    }
  }
  return roofs;
}

function handwritingHouse(roofs, segments, whole) {
  const walls = segments.map(({a, b}) => a[1] < b[1] ? [a, b] : [b, a]).filter(([a, b]) =>
    b[1] - a[1] > whole.h * .19 && Math.abs(a[0] - b[0]) < (b[1] - a[1]) * .43);
  return roofs.some(({left, right, width, y}) => {
    const beneath = (edge, [start, end]) => Math.abs(start[0] - edge[0]) < width * .24 &&
      Math.abs(start[1] - y) < width * .24 && end[1] > y + whole.h * .17;
    return walls.filter(wall => beneath(left, wall)).some(([, a]) => walls.filter(wall => beneath(right, wall)).some(([, b]) =>
      b[0] - a[0] > width * .52 && Math.abs(a[1] - b[1]) < width * .22 && segments.some(({a: p, b: q}) => {
        const [start, end] = p[0] < q[0] ? [p, q] : [q, p];
        return handwritingDistance(start, a) < width * .24 && handwritingDistance(end, b) < width * .24;
      })));
  });
}

function handwritingFish(frames, segments, info) {
  for (const frame of frames) {
    if (frame.w < 24 || frame.w < frame.h * .86 || frame.h < frame.w * .26 || handwritingFrame(frame.points, frame, 16)) continue;
    const tails = [-1, 1].filter(direction => {
      const x = p => direction * (p[0] - frame.cx) / frame.w, y = p => (p[1] - frame.cy) / frame.h;
      const fins = segments.filter(s => !frame.outline.includes(s.stroke) && (!s.stroke.closed || Math.abs(s.stroke.round) < Math.PI * .9)).map(({a, b}) => x(a) < x(b) ? [a, b] : [b, a]).filter(([joint, tip]) =>
        x(joint) > .26 && x(joint) < .65 && Math.abs(y(joint)) < .31 && x(tip) > .55 && x(tip) - x(joint) > .12);
      return fins.filter(([joint, tip]) => y(joint) - y(tip) > .14).some(([a, upper]) => fins.some(([b, lower]) =>
        y(lower) - y(b) > .14 && y(upper) < -.08 && y(lower) > .08 && Math.abs(x(upper) - x(lower)) < .37));
    });
    if (tails.length === 1) return true;
    if (tails.length === 2 && info.some(s => s.span < frame.h * .18 && Math.abs(s.cx - frame.cx) > frame.w * .16 && Math.abs(s.cx - frame.cx) < frame.w * .44 &&
      Math.abs(s.cy - frame.cy) < frame.h * .28)) return true;
  }
  return false;
}

function handwritingStem(info, frame) {
  return info.filter(s => !frame.outline.includes(s) && Math.abs(s.cx - frame.cx) < frame.w * .34 && s.w < frame.w * .66 &&
    s.minY >= frame.cy - frame.h * .26 && s.minY <= frame.maxY + frame.span * .15 && s.maxY > frame.maxY + frame.span * .18);
}

function handwritingPetalLobes(frame) {
  const radii = new Array(24).fill(0);
  for (const [x, y] of frame.points) {
    const dx = (x - frame.cx) / frame.w, dy = (y - frame.cy) / frame.h;
    const angle = (Math.atan2(dy, dx) + 2 * Math.PI) % (2 * Math.PI);
    const sector = Math.round(angle * 12 / Math.PI) % 24;
    radii[sector] = Math.max(radii[sector], Math.hypot(dx, dy));
  }
  if (radii.some(r => r === 0)) return 0;
  const at = i => radii[(i + 24) % 24];
  return radii.filter((r, i) => r >= at(i - 1) && r > at(i + 1) && r - Math.max(Math.min(at(i - 2), at(i - 3)), Math.min(at(i + 2), at(i + 3))) > .075).length;
}

function handwritingGarden(frames, info, segments, roofs, whole, roundness) {
  const loops = info.filter(s => s.closed);
  for (const center of loops) {
    const angles = [];
    for (const s of loops) {
      if (s === center || s.span < center.span * .37 || s.span > center.span * 2.1) continue;
      const dx = s.cx - center.cx, dy = s.cy - center.cy, distance = Math.hypot(dx, dy);
      if (distance < center.span * .42 || distance > center.span * 1.55) continue;
      const angle = Math.atan2(dy, dx);
      if (angles.every(other => Math.cos(angle - other) < .87)) angles.push(angle);
    }
    if (angles.length >= 3) return "flower";
  }
  for (const frame of frames) {
    if (frame.w < 20 || frame.h < frame.w * .35 || frame.h > frame.w * 2.35 || handwritingFrame(frame.points, frame, 16)) continue;
    const stem = handwritingStem(info, frame);
    if (frame.w >= frame.h * .72 && (stem.length >= 2 || stem[0]?.closed && stem[0].w > frame.w * .11)) return "tree";
    if (Math.min(frame.h, frame.w) > frame.span * .65) {
      const lobes = handwritingPetalLobes(frame);
      const center = loops.some(s => !frame.outline.includes(s) && s.span < frame.span * .56 && Math.hypot(s.cx - frame.cx, s.cy - frame.cy) < frame.span * .18);
      if (lobes >= 4 && (stem.length || center || lobes >= 5)) return "flower";
    }
    if (!stem.length) continue;
    const below = Math.max(...stem.map(s => s.maxY - frame.maxY));
    const hasString = stem.length === 1 && !stem[0].straight && stem[0].w > frame.w * .065 && below > frame.h * .38;
    if (hasString && frame.h >= frame.w * .78 && roundness(frame.points, frame) < .26) return "balloon";
    const trunk = stem[0];
    if (frame.w >= frame.h * .86 && trunk.straight && Math.abs(trunk.cx - frame.cx) < frame.w * .24 && trunk.w < frame.w * .23 &&
      trunk.minY > frame.cy + frame.h * .12 && below <= frame.h * .86) return "tree";
  }
  // 三角形樹冠和伸出底部的樹幹
  for (const roof of roofs) {
    if (roof.y > whole.maxY - whole.h * .19) continue;
    const base = segments.some(({a, b}) => Math.abs(a[1] - roof.y) < roof.width * .12 && Math.abs(b[1] - roof.y) < roof.width * .12 && Math.abs(a[0] - b[0]) > roof.width * .65);
    const frame = {outline: [], cx: (roof.left[0] + roof.right[0]) / 2, cy: (roof.y + whole.minY) / 2, maxY: roof.y, h: roof.y - whole.minY, w: roof.width, span: roof.width};
    if (base && handwritingStem(info, frame).some(s => s.h >= roof.width * .16)) return "tree";
  }
  return null;
}

function handwritingUmbrella(info) {
  for (const dome of info) {
    const [a, b] = [dome.raw[0], dome.raw.at(-1)];
    if (dome.closed || dome.w < 28 || dome.w < dome.h * 1.35 || dome.h < dome.w * .18 || dome.straight ||
      Math.abs(a[0] - b[0]) < dome.w * .78 || Math.min(a[1], b[1]) < dome.cy || Math.abs(a[1] - b[1]) > dome.h * .35) continue;
    const frame = {...dome, outline: [dome]};
    const handle = handwritingStem(info, frame).some(s => {
      const bottom = s.points.filter(p => p[1] > s.maxY - s.h * .27);
      return s.h > dome.w * .32 && handwritingBounds(bottom).w > dome.w * .075;
    });
    const rim = info.some(s => s.straight && s.w > dome.w * .62 && Math.abs(s.cy - dome.maxY) < dome.h * .22);
    if (handle || rim && handwritingStem(info, frame).some(s => s.h > dome.w * .4)) return true;
  }
  return false;
}

function handwritingGlasses(frames, info) {
  return frames.some(a => frames.some(b => {
    const gap = b.minX - a.maxX, size = Math.max(a.w, b.w);
    if (a.cx >= b.cx || gap < -size * .12 || gap > size * .7 || Math.min(a.h, b.h, a.w, b.w) < size * .48 || Math.abs(a.cy - b.cy) > size * .26) return false;
    return info.some(bridge => !a.outline.includes(bridge) && !b.outline.includes(bridge) && bridge.w > Math.max(5, gap * .72) && bridge.w < size &&
      bridge.h < size * .31 && Math.abs(bridge.cy - (a.cy + b.cy) / 2) < size * .32 && Math.abs(bridge.minX - a.maxX) < size * .28 && Math.abs(bridge.maxX - b.minX) < size * .28);
  }));
}

function handwritingMoon(frame) {
  if (frame.span < 28) return false;
  for (const angle of [0, Math.PI / 4, -Math.PI / 4, Math.PI / 2]) {
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const points = frame.points.map(([x, y]) => [x * cos + y * sin, y * cos - x * sin]);
    const bounds = handwritingBounds(points);
    if (bounds.h < bounds.w * .85 || bounds.w < bounds.h * .34) continue;
    const slice = y => handwritingBounds(points.filter(p => Math.abs((p[1] - bounds.minY) / bounds.h - y) < .092));
    const top = slice(.2), middle = slice(.5), bottom = slice(.8);
    if (![top, middle, bottom].every(b => Number.isFinite(b.w))) continue;
    const inside = bounds.w * .17, outside = bounds.w * .04;
    if (Math.min(top.maxX, bottom.maxX) - middle.maxX > inside && Math.min(top.minX, bottom.minX) - middle.minX > outside) return true;
    if (middle.minX - Math.max(top.minX, bottom.minX) > inside && middle.maxX - Math.max(top.maxX, bottom.maxX) > outside) return true;
  }
  return false;
}

function handwritingCloudOutline(frame) {
  if (frame.w < 30 || frame.w < frame.h * 1.4) return false;
  const peaks = [];
  for (const stroke of frame.outline) {
    const vertices = handwritingSimplify(stroke.points, frame.h * .055);
    for (let i = 1; i < vertices.length - 1; i++) {
      const [a, b, c] = vertices.slice(i - 1, i + 2);
      const left = Math.max(a[1], vertices[Math.max(0, i - 2)][1]);
      const right = Math.max(c[1], vertices[Math.min(vertices.length - 1, i + 2)][1]);
      if ((b[0] - a[0]) * (c[0] - b[0]) > 0 && b[1] < frame.cy && b[1] <= Math.min(a[1], c[1]) + frame.h * .025 && Math.min(left, right) - b[1] > frame.h * .078 &&
        peaks.every(x => Math.abs(x - b[0]) > frame.w * .16)) peaks.push(b[0]);
    }
  }
  return peaks.length >= 2;
}

function handwritingShape(strokes) {
  strokes = strokes.filter(stroke => stroke.length);
  if (!strokes.length) return "blank";
  const dist = handwritingDistance, box = handwritingBounds, resample = handwritingResample;
  const info = strokes.map(raw => {
    const points = resample(raw, 3), coarse = resample(raw, Math.max(6, box(raw).span * .09));
    let length = 0, turn = 0, signed = 0, smooth = 0, round = 0;
    for (let i = 1; i < raw.length; i++) length += dist(raw[i - 1], raw[i]);
    for (let i = 2; i < coarse.length; i++) {
      const a = Math.atan2(coarse[i - 1][1] - coarse[i - 2][1], coarse[i - 1][0] - coarse[i - 2][0]);
      const b = Math.atan2(coarse[i][1] - coarse[i - 1][1], coarse[i][0] - coarse[i - 1][0]);
      let d = b - a;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      turn += Math.abs(d);
      signed += d;
      // 平滑的彎曲：忽略尖角和手抖造成的小角度
      if (Math.abs(d) < .7 && Math.abs(d) > .1) smooth += Math.abs(d);
      if (Math.abs(d) < .7) round += d;
    }
    const shape = box(points), ends = dist(raw[0], raw[raw.length - 1]);
    return {...shape, raw, points, length, turn, signed, smooth, round, ends,
      closed: shape.span >= 22 && ends < Math.max(11, shape.span * .37) && length > shape.span * 2.15,
      straight: length <= Math.max(ends * 1.12, 8)};
  });
  const all = info.flatMap(s => s.points), whole = box(all);
  const totalLength = info.reduce((sum, s) => sum + s.length, 0);

  // 塗滿：15px 一格，畫到一半以上的格子
  const cells = new Set(all.map(([x, y]) => `${Math.floor(x / 15)}-${Math.floor(y / 15)}`));
  if (cells.size >= 200) return "filled";

  // 四筆以內畫成的方框（包含「口」）：筆跡都貼著外框，四個邊都有畫到
  if (info.length <= 4 && whole.span >= 28) {
    if (handwritingFrame(all, whole)) return "square";
    let side = null;
    for (const s of info) {
      const vertices = handwritingSimplify(s.points, whole.span * .055);
      for (let i = 1; i < vertices.length; i++) {
        const [a, b] = [vertices[i - 1], vertices[i]], length = dist(a, b);
        if (!side || length > side.length) side = {dx: b[0] - a[0], dy: b[1] - a[1], length};
      }
    }
    if (side && side.length >= whole.span * .45 && Math.abs(side.dx * side.dy) > side.length ** 2 * .06) {
      const cos = side.dx / side.length, sin = side.dy / side.length;
      const rotated = all.map(([x, y]) => [x * cos + y * sin, y * cos - x * sin]);
      if (handwritingFrame(rotated, box(rotated))) return "square";
    }
  }

  const endpoints = s => [s.raw[0], s.raw.at(-1)];
  const joined = (a, b, span) => [endpoints(b), endpoints(b).reverse()].some(([start, end]) => {
    const [first, last] = endpoints(a);
    return dist(first, start) < span * .26 && dist(last, end) < span * .26;
  });
  const roundness = (points, frame) => {
    const radii = points.map(p => dist(p, [frame.cx, frame.cy]));
    const mean = radii.reduce((a, b) => a + b, 0) / radii.length;
    return Math.sqrt(radii.reduce((a, r) => a + (r - mean) ** 2, 0) / radii.length) / mean;
  };
  const outlines = info.filter(s => s.closed || s.span >= 18 && s.ends <= s.span * .3 && s.length >= s.span * 2.3).map(s => [s]);
  const segments = info.length <= 32 && whole.span >= 25 ? handwritingSegments(info) : [];
  const pictorial = segments.length > 0 && segments.length <= 128;
  if (info.length >= 2 && pictorial) {
    info.forEach((a, i) => info.slice(i + 1).forEach(b => {
      if (!a.closed && !b.closed && a.length > 16 && b.length > 16 && joined(a, b, Math.max(a.span, b.span))) outlines.push([a, b]);
    }));
    const subject = info.length >= 3 && handwritingSubject(info, outlines, segments, roundness);
    if (subject) return subject;
  }
  // 太陽的圓心可分兩筆畫，光線可以碰到圓的邊緣
  if (info.length >= 4 && info.length <= 32) {
    for (const disc of outlines) {
      const points = disc.flatMap(s => s.points), frame = box(points);
      if (Math.min(frame.w, frame.h) < frame.span * .6 || frame.span < 25 || roundness(points, frame) > .22) continue;
      if (disc.reduce((sum, s) => sum + s.length, 0) < frame.span * 2.2) continue;
      const r = (frame.w + frame.h) / 4, c = [frame.cx, frame.cy], directions = [];
      for (const ray of info) {
        if (disc.includes(ray) || ray.closed || ray.length > r * 2.8 || ray.ends < r * .12) continue;
        const [a, b] = endpoints(ray), da = dist(a, c), db = dist(b, c);
        if (Math.min(da, db) < r * .58 || Math.max(da, db) < r * 1.05 || Math.abs(da - db) < ray.ends * .58) continue;
        const outer = da > db ? a : b, angle = Math.atan2(outer[1] - c[1], outer[0] - c[0]);
        if (directions.every(other => Math.cos(angle - other) < .93)) directions.push(angle);
      }
      if (directions.length >= 3) return "sun";
    }
  }
  const frames = pictorial ? outlines.map(outline => {
    const points = outline.flatMap(s => s.points);
    return {...box(points), points, outline};
  }) : [];
  if (pictorial) {
    const roofs = handwritingRoofs(segments, whole);
    if (handwritingHouse(roofs, segments, whole)) return "house";
    if (handwritingFish(frames, segments, info)) return "fish";
    if (handwritingGlasses(frames, info)) return "glasses";
    if (handwritingUmbrella(info)) return "umbrella";
    const garden = handwritingGarden(frames, info, segments, roofs, whole, roundness);
    if (garden) return garden;
  }

  // 一筆畫的星星、三角形、方形、打勾、漩渦：先把筆跡簡化成折線，再數轉角
  if (info.length === 1 && info[0].span >= 30) {
    const s = info[0];
    const bend = (a, b, c) => {
      let d = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]);
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      return Math.abs(d);
    };
    const v = handwritingSimplify(s.points, Math.max(4, s.span * .08));
    const angles = v.slice(1, -1).map((p, i) => bend(v[i], p, v[i + 2]));
    if (s.closed && v.length >= 3) angles.push(bend(v[v.length - 2], v[0], v[1]));
    const corners = angles.filter(a => a > .9), total = corners.reduce((a, b) => a + b, 0);
    if (s.closed && corners.length === 5 && corners.every(a => a > 1.9) && total > 10) return "star";
    if (s.closed && corners.length === 3 && corners.every(a => a > 1.4 && a < 2.9)) return "triangle";
    if (s.closed && corners.length === 4 && corners.every(a => a > 1.1 && a < 2.1)) return "square";
    if (!s.closed && v.length === 3) {
      const [a, b, c] = v;
      if (b[1] > a[1] && c[1] < b[1] && c[0] > b[0] && b[0] >= a[0] - 10 && dist(b, c) > dist(a, b) * 1.2 && angles[0] > 1.1) return "check";
    }
    if (!s.closed && Math.abs(s.signed) > 3.2 * Math.PI && Math.abs(s.signed) > s.turn * .85) return "spiral";
  }

  // 塗掉：來回塗同一塊，筆畫很長但範圍不大
  const messy = info.filter(s => s.length > 5 * Math.max(s.span, 20) && s.turn > 4 * Math.PI);
  if (messy.length && messy.reduce((sum, s) => sum + s.length, 0) > totalLength * .5) return "scribble";

  // 沒有畫臉部外框時，眼睛和嘴巴也能辨認表情
  if (info.length >= 3 && info.length <= 4) {
    const face = handwritingFaceFeatures(whole, info);
    if (face?.expression) return face.expression;
    if (face?.mouth && face.pair.every(eye => eye.span < whole.span * .13)) return "face";
  }

  // 愛心和圓圈：一筆畫完的封閉圖形，或左右兩半接起來
  const loop = info.length === 1 ? info[0].closed : info.length === 2 && !info[0].closed && !info[1].closed && joined(...info, whole.span);
  if (loop && whole.span >= 30 && whole.w > whole.h * .6 && whole.h > whole.w * .6) {
    const band = (from, to) => all.filter(p => p[1] >= whole.minY + whole.h * from && p[1] <= whole.minY + whole.h * to);
    const lowest = all.reduce((a, b) => b[1] > a[1] ? b : a);
    const tip = band(.8, .92), tipWidth = tip.length ? Math.max(...tip.map(p => p[0])) - Math.min(...tip.map(p => p[0])) : whole.w;
    const topAt = x => {
      const near = all.filter(p => Math.abs(p[0] - x) < whole.w * .08 && p[1] < whole.cy);
      return near.length ? Math.min(...near.map(p => p[1])) : whole.cy;
    };
    const dip = topAt(whole.cx) - (topAt(whole.cx - whole.w * .25) + topAt(whole.cx + whole.w * .25)) / 2;
    if (Math.abs(lowest[0] - whole.cx) < whole.w * .22 && tipWidth < whole.w * .45 && dip > whole.h * .05) return "heart";
    if (whole.w > whole.h * .8 && whole.h > whole.w * .7 && roundness(all, whole) < .2) return "circle";
  }

  // 打叉：兩條斜的直線交叉
  if (info.length === 2 && whole.w > whole.h * .78 && info.every(s => s.straight && s.ends > 24)) {
    const angle = s => {
      const [a, b] = [s.raw[0], s.raw[s.raw.length - 1]];
      return ((Math.atan2(b[1] - a[1], b[0] - a[0]) % Math.PI) + Math.PI) % Math.PI;
    };
    const diagonal = s => Math.min(Math.abs(angle(s) - Math.PI / 4), Math.abs(angle(s) - 3 * Math.PI / 4)) < .45;
    const [p, q] = info.map(s => [s.raw[0], s.raw[s.raw.length - 1]]);
    const side = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
    const crossing = side(p[0], p[1], q[0]) !== side(p[0], p[1], q[1]) && side(q[0], q[1], p[0]) !== side(q[0], q[1], p[1]);
    if (crossing && info.every(diagonal) && Math.abs(angle(info[0]) - angle(info[1])) > .9) return "cross";
  }
  if (info.length <= 5 && frames.some(frame => frame.span >= whole.span * .78 && handwritingMoon(frame))) return "moon";
  if (info.length <= 5 && frames.some(frame => frame.span >= whole.span * .78 && handwritingCloudOutline(frame))) return "cloud";

  // 一般塗畫：大部分是彎曲的長線條，或有明顯封閉的圈
  const curvy = info.filter(s => s.smooth > .85 * Math.PI && s.length > 32).reduce((sum, s) => sum + s.length, 0);
  // 只算圓滑的圈；有稜角的方框通常是連筆寫的「口」
  const loops = info.filter(s => s.closed && s.span >= 22 && Math.abs(s.round) > Math.PI).length;
  if (info.length <= 25 && (curvy > totalLength * .28 || loops && info.length <= 15)) return "drawing";
  return null;
}

function handwritingReply({count, clears, seconds, coverage, span, pathLength, central, shape}) {
  if (!count) return "您的愛無法用肉眼觀察";
  if (handwritingShapeReplies[shape]) return handwritingShapeReplies[shape];
  if (clears >= 2) return "看來這是一段比較曲折的感情";
  if (seconds > 30) return "我們原本沒有預期您會如此認真";
  if (count > 30) return "我們收到了您的愛，以及部分不明物質";
  if (pathLength < 8 && count === 1) return "您的愛相當精簡";
  if (coverage >= .48) return "我們感受到了非常大量的愛，但目前無法辨認";
  if (central < .3 && span < 88) return "您為這段感情保留了大量的私人空間";
  if (count === 1) return pathLength > 290 ? "您的感情相當連貫" : "您以極簡主義的方式表達了愛意";
  if (count <= 3) return "筆畫方面略有不足，感情方面我們暫且相信";
  if (central > .74 && count >= 8 && seconds > 6) return "您是目前少數認真書寫這個字的人，其實我們也是第一次見到這個字";
  return "您的愛具有一定程度的抽象性";
}
