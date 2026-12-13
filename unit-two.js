const unitTwoQuestions = [
  {
    id: "match", t: "loveMatch", k: "配對", name: "適合的組合",
    p: "請將以下對象配對成您認為最適合的組合",
    left: ["您", "您的祖母", "一位退休男性", "一位百萬YouTuber", "一隻水豚"],
    right: ["系統", "一百萬美元", "一位年輕女性", "一份全職工作", "一顆高麗菜"],
    replies: {
      "0-0": "我們非常滿意這次的配對結果",
      "1-0": "我們目前沒有成為您祖父的規劃",
      "2-3": "這位男性已重新進入勞動市場",
      "4-1": "這隻水豚目前比本平台更具有經濟實力",
      "3-4": "我們將為他們安排高麗菜煮蛋那桌",
      "1-1": "您的祖母將獲得進一步發展事業的機會",
      "0-3": "我們祝福您的職涯發展",
      "0-4": "這是一段以蔬菜為基礎的人際關係",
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
// 新增的圖形沿用既有類別計算人格，不影響人格機率
const handwritingScoreShape = {star: "drawing", triangle: "drawing", square: "drawing", spiral: "drawing", check: "smiley"};
const handwritingShapes = ["blank", "writing", "smiley", "sad", "heart", "circle", "cross", "filled", "scribble", "drawing", "profanity"];
const handwritingProfanity = new Set([..."幹靠屌屄操屎屁尻滾滚婊賤贱淦草艸掰"]);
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
  square: "您畫了一個方框，我們不確定要把愛關在裡面還是外面",
  check: "您打了一個勾，我們就當作您同意所有條款了",
  spiral: "您畫了一個漩渦，我們已經開始暈了",
};

function handwritingShape(strokes) {
  strokes = strokes.filter(stroke => stroke.length);
  if (!strokes.length) return "blank";
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const resample = (points, step) => {
    const out = [points[0]];
    let carried = 0;
    for (let i = 1; i < points.length; i++) {
      let from = points[i - 1];
      const to = points[i];
      let gap = dist(from, to);
      while (carried + gap >= step && gap > 0) {
        const t = (step - carried) / gap;
        from = [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
        out.push(from);
        gap = dist(from, to);
        carried = 0;
      }
      carried += gap;
    }
    const last = points[points.length - 1];
    if (dist(out[out.length - 1], last) > step * .4) out.push(last);
    return out;
  };
  const box = points => {
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    return {minX, maxX, minY, maxY, w: maxX - minX, h: maxY - minY, span: Math.max(maxX - minX, maxY - minY), cx: (minX + maxX) / 2, cy: (minY + maxY) / 2};
  };
  const info = strokes.map(raw => {
    const points = resample(raw, 4), coarse = resample(raw, 16);
    let length = 0, turn = 0, signed = 0, smooth = 0;
    for (let i = 1; i < raw.length; i++) length += dist(raw[i - 1], raw[i]);
    for (let i = 2; i < coarse.length; i++) {
      const a = Math.atan2(coarse[i - 1][1] - coarse[i - 2][1], coarse[i - 1][0] - coarse[i - 2][0]);
      const b = Math.atan2(coarse[i][1] - coarse[i - 1][1], coarse[i][0] - coarse[i - 1][0]);
      let d = b - a;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      turn += Math.abs(d);
      signed += d;
      if (Math.abs(d) < .7) smooth += Math.abs(d);
    }
    const shape = box(points), ends = dist(raw[0], raw[raw.length - 1]);
    return {...shape, raw, points, length, turn, signed, smooth, ends,
      closed: shape.span >= 30 && ends < Math.max(18, shape.span * .3) && length > shape.span * 2.3,
      straight: length <= Math.max(ends * 1.12, 8)};
  });
  const all = info.flatMap(s => s.points), whole = box(all);
  const totalLength = info.reduce((sum, s) => sum + s.length, 0);

  // 塗滿：15px 一格，畫到一半以上的格子
  const cells = new Set(all.map(([x, y]) => `${Math.floor(x / 15)}-${Math.floor(y / 15)}`));
  if (cells.size >= 200) return "filled";

  // 一筆畫的星星、三角形、方形、打勾、漩渦：先把筆跡簡化成折線，再數轉角
  if (info.length === 1 && info[0].span >= 60) {
    const s = info[0];
    const simplify = (pts, eps) => {
      if (pts.length < 3) return pts;
      const [a, b] = [pts[0], pts[pts.length - 1]], len = dist(a, b) || 1;
      let far = 0, at = 0;
      for (let i = 1; i < pts.length - 1; i++) {
        const d = len > 1 ? Math.abs((b[0] - a[0]) * (a[1] - pts[i][1]) - (a[0] - pts[i][0]) * (b[1] - a[1])) / len : dist(a, pts[i]);
        if (d > far) { far = d; at = i; }
      }
      return far > eps ? [...simplify(pts.slice(0, at + 1), eps).slice(0, -1), ...simplify(pts.slice(at), eps)] : [a, b];
    };
    const bend = (a, b, c) => {
      let d = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]);
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      return Math.abs(d);
    };
    const v = simplify(s.points, Math.max(8, s.span * .09));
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

  // 笑臉或哭臉：兩個小眼睛在上面，一條彎彎的嘴巴在下面，可以有也可以沒有臉的外框
  const face = (frame, parts) => {
    if (parts.length < 3 || parts.length > 8) return null;
    const size = Math.max(frame.w, frame.h);
    const eyes = parts.filter(s => s.span < size * .3 && (s.cy - frame.minY) / frame.h < .6);
    const pair = eyes.flatMap((a, i) => eyes.slice(i + 1).map(b => [a, b]))
      .find(([a, b]) => Math.abs(a.cx - b.cx) > frame.w * .16 && Math.abs(a.cy - b.cy) < frame.h * .22);
    if (!pair) return null;
    const eyeBottom = Math.max(pair[0].maxY, pair[1].maxY);
    for (const mouth of parts) {
      if (pair.includes(mouth) || mouth.w < mouth.h * 1.2 || mouth.w < frame.w * .2 || mouth.minY < eyeBottom - 2) continue;
      const first = mouth.raw[0], last = mouth.raw[mouth.raw.length - 1], endY = (first[1] + last[1]) / 2;
      const middle = mouth.points.filter(p => Math.abs(p[0] - mouth.cx) < mouth.w * .2);
      if (!middle.length) continue;
      const low = Math.max(...middle.map(p => p[1])), high = Math.min(...middle.map(p => p[1]));
      if (low - endY > mouth.w * .12) return "smiley";
      if (endY - high > mouth.w * .12) return "sad";
    }
    return null;
  };
  for (const frame of info.filter(s => s.closed && s.span >= 80 && s.w > s.h * .6 && s.h > s.w * .6)) {
    const inside = info.filter(s => s !== frame && s.cx > frame.minX && s.cx < frame.maxX && s.cy > frame.minY && s.cy < frame.maxY);
    if (info.length - inside.length - 1 > 2) continue;
    const found = face(frame, inside);
    if (found) return found;
  }
  if (info.length <= 4) {
    const found = face(whole, info);
    if (found) return found;
  }

  // 愛心和圓圈：一筆畫完的封閉圖形，或左右兩半接起來
  const loop = info.length === 1 ? info[0].closed : info.length === 2 && !info[0].closed && !info[1].closed &&
    [false, true].some(swapped => {
      const ends = x => [x.raw[0], x.raw[x.raw.length - 1]];
      const [s0, s1] = ends(info[0]), [t0, t1] = swapped ? ends(info[1]).reverse() : ends(info[1]);
      return dist(s0, t0) < whole.span * .22 && dist(s1, t1) < whole.span * .22;
    });
  if (loop && whole.span >= 60 && whole.w > whole.h * .6 && whole.h > whole.w * .6) {
    const band = (from, to) => all.filter(p => p[1] >= whole.minY + whole.h * from && p[1] <= whole.minY + whole.h * to);
    const lowest = all.reduce((a, b) => b[1] > a[1] ? b : a);
    const tip = band(.8, .92), tipWidth = tip.length ? Math.max(...tip.map(p => p[0])) - Math.min(...tip.map(p => p[0])) : whole.w;
    const topAt = x => {
      const near = all.filter(p => Math.abs(p[0] - x) < whole.w * .08 && p[1] < whole.cy);
      return near.length ? Math.min(...near.map(p => p[1])) : whole.cy;
    };
    const dip = topAt(whole.cx) - (topAt(whole.cx - whole.w * .25) + topAt(whole.cx + whole.w * .25)) / 2;
    if (Math.abs(lowest[0] - whole.cx) < whole.w * .22 && tipWidth < whole.w * .45 && dip > whole.h * .05) return "heart";
    if (info.length === 1) {
      const radii = all.map(p => dist(p, [whole.cx, whole.cy]));
      const mean = radii.reduce((a, b) => a + b, 0) / radii.length;
      const spread = Math.sqrt(radii.reduce((a, r) => a + (r - mean) ** 2, 0) / radii.length) / mean;
      if (spread < .18) return "circle";
    }
  }

  // 打叉：兩條斜的直線交叉
  if (info.length === 2 && info.every(s => s.straight && s.ends > 50)) {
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

  // 畫圖：大部分是彎來彎去的長線條，或有封閉的圈，跟漢字的筆畫不一樣
  const curvy = info.filter(s => s.smooth > 1.6 * Math.PI && s.length > 80).reduce((sum, s) => sum + s.length, 0);
  if (info.length <= 25 && (curvy > totalLength * .45 || info.some(s => s.closed && s.span >= 50) && info.length <= 12)) return "drawing";
  return null;
}

// 手寫辨識（HanziLookupJS，GPL-3.0）：進到手寫題才載入，按確認時如果還沒載好就略過
let hanziMatcher = null, hanziLoading = null;
function loadHanziLookup() {
  if (hanziLoading) return hanziLoading;
  hanziLoading = new Promise(resolve => {
    const script = document.createElement("script");
    script.src = "vendor/hanzilookup.min.js";
    script.onload = () => HanziLookup.init("mmah", "vendor/mmah.json", ok => {
      if (ok) hanziMatcher = new HanziLookup.Matcher("mmah");
      resolve(!!ok);
    });
    script.onerror = () => { hanziLoading = null; resolve(false); };
    document.head.append(script);
  });
  return hanziLoading;
}
// 認出特定的字時的評語，{c} 會換成玩家寫的那個字
const handwritingCharReplies = {};
for (const [chars, reply] of [
  ["愛爱", "您寫了一個真正存在的愛，但我們要的是不存在的那個"],
  ["心", "您只寫了部首，剩下的 210 畫我們先幫您保管"],
  ["我", "您寫了「我」，我們理解成您想把自己交給本平台"],
  ["你妳", "您寫了「{c}」，這份愛的收件人我們先記下來了"],
  ["好", "您寫了「好」，我們就當作您答應了"],
  ["不", "您寫了「不」，但本題沒有提供拒絕的選項"],
  ["恨", "您寫了「恨」，我們決定當作是愛得太深"],
  ["錢钱", "您寫了「{c}」，這段感情的重點我們已經理解了"],
  ["窮穷", "您寫了「{c}」，我們暫時不會向您推銷超級會員"],
  ["豬猪", "您寫了「{c}」，我們不確定這是在形容誰"],
  ["狗", "您寫了「狗」，Puzz 想知道這是不是在說牠"],
  ["汪", "您寫了「汪」，Puzz 已經回覆您了：汪"],
  ["喜", "您寫了「喜」，距離「愛」只差一點點了"],
  ["歡欢", "您寫了「{c}」，我們猜前面還有一個喜"],
  ["帥帅", "您寫了「{c}」，我們猜您是在描述自己"],
  ["美", "您寫了「美」，我們猜您在描述鏡子裡的人"],
  ["醜丑", "您寫了「{c}」，Puzz 已經開始照鏡子了"],
  ["笨蠢", "您寫了「{c}」，我們決定不把這當成人身攻擊"],
  ["王", "您寫了「王」，後面要接八還是蛋，我們不敢問"],
  ["累", "您寫了「累」，建議您先休息，這個字明天也不會存在"],
  ["睡", "您寫了「睡」，這是本平台使用者最常見的學習狀態"],
  ["哈", "您寫了「哈」，我們也覺得這題相當好笑"],
  ["吃飯饭", "您寫了「{c}」，看來您現在比較需要的是便當"],
  ["媽妈", "您寫了「{c}」，這份愛我們會轉交給您的母親"],
  ["嬤嬷", "您寫了「{c}」，您的祖母已經收到通知了"],
  ["鬼", "您寫了「鬼」，低成本恐怖片的劇組已經在路上了"],
  ["讚赞", "您寫了「{c}」，謝謝您對本平台的肯定"],
  ["嗯", "您寫了「嗯」，我們將這視為一種已讀"],
]) for (const c of chars) handwritingCharReplies[c] = reply.replace("{c}", c);

// 辨識出的字，筆畫數要跟玩家寫的差不多才算數，避免亂畫被硬認成某個字
let hanziStrokeCounts = null;
function recognizedHanzi(strokes) {
  const top = recognizeHanzi(strokes)[0];
  if (!top) return null;
  hanziStrokeCounts ??= new Map((window.HanziLookup?.data?.mmah?.chars || []).map(entry => [entry[0], entry[1]]));
  const expected = hanziStrokeCounts.get(top), written = strokes.filter(stroke => stroke.length).length;
  if (!expected || Math.abs(written - expected) > Math.max(1, Math.round(expected * .25))) return null;
  return top;
}

function recognizeHanzi(strokes) {
  const usable = strokes.filter(stroke => stroke.length).map(stroke => stroke.length > 1 ? stroke.map(p => [p[0], p[1]]) : [[...stroke[0]], [stroke[0][0] + 1, stroke[0][1] + 1]]);
  if (!hanziMatcher || !usable.length) return [];
  let found = [];
  try {
    hanziMatcher.match(new HanziLookup.AnalyzedCharacter(usable), 5, matches => { found = matches.map(match => match.character); });
  } catch {}
  return found;
}

function handwritingReply({count, clears, seconds, coverage, span, pathLength, central, shape, recognized}) {
  if (!count) return "您的愛無法用肉眼觀察";
  if (handwritingShapeReplies[shape]) return handwritingShapeReplies[shape];
  if (handwritingCharReplies[recognized]) return handwritingCharReplies[recognized];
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
