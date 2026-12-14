// 手寫題的字詞辨識：中文用 HanziLookupJS，字母、阿拉伯數字和部分漢字用 $P 點雲辨識
// 手寫辨識測試頁使用，課程手寫題只載入 unit-two.js 的筆跡分類

// HanziLookupJS（GPL-3.0）筆畫比對
let hanziMatcher = null, hanziLoading = null, hanziStrokeCounts = null;
function loadHanziLookup() {
  if (hanziLoading) return hanziLoading;
  hanziLoading = new Promise(resolve => {
    const script = document.createElement("script");
    script.src = "vendor/hanzilookup.min.js";
    script.onload = () => HanziLookup.init("mmah", "vendor/mmah.json", ok => {
      if (ok) {
        hanziMatcher = new HanziLookup.Matcher("mmah", .25);
        hanziStrokeCounts = new Map(HanziLookup.data.mmah.chars.map(([c, count]) => [c, count]));
      }
      resolve(!!ok);
    });
    script.onerror = () => resolve(false);
    document.head.append(script);
  }).then(loaded => {
    if (!loaded) hanziLoading = null;
    return loaded;
  });
  return hanziLoading;
}

function recognizeHanzi(strokes, limit = 8) {
  strokes = strokes.filter(stroke => stroke.length);
  if (!hanziMatcher || !strokes.length || strokes.length > HanziLookup.MAX_CHARACTER_STROKE_COUNT) return [];
  const {minX, minY, span} = handwritingBounds(strokes.flat());
  const scale = 210 / Math.max(span, 1);
  const usable = strokes.map(stroke => {
    const points = stroke.map(([x, y]) => [(x - minX) * scale, (y - minY) * scale]);
    if (points.length === 1) points.push([points[0][0] + 1, points[0][1] + 1]);
    return points;
  });
  let found = [];
  const analyzed = new HanziLookup.AnalyzedCharacter(usable);
  if (analyzed.subStrokeCount === 0 || analyzed.subStrokeCount > HanziLookup.MAX_CHARACTER_SUB_STROKE_COUNT) return [];
  hanziMatcher.match(analyzed, limit, matches => {
    found = matches.map(match => ({...match, confidence: match.score / analyzed.subStrokeCount}));
  });
  return found;
}

// 認得的字：[字（含簡體）, 人格類別, 評語]，{c} 會換成玩家寫的那個字
const handwritingCharTable = [
  // 愛相關
  ["愛爱", "love", "您寫了一個真正存在的愛，但我們要的是不存在的那個"],
  ["戀恋", "love", "您寫了「{c}」，比愛多了一點點糾纏"],
  ["心", "love", "您只寫了部首，剩下的 210 畫我們先幫您保管"],
  ["你妳", "love", "您寫了「{c}」，這份愛的收件人我們先記下來了"],
  ["您", "love", "您寫了「您」，這是在說您自己嗎"],
  ["人", "love", "您寫了「人」，我們確認您不是機器人了"],
  ["喜", "love", "您寫了「喜」，距離「愛」只差一點點了"],
  ["歡欢", "love", "您寫了「{c}」，我們猜前面還有一個喜"],
  ["恨", "love", "您寫了「恨」，我們決定當作是愛得太深"],
  ["情想念親亲", "love", "您寫了「{c}」，我們已經替這份心意打開通知"],
  ["伴友抱吻", "love", "您寫了「{c}」，本平台正在重新定義教育服務的範圍"],
  // 自己
  ["我", "self", "您寫了「我」，我們理解成您想把自己交給本平台"],
  ["帥帅", "self", "您寫了「{c}」，我們猜您是在描述自己"],
  ["美", "self", "您寫了「美」，我們猜您在描述鏡子裡的人"],
  ["醜丑", "self", "您寫了「{c}」，Puzz 已經開始照鏡子了"],
  ["讚赞", "self", "您寫了「{c}」，謝謝您對本平台的肯定"],
  ["棒", "self", "您寫了「棒」，我們也覺得您很棒"],
  ["好", "self", "您寫了「好」，我們就當作您答應了"],
  ["不", "self", "您寫了「不」，但本題沒有提供拒絕的選項"],
  ["笨蠢", "self", "您寫了「{c}」，我們決定不把這當成人身攻擊"],
  ["錢钱", "self", "您寫了「{c}」，這段感情的重點我們已經理解了"],
  ["窮穷", "self", "您寫了「{c}」，我們暫時不會向您推銷超級會員"],
  ["累", "self", "您寫了「累」，建議您先休息，這個字明天也不會存在"],
  ["睡", "self", "您寫了「睡」，這是本平台使用者最常見的學習狀態"],
  ["吃飯饭", "self", "您寫了「{c}」，看來您現在比較需要的是便當"],
  ["大中小", "self", "您寫了「{c}」，我們會依照這個尺寸包裝您的愛"],
  ["字筆笔學学", "self", "您寫了「{c}」，教育部對這段感情表示欣慰"],
  ["笑哭", "self", "您寫了「{c}」，Puzz 已經幫您把表情貼到成績單上"],
  // 家人與性別
  ["媽妈", "family", "您寫了「{c}」，這份愛我們會轉交給您的母親"],
  ["母", "family", "您寫了「母」，母親節快樂，雖然可能還沒到"],
  ["父", "family", "您寫了「父」，您的父親表示他已讀了"],
  ["爸", "family", "您寫了「爸」，您的父親表示他已讀了"],
  ["爺爷", "family", "您寫了「{c}」，祖父的大跳表演又多了一位觀眾"],
  ["奶", "family", "您寫了「奶」，您的祖母表示她在"],
  ["嬤嬷", "family", "您寫了「{c}」，您的祖母已經收到通知了"],
  ["男", "family", "您寫了「男」，我們已更新這段感情的相關資料"],
  ["女", "family", "您寫了「女」，我們已更新這段感情的相關資料"],
  ["姐姊妹兄哥弟孫孙", "family", "您寫了「{c}」，家庭群組剛剛多了一則未讀訊息"],
  ["家子孩", "family", "您寫了「{c}」，我們替這份愛留了一個位子"],
  // 動物
  ["狗", "animal", "您寫了「狗」，Puzz 想知道這是不是在說牠"],
  ["汪", "animal", "您寫了「汪」，Puzz 已經回覆您了：汪"],
  ["貓猫", "animal", "您寫了「{c}」，Puzz 是一隻狗，這件事讓牠有點受傷"],
  ["喵", "animal", "您寫了「喵」，Puzz 假裝自己沒有聽到"],
  ["馬马", "animal", "您寫了「{c}」，我們猜您原本想寫的是另一個字"],
  ["牛", "animal", "您寫了「牛」，我們也覺得這題很牛"],
  ["蛙", "animal", "您寫了「蛙」，前面是不是還少了一個奶"],
  ["豬猪", "animal", "您寫了「{c}」，我們不確定這是在形容誰"],
  ["龍龙", "animal", "您寫了「{c}」，奶龍的親戚已經在路上了"],
  ["猴", "animal", "您寫了「猴」，這個字的筆畫比牠本人還要安分"],
  ["魚鱼", "animal", "您寫了「{c}」，我們會請祖父幫忙確認牠是不是黃金鯉魚"],
  ["鼠羊虎兔蛇雞鸡鴨鸭鵝鹅鳥鸟熊象蟲虫蝦虾鹿狼狐龜龟鯨鲸鯊鲨獅狮豹鷹鹰鴿鸽鶴鹤鵰雕雀鵲鹊鱷鳄鯉鲤豚蝶蜂蟻蚁蚊蠅蝇蝠蛛蠍蝎蟹螺蠶蚕蜥鰻鳗鰐驢驴鵡鹉鸚鹦", "animal", "您寫了「{c}」，本平台的吉祥物 Puzz 表示有點吃醋"],
  // 語氣與迷因
  ["哈", "meme", "您寫了「哈」，我們也覺得這題相當好笑"],
  ["蛤", "meme", "您寫了「蛤」，我們也不太確定這題在考什麼"],
  ["啊阿", "meme", "您寫了「{c}」，我們聽到了您的吶喊"],
  ["嗯", "meme", "您寫了「嗯」，我們將這視為一種已讀"],
  ["王", "meme", "您寫了「王」，後面要接八還是蛋，我們不敢問"],
  ["原", "meme", "您寫了「原」，我們好像知道下一個字是什麼了"],
  ["喔哦耶嘿唉哇吼啦咦呵", "meme", "您寫了「{c}」，我們已將這個語氣收錄進使用者回饋"],
  // 神鬼
  ["神", "divine", "您寫了「神」，未登記的神明已收到您的祈禱"],
  ["佛", "divine", "您寫了「佛」，這段感情就交給緣分了"],
  ["仙", "divine", "您寫了「仙」，我們確認您不是一般的使用者"],
  ["鬼", "divine", "您寫了「鬼」，低成本恐怖片的劇組已經在路上了"],
  ["魔妖怪靈灵魂", "divine", "您寫了「{c}」，我們已請未登記的神明協助處理"],
  // 中文數字
  ["一", "number", "您寫了「一」，我們猜您想說的是唯一"],
  ["二", "number", "您寫了「二」，我們猜這段感情是兩個人的事"],
  ["三", "number", "您寫了「三」，這段感情似乎有第三者"],
  ["四", "number", "您寫了「四」，這個數字在華人文化裡不太吉利"],
  ["五", "number", "您寫了「五」，五顆星好評我們就收下了"],
  ["六", "number", "您寫了「六」，我們也覺得這題很六"],
  ["七", "number", "您寫了「七」，提前祝您七夕情人節快樂"],
  ["八", "number", "您寫了「八」，我們祝您發大財"],
  ["九", "number", "您寫了「九」，我們就當作是長長久久"],
  ["零十百千萬万", "number", "您寫了「{c}」，我們會把您對這段感情的估價記下來"],
  // 髒話
  ["幹靠屌屄操屎屁尻滾滚婊賤贱淦草艸掰", "profanity", "我們偵測到一個不適合出現在教育平台的字，已轉交給您的祖母處理"],
];
const handwritingChars = new Map();
for (const [chars, kind, reply] of handwritingCharTable) {
  for (const c of chars) handwritingChars.set(c, {kind, reply: reply.replace("{c}", c)});
}
// 橫寫或直寫的詞，別名共用評語與人格類別
const handwritingWordTable = [
  ["原神|原神啟動|原神启动", "meme", "原神，啟動！這份愛先登入遊戲再說"],
  ["奶蛙", "meme", "您寫了奶蛙，牠已經從大學校園爬進米字格了"],
  ["奶龍|奶龙", "meme", "您寫了奶龍，牠的親戚奶蛙表示有點吃醋"],
  ["芭比Q", "meme", "您喊了芭比Q，祖母已經開始找滅火器"],
  ["尬電", "meme", "這一聲尬電已收到，本平台電力供應正常"],
  ["來都來了|来都来了", "meme", "來都來了，Puzz 已經幫您排了下一堂課"],
  ["笑死|有料|好扯|太扯|破防|傻眼", "meme", "您留下了「{word}」，本平台決定把它印在課程評鑑上"],
  ["吃瓜|看戲", "meme", "前排已為您留位，Puzz 負責續瓜"],
  ["真假|母湯|沒救|救命", "meme", "我們收到「{word}」，Puzz 正在確認應該先幫誰"],
  ["不專心|不专心", "meme", "您寫了不專心，教室裡已經有人開始哼歌"],
  ["愛你|爱你|想你|想您|我愛你|我爱你", "love", "您寫了「{word}」，這份心意我們替您收好了"],
  ["喜歡|喜欢|告白|心動|心动", "love", "Puzz 帶著「{word}」去門口練習了三遍"],
  ["已讀|已读|秒回", "love", "本平台把「{word}」記進了感情的出席紀錄"],
  ["失戀|失恋|單身|单身", "love", "我們收到「{word}」，Puzz 已為您準備兩人份點心"],
  ["生日快樂|生日快乐|聖誕快樂|圣诞快乐", "family", "祝福已幫您送進家庭群組，祖母正在挑貼圖"],
  ["媽媽|妈妈|爸爸|爺爺|爷爷|奶奶|阿嬤|阿嬷|阿公|祖母|祖父|家人", "family", "您寫了「{word}」，本平台幫您把這份愛寄進家庭群組了"],
  ["水豚|水豚君|卡皮巴拉|青蛙|熊貓|熊猫|企鵝|企鹅|河馬|河马|鯉魚|鲤鱼|黃金鯉魚|黄金鲤鱼|海豚|老虎|兔兔|變色龍", "animal", "您寫了「{word}」，Puzz 已經把牠加進吉祥物候選名單"],
  ["貓咪|猫咪|小貓|小猫|狗狗|小狗", "animal", "「{word}」已經進教室了，Puzz 正在爭取一起上課"],
  ["放空|摸魚|摸鱼|躺平|擺爛|摆烂", "self", "您選擇了「{word}」，本平台正在研究能不能算帶薪練習"],
  ["上班|下班|加班|加薪|老闆|老板", "self", "「{word}」已加進課程表，Puzz 正在蓋章"],
  ["泡麵|泡面|珍奶|珍珠奶茶|火鍋|火锅|鹹酥雞|咸酥鸡|冰奶茶|荷包蛋|高麗菜|高丽菜|馬鈴薯|马铃薯", "self", "收到一份「{word}」，Puzz 正在核對訂單"],
  ["全家|全聯|全联|超級會員|超级会员", "self", "您寫了「{word}」，Puzz 正在櫃台幫您查會員點數"],
  ["神明|通靈|通灵|上香|保佑|木魚|木鱼", "divine", "未登記的神明已收到「{word}」，回覆將隨香煙送達"],
  ["幽靈|幽灵|鬼故事", "divine", "您寫了「{word}」，低成本恐怖片的劇組正在找手電筒"],
  ["六七|67|666|777", "number", "您寫了「{word}」，數學老師正在問這題怎麼配分"],
  ["520", "love", "您寫了「520」，我們已經讀懂這份數字告白"],
  ["恭喜發財|恭喜发财", "number", "Puzz 已經聽懂祝福，正在確定紅包該交給誰"],
];
const handwritingWords = new Map();
for (const [words, kind, reply] of handwritingWordTable) {
  for (const word of words.split("|")) handwritingWords.set(word, {kind, reply: reply.replace("{word}", word)});
}
const handwritingWordsByLength = new Map();
for (const entry of handwritingWords) {
  const count = entry[0].length;
  if (!handwritingWordsByLength.has(count)) handwritingWordsByLength.set(count, []);
  handwritingWordsByLength.get(count).push(entry);
}

// 英文字母與阿拉伯數字的評語
const handwritingLatinReplies = {
  A: "您寫了「A」，看來期末考的特訓相當有效",
  I: "您寫了「I」，後面是不是要接 love you",
  L: "您寫了「L」，我們不確定這是 Love 還是 Lose",
  U: "您寫了「U」，我們猜您想說的是 you",
  Z: "您寫了「Z」，我們建議您先去睡一下",
  1: "您寫了「1」，我們猜您想說的是唯一",
  2: "您寫了「2」，我們猜這段感情是兩個人的事",
  3: "您寫了「3」，這段感情似乎出現了第三者",
  4: "您寫了「4」，這個數字在華人文化裡不太吉利",
  5: "您寫了「5」，五顆星好評我們就收下了",
  6: "您寫了「6」，我們也覺得這題很六",
  7: "您寫了「7」，提前祝您七夕情人節快樂",
  8: "您寫了「8」，我們祝您發大財",
  9: "您寫了「9」，我們就當作是長長久久",
};
function handwritingLatinReply(c) {
  return handwritingLatinReplies[c] || `您寫了英文字母「${c}」，本平台決定把這份愛寄到國外`;
}

// $P 點雲辨識（Vatavu、Anthony、Wobbrock 2012）的模板，座標在 0～100 的方格內，y 往下
const handwritingTemplates = (() => {
  const arc = (cx, cy, rx, ry, from, to, n = 12) => Array.from({length: n + 1}, (_, i) => {
    const a = (from + (to - from) * i / n) * Math.PI / 180;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
  const t = {
    A: [[[10, 100], [50, 0], [90, 100]], [[28, 60], [72, 60]]],
    B: [[[15, 0], [15, 100]], [[15, 0], [60, 0], [80, 12], [80, 38], [60, 50], [15, 50]], [[15, 50], [65, 50], [88, 63], [88, 88], [65, 100], [15, 100]]],
    C: [arc(55, 50, 42, 50, -40, -320)],
    D: [[[15, 0], [15, 100]], [[15, 0], [55, 0], [85, 25], [85, 75], [55, 100], [15, 100]]],
    E: [[[85, 0], [15, 0], [15, 100], [85, 100]], [[15, 50], [70, 50]]],
    F: [[[85, 0], [15, 0], [15, 100]], [[15, 50], [70, 50]]],
    G: [[...arc(55, 50, 42, 50, -40, -330), [90, 55], [60, 55]]],
    H: [[[15, 0], [15, 100]], [[85, 0], [85, 100]], [[15, 50], [85, 50]]],
    I: [[[25, 0], [75, 0]], [[50, 0], [50, 100]], [[25, 100], [75, 100]]],
    J: [[[70, 0], [70, 75], [55, 100], [30, 100], [15, 80]]],
    K: [[[15, 0], [15, 100]], [[80, 0], [15, 55], [85, 100]]],
    L: [[[15, 0], [15, 100], [85, 100]]],
    M: [[[10, 100], [10, 0], [50, 60], [90, 0], [90, 100]]],
    N: [[[15, 100], [15, 0], [85, 100], [85, 0]]],
    O: [arc(50, 50, 33, 50, 0, 360)],
    P: [[[15, 0], [15, 100]], [[15, 0], [65, 0], [85, 15], [85, 40], [65, 55], [15, 55]]],
    Q: [arc(50, 50, 42, 48, 0, 360), [[60, 70], [95, 105]]],
    R: [[[15, 0], [15, 100]], [[15, 0], [65, 0], [85, 15], [85, 40], [65, 55], [15, 55]], [[45, 55], [85, 100]]],
    S: [[[85, 15], [65, 0], [35, 0], [15, 15], [15, 35], [35, 48], [65, 52], [85, 65], [85, 85], [65, 100], [35, 100], [15, 85]]],
    T: [[[10, 0], [90, 0]], [[50, 0], [50, 100]]],
    U: [[[15, 0], [15, 70], [30, 95], [50, 100], [70, 95], [85, 70], [85, 0]]],
    V: [[[10, 0], [50, 100], [90, 0]]],
    W: [[[5, 0], [27, 100], [50, 30], [73, 100], [95, 0]]],
    X: [[[15, 0], [85, 100]], [[85, 0], [15, 100]]],
    Y: [[[10, 0], [50, 50]], [[90, 0], [50, 50], [50, 100]]],
    Z: [[[10, 0], [90, 0], [10, 100], [90, 100]]],
    a: [[...arc(45, 65, 32, 35, -30, -360), [77, 30], [77, 100]]],
    b: [[[20, 0], [20, 100]], arc(48, 68, 30, 32, 180, -180)],
    c: [arc(55, 65, 38, 35, -43, -317)],
    d: [[[80, 0], [80, 100]], arc(52, 68, 30, 32, 0, 360)],
    e: [[[18, 60], [82, 60], ...arc(50, 62, 33, 38, -10, -320)]],
    f: [[[70, 8], [53, 0], [37, 8], [30, 25], [30, 100]], [[13, 41], [60, 41]]],
    g: [arc(48, 36, 30, 32, 0, 360), [[78, 5], [78, 80], [67, 99], [43, 105], [21, 96]]],
    h: [[[20, 0], [20, 100]], [[20, 60], [40, 40], [65, 40], [80, 60], [80, 100]]],
    i: [[[50, 40], [50, 100]], [[50, 12]]],
    j: [[[65, 34], [65, 86], [58, 101], [40, 107], [24, 100]], [[65, 10]]],
    k: [[[22, 0], [22, 100]], [[77, 37], [24, 66], [83, 100]]],
    l: [[[45, 0], [45, 80], [48, 95], [59, 100]]],
    m: [[[10, 40], [10, 100]], [[10, 55], [25, 40], [40, 45], [50, 60], [50, 100]], [[50, 55], [65, 40], [80, 45], [90, 60], [90, 100]]],
    n: [[[20, 40], [20, 100]], [[20, 55], [40, 40], [65, 40], [80, 60], [80, 100]]],
    o: [arc(50, 65, 27, 35, 0, 360)],
    p: [[[23, 30], [23, 109]], arc(49, 53, 28, 24, 180, -180)],
    q: [arc(50, 53, 27, 24, 0, 360), [[77, 28], [77, 108], [92, 91]]],
    r: [[[25, 40], [25, 100]], [[25, 60], [45, 42], [70, 40]]],
    s: [[[82, 35], [58, 27], [34, 32], [23, 45], [37, 56], [65, 64], [80, 75], [73, 91], [53, 99], [20, 92]]],
    t: [[[47, 15], [47, 82], [52, 96], [65, 100], [79, 95]], [[21, 47], [75, 47]]],
    u: [[[22, 37], [22, 78], [31, 95], [52, 99], [77, 80]], [[77, 37], [77, 100]]],
    v: [[[13, 39], [47, 100], [85, 37]]],
    w: [[[8, 39], [26, 100], [49, 57], [70, 100], [92, 39]]],
    x: [[[29, 43], [70, 100]], [[73, 42], [31, 104]]],
    y: [[[15, 35], [50, 75]], [[85, 35], [50, 75], [30, 110]]],
    z: [[[18, 41], [84, 41], [17, 100], [86, 100]]],
    1: [[[50, 0], [50, 100]]],
    2: [[[15, 25], [30, 5], [55, 0], [78, 10], [85, 30], [75, 50], [15, 100], [90, 100]]],
    3: [[[15, 10], [40, 0], [70, 5], [80, 25], [65, 45], [40, 50], [70, 55], [85, 75], [70, 95], [40, 100], [15, 90]]],
    4: [[[60, 0], [10, 70], [90, 70]], [[65, 30], [65, 100]]],
    5: [[[25, 0], [20, 45], [50, 40], [75, 50], [85, 72], [75, 92], [50, 100], [20, 92]], [[25, 0], [80, 0]]],
    6: [[[75, 5], [50, 0], [25, 15], [15, 50], [20, 80], [45, 100], [70, 95], [85, 75], [75, 55], [50, 50], [25, 60], [17, 70]]],
    7: [[[10, 0], [90, 0], [40, 100]]],
    8: [[...arc(50, 26, 28, 26, 90, -270), ...arc(50, 75, 33, 25, -90, 270)]],
    9: [[[80, 35], [65, 50], [40, 52], [20, 38], [20, 15], [40, 0], [65, 0], [80, 15], [80, 35], [78, 100]]],
  };
  const variants = [
    ["1", [[[30, 20], [50, 0], [50, 100]]]],
    ["4", [[[65, 100], [65, 0], [10, 70], [90, 70]]]],
    ["5", [[[80, 0], [25, 0], [20, 45], [50, 40], [75, 50], [85, 72], [75, 92], [50, 100], [20, 92]]]],
    ["7", [[[10, 0], [90, 0], [40, 100]], [[35, 50], [75, 50]]]],
    ["E", [[[85, 0], [15, 0]], [[15, 0], [15, 100]], [[15, 50], [70, 50]], [[15, 100], [85, 100]]]],
    ["T", [[[10, 0], [90, 0], [50, 0], [50, 100]]]],
    ["A", [[[10, 100], [50, 0]], [[50, 0], [90, 100]], [[28, 60], [72, 60]]]],
    ["B", [t.B[0], [...t.B[1], ...t.B[2].slice(1)]]],
    ["G", [arc(55, 50, 42, 50, -40, -330), [[92, 82], [92, 55], [60, 55]]]],
    ["O", [arc(50, 50, 35, 50, -90, 90), arc(50, 50, 35, 50, 90, 270)]],
    ["Y", [[[10, 0], [50, 50], [90, 0]], [[50, 50], [50, 100]]]],
    ["人", [[[50, 0], [43, 45], [27, 71], [9, 100]], [[50, 27], [65, 63], [95, 100]]]],
    ["八", [[[36, 2], [23, 54], [4, 98]], [[60, 0], [74, 54], [99, 98]]]],
    ["八", [[[33, 0], [0, 78]], [[60, 1], [100, 77]]]],
    ["八", [[[37, 28], [20, 64], [6, 93]], [[56, 3], [71, 54], [98, 95]]]],
    ["牛", [[[34, 4], [17, 33]], [[25, 23], [83, 22]], [[8, 51], [98, 51]], [[54, 0], [54, 100]]]],
    ["父", [[[35, 3], [10, 28]], [[66, 5], [95, 27]], [[71, 38], [54, 66], [30, 89], [4, 100]], [[25, 43], [48, 69], [72, 89], [98, 100]]]],
  ];
  return [...Object.entries(t), ...variants].map(([name, strokes]) => ({
    name, hanzi: handwritingChars.has(name), strokeCount: strokes.length, cloud: handwritingCloud(strokes),
  }));
})();

function handwritingCloud(strokes, n = 32) {
  // 依各筆的長度取樣，單獨的點保留在點雲裡（例如 i、j）
  const pts = strokes.flat(), span = handwritingBounds(pts).span || 1;
  const segs = [];
  for (const stroke of strokes) {
    const length = stroke.slice(1).reduce((sum, point, i) => sum + handwritingDistance(stroke[i], point), 0);
    if (length < span * .04) segs.push([stroke[0], stroke.at(-1), span * .13]);
    else for (let i = 1; i < stroke.length; i++) segs.push([stroke[i - 1], stroke[i], handwritingDistance(stroke[i - 1], stroke[i])]);
  }
  const total = segs.reduce((sum, [, , length]) => sum + length, 0);
  const step = total / (n - 1), out = [];
  let carried = 0;
  for (const [a, b, length] of segs) {
    let offset = step - carried;
    if (!out.length) out.push(a);
    while (offset <= length && length > 0 && out.length < n) {
      const k = offset / length;
      out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
      offset += step;
    }
    carried = step - (offset - length);
  }
  while (out.length < n) out.push(pts.at(-1));
  const {minX, minY, span: size} = handwritingBounds(out);
  const scaled = out.map(([x, y]) => [(x - minX) / (size || 1), (y - minY) / (size || 1)]);
  const cx = scaled.reduce((s, p) => s + p[0], 0) / n, cy = scaled.reduce((s, p) => s + p[1], 0) / n;
  return scaled.map(([x, y]) => [x - cx, y - cy]);
}
function handwritingCloudDistance(a, b, start) {
  const n = a.length, matched = new Array(n).fill(false);
  let sum = 0, i = start;
  do {
    let best = Infinity, index = 0;
    for (let j = 0; j < n; j++) {
      if (matched[j]) continue;
      const d = Math.hypot(a[i][0] - b[j][0], a[i][1] - b[j][1]);
      if (d < best) { best = d; index = j; }
    }
    matched[index] = true;
    sum += (1 - ((i - start + n) % n) / n) * best;
    i = (i + 1) % n;
  } while (i !== start);
  return sum;
}
function handwritingPointMatch(strokes) {
  const usable = strokes.filter(s => s.length);
  if (!usable.length || usable.length > 4 || handwritingBounds(usable.flat()).span < 12) return null;
  const cloud = handwritingCloud(usable), n = cloud.length, step = Math.floor(Math.pow(n, .5));
  let best = null;
  for (const template of handwritingTemplates) {
    const strokeDifference = Math.abs(template.strokeCount - usable.length);
    if (strokeDifference > (template.hanzi ? 0 : 1)) continue;
    let score = Infinity;
    for (let i = 0; i < n; i += step) score = Math.min(score, handwritingCloudDistance(cloud, template.cloud, i), handwritingCloudDistance(template.cloud, cloud, i));
    score += .12 * strokeDifference;
    if (!best || score < best.score) best = {name: template.name, hanzi: template.hanzi, score};
  }
  return best;
}

// 框形部件寫成一、兩筆時，另用標準的三筆筆順比對同一個位置
function handwritingSplitCursive(strokes) {
  const out = [];
  let changed = false;
  for (let i = 0; i < strokes.length; i++) {
    const first = handwritingResample(strokes[i], 2);
    let frame = handwritingBounds(first), used = 1;
    let isFrame = handwritingFrame(first, frame, 7);
    if (!isFrame && i + 1 < strokes.length) {
      const points = first.concat(handwritingResample(strokes[i + 1], 2));
      frame = handwritingBounds(points);
      isFrame = handwritingFrame(points, frame, 7);
      used = 2;
    }
    if (!isFrame) {
      out.push(strokes[i]);
      continue;
    }
    const {minX: x, minY: y, maxX: right, maxY: bottom} = frame;
    out.push([[x, y], [x, bottom]], [[x, y], [right, y], [right, bottom]], [[x, bottom], [right, bottom]]);
    i += used - 1;
    changed = true;
  }
  return changed ? out : null;
}

function handwritingCandidates(strokes) {
  const sets = [strokes];
  const split = handwritingSplitCursive(strokes);
  if (split) sets.push(split);
  return sets.flatMap((set, variant) => {
    const matches = recognizeHanzi(set);
    const lead = matches.length > 1 ? (matches[0].score - matches[1].score) / Math.max(matches[0].score, 1) : 0;
    return matches.flatMap(({character: c, score, confidence}, rank) => {
      const expected = hanziStrokeCounts.get(c), difference = expected - set.length;
      if (difference > Math.max(1, Math.round(expected * .34)) || difference < -Math.max(1, Math.round(expected * .22))) return [];
      const gap = (matches[0].score - score) / Math.max(matches[0].score, 1);
      const cost = gap + .035 * rank + .035 * Math.abs(difference) + .025 * variant;
      return [{c, rank, difference, gap, cost, confidence, lead}];
    });
  }).sort((a, b) => a.cost - b.cost);
}

function handwritingRecoverOrder(strokes) {
  if (!hanziMatcher || strokes.length < 3 || strokes.length > 27) return null;
  const bounds = handwritingBounds(strokes.flat());
  const paths = strokes.map(stroke => handwritingSimplify(handwritingResample(stroke, Math.max(1, bounds.span / 80)), Math.max(.7, bounds.span * .01)));
  const reversed = paths.map(stroke => stroke.toReversed());
  const column = box => box.cx < bounds.cx ? 0 : 1;
  const height = box => box.h > bounds.h * .72 ? box.maxY : box.minY;
  const byPosition = paths.map(path => ({path, box: handwritingBounds(path)}))
    .sort((a, b) => column(a.box) - column(b.box) || height(a.box) - height(b.box)).map(item => item.path);
  const variants = [reversed.toReversed(), byPosition, paths.toReversed(), reversed];
  let best = null;
  for (const set of variants) {
    const candidate = handwritingCandidates(set).find(match => match.rank <= 2 && handwritingChars.has(match.c) &&
      match.confidence >= .64 && match.gap <= .075 && Math.abs(match.difference) <= 2);
    if (candidate && (!best || best.confidence < candidate.confidence)) best = candidate;
    if (best?.confidence >= .82) break;
  }
  return best;
}

// 以字的輪廓補救連筆、逆向書寫和換筆順，範本來自同一套漢字筆畫資料
const handwritingInkSize = 30;
let handwritingInkTemplates = null;
let handwritingModelRows = null;

function handwritingInkDistance(marks) {
  const size = handwritingInkSize;
  const distance = new Float32Array(size * size).fill(size);
  for (const cell of marks) distance[cell] = 0;
  const diagonal = Math.SQRT2;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x;
    if (x > 0) distance[i] = Math.min(distance[i], distance[i - 1] + 1);
    if (!y) continue;
    distance[i] = Math.min(distance[i], distance[i - size] + 1);
    if (x > 0) distance[i] = Math.min(distance[i], distance[i - size - 1] + diagonal);
    if (x < size - 1) distance[i] = Math.min(distance[i], distance[i - size + 1] + diagonal);
  }
  for (let y = size - 1; y >= 0; y--) for (let x = size - 1; x >= 0; x--) {
    const i = y * size + x;
    if (x < size - 1) distance[i] = Math.min(distance[i], distance[i + 1] + 1);
    if (y === size - 1) continue;
    distance[i] = Math.min(distance[i], distance[i + size] + 1);
    if (x > 0) distance[i] = Math.min(distance[i], distance[i + size - 1] + diagonal);
    if (x < size - 1) distance[i] = Math.min(distance[i], distance[i + size + 1] + diagonal);
  }
  return distance;
}

function handwritingInk(strokes) {
  const size = handwritingInkSize;
  const bounds = handwritingBounds(strokes.flat()), span = bounds.span || 1;
  const scales = [bounds.w, bounds.h].map(side => (size - 5) / Math.max(span * .72, side));
  const cells = new Set(), directions = Array.from({length: 4}, () => new Set());
  const cell = (x, y) => Math.round(y) * size + Math.round(x);
  for (const stroke of strokes) {
    const points = stroke.map(([x, y]) => [(x - bounds.cx) * scales[0] + (size - 1) / 2, (y - bounds.cy) * scales[1] + (size - 1) / 2]);
    cells.add(cell(...points[0]));
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]], dx = b[0] - a[0], dy = b[1] - a[1];
      const steps = Math.ceil(Math.hypot(dx, dy) * 1.45);
      const direction = (Math.round(Math.atan2(dy, dx) * 4 / Math.PI) + 4) % 4;
      if (!steps) continue;
      for (let j = 0; j <= steps; j++) {
        const index = cell(a[0] + dx * j / steps, a[1] + dy * j / steps);
        cells.add(index);
        if (steps >= 3) directions[direction].add(index);
      }
    }
  }
  const distance = handwritingInkDistance(cells);
  return {cells: [...cells], distance, enclosures: handwritingEnclosures(distance), directions: directions.map(set => ({cells: [...set], distance: handwritingInkDistance(set)}))};
}

// 用小範圍的筆畫容差找出部件內的留白，斷開一點的「口」也會保留輪廓資訊
function handwritingEnclosures(distance) {
  const size = handwritingInkSize;
  const visited = new Uint8Array(distance.length);
  const centers = [];
  for (let start = 0; start < distance.length; start++) {
    if (visited[start] || distance[start] <= 1) continue;
    const region = [start];
    visited[start] = 1;
    let xSum = 0, ySum = 0, touchesEdge = false;
    for (const cell of region) {
      const x = cell % size, y = Math.floor(cell / size);
      xSum += x;
      ySum += y;
      if (!x || !y || x === size - 1 || y === size - 1) touchesEdge = true;
      for (const next of [x ? cell - 1 : cell, x < size - 1 ? cell + 1 : cell, cell - size, cell + size]) {
        if (next < 0 || next >= distance.length || visited[next] || distance[next] <= 1) continue;
        visited[next] = 1;
        region.push(next);
      }
    }
    if (!touchesEdge && region.length >= 4) centers.push([xSum / region.length, ySum / region.length]);
  }
  return centers;
}

function handwritingInkOverlap(from, to) {
  let sum = 0;
  for (const i of from.cells) sum += Math.min(6, to.distance[i]);
  return sum / from.cells.length;
}

function handwritingInkDifference(from, to) {
  let sum = 0, length = 0;
  for (const [direction, trace] of from.directions.entries()) {
    const aligned = to.directions[direction].distance;
    for (const i of trace.cells) {
      sum += Math.min(6, aligned[i], to.distance[i] + 2.2);
      length++;
    }
  }
  const base = handwritingInkOverlap(from, to);
  const missingCenters = from.enclosures.filter(a => !to.enclosures.some(b => handwritingDistance(a, b) <= 5)).length;
  return (length ? .58 * base + .42 * sum / length : base) + Math.min(2, missingCenters) * .28;
}

function handwritingInkTemplate([c, count, length, offset], data) {
  // 字庫用外接正方形的對角線作為長度單位，也比對縮短後的線段以容許收筆差異
  const samples = [Math.SQRT2, 1].map(scale => {
    const segments = Array.from({length}, (_, i) => {
      const at = offset + i * 3, angle = data.substrokes[at] * Math.PI / 128;
      const half = data.substrokes[at + 1] * 15 * scale / 510, center = data.substrokes[at + 2];
      const x = center >> 4, y = center & 15, dx = Math.cos(angle) * half, dy = Math.sin(angle) * half;
      return [[x - dx, y + dy], [x + dx, y - dy]];
    });
    return handwritingInk(segments);
  });
  return {c, count, samples};
}

function handwritingInkMatches(strokes, contenders = []) {
  const data = hanziMatcher && HanziLookup.data.mmah;
  if (!data || strokes.length > 30) return [];
  const span = handwritingBounds(strokes.flat()).span;
  if (span < 16) return [];
  if (!handwritingInkTemplates) {
    const letters = new Set([...handwritingChars.keys(), ...[...handwritingWords.keys()].join("")]);
    handwritingModelRows = new Map(data.chars.map(row => [row[0], row]));
    handwritingInkTemplates = new Map(data.chars.filter(([c, count]) => count >= 2 && letters.has(c))
      .map(row => [row[0], handwritingInkTemplate(row, data)]));
  }
  const smooth = strokes.map(stroke => handwritingSimplify(handwritingResample(stroke, Math.max(1, span / 85)), Math.max(.6, span * .009)));
  const samples = [0, -.17, .17].map(slant => {
    const paths = slant ? smooth.map(stroke => stroke.map(([x, y]) => [x + y * slant, y])) : smooth;
    return {penalty: Math.abs(slant) * .028, ...handwritingInk(paths)};
  });
  if (samples[0].cells.length < 18) return [];
  const firstPass = [...handwritingInkTemplates.values()].map(template => {
    const reference = template.samples[1];
    const score = Math.min(...samples.map(sample => handwritingInkOverlap(reference, sample) + handwritingInkOverlap(sample, reference)));
    return {template, score};
  }).sort((a, b) => a.score - b.score).slice(0, 55);
  const templates = new Map(firstPass.map(({template}) => [template.c, template]));
  for (const c of contenders) {
    if (!templates.has(c) && handwritingModelRows.has(c)) {
      templates.set(c, handwritingInkTemplates.get(c) ?? handwritingInkTemplate(handwritingModelRows.get(c), data));
    }
  }
  return [...templates.values()].map(template => {
    const score = Math.min(...samples.flatMap(sample => template.samples.map(reference =>
      (.46 * handwritingInkDifference(sample, reference) + .54 * handwritingInkDifference(reference, sample)) /
      (handwritingInkSize - 5) + sample.penalty)));
    const penalty = Math.max(0, Math.abs(template.count - strokes.length) - 1) * .003;
    return {c: template.c, score: score + Math.min(.018, penalty)};
  }).sort((a, b) => a.score - b.score);
}

function handwritingWordLayouts(strokes) {
  const layouts = new Map([...handwritingWordsByLength.keys()].map(count => [count, []]));
  const entries = strokes.map(stroke => ({stroke, box: handwritingBounds(stroke)}));
  for (const [min, max, along, across, center, crossCenter] of [["minX", "maxX", "w", "h", "cx", "cy"], ["minY", "maxY", "h", "w", "cy", "cx"]]) {
    const order = entries.map((_, i) => i).sort((a, b) => entries[a].box[center] - entries[b].box[center]);
    const spans = order.map((_, start) => order.slice(start).map((_, offset) => {
      const indices = order.slice(start, start + offset + 1).sort((a, b) => a - b);
      const bounds = handwritingBounds(indices.flatMap(i => {
        const {minX, minY, maxX, maxY} = entries[i].box;
        return [[minX, minY], [maxX, maxY]];
      }));
      return {indices, bounds};
    }));
    function visit(start, groups, quality) {
      if (start === strokes.length) {
        const options = layouts.get(groups.length);
        if (!options) return;
        options.push({groups, quality: quality / (groups.length - 1)});
        options.sort((a, b) => b.quality - a.quality);
        if (options.length > 3) options.pop();
        return;
      }
      if (groups.length >= 4) return;
      const before = groups.at(-1)?.bounds;
      for (const [offset, group] of spans[start].entries()) {
        const next = start + offset + 1, here = group.bounds;
        if (groups.length === 3 && next !== strokes.length) continue;
        if (here[along] < 5 || here[across] < 7) continue;
        if (!before) { visit(next, [group], quality); continue; }
        const small = Math.min(before[along], here[along]), gap = here[min] - before[max];
        const height = Math.max(before[across], here[across]);
        const shift = Math.abs(before[crossCenter] - here[crossCenter]) / height;
        if (gap < -small * .25 || Math.max(before[along], here[along]) > small * 3.2 || Math.min(before[across], here[across]) < height * .42 || shift > .62) continue;
        visit(next, [...groups, group], quality + Math.min(1, gap / small) - shift);
      }
    }
    visit(0, [], 0);
  }
  return layouts;
}

// 依照筆畫位置切成數個字，靠詞庫一起判斷每一格的候選字
function handwritingWord(strokes) {
  if (strokes.length < 2 || strokes.length > 52) return null;
  const cache = new Map();
  const candidates = ({indices}, loose) => {
    const key = indices.join(",");
    const group = indices.map(index => strokes[index]);
    if (!cache.has(key)) {
      const ordered = new Map();
      if (hanziMatcher && group.length >= 2) {
        for (const candidate of handwritingCandidates(group)) {
          if (candidate.confidence >= .5 && candidate.gap <= .20 && candidate.rank <= 5 && !ordered.has(candidate.c)) ordered.set(candidate.c, candidate.cost);
        }
      }
      const point = handwritingPointMatch(group);
      if (point && point.score < 1 && /^[0-9qQoO]$/.test(point.name)) {
        const letter = /^[oO]$/.test(point.name) ? "0" : point.name.toUpperCase();
        ordered.set(letter, point.score * .2);
      }
      cache.set(key, {ordered});
    }
    const entry = cache.get(key);
    if (!loose) return entry.ordered;
    if (!entry.combined) {
      const matches = handwritingInkMatches(group);
      entry.combined = new Map(entry.ordered);
      for (const {c, score} of matches.slice(0, 6)) {
        if (score >= .116 || score - matches[0].score > .023) continue;
        entry.combined.set(c, Math.min(entry.combined.get(c) ?? Infinity, .09 + score * 1.45));
      }
      if (matches[0]?.score < .075) {
        const recovered = handwritingRecoverOrder(group);
        if (recovered?.c === matches[0].c && recovered.confidence >= .74) {
          entry.combined.set(recovered.c, Math.min(entry.combined.get(recovered.c) ?? Infinity, recovered.cost + .035));
        }
      }
    }
    return entry.combined;
  };
  const divisions = handwritingWordLayouts(strokes);
  const find = loose => {
    const results = new Map();
    for (const [count, layouts] of divisions) {
      for (const {groups, quality} of layouts) {
        if (loose && quality < .06) continue;
        const letters = groups.map(group => candidates(group, loose));
        for (const [text, word] of handwritingWordsByLength.get(count)) {
          const distance = [...text].reduce((sum, char, i) => sum + (letters[i].get(char) ?? Infinity), 0);
          const cost = distance / count - quality * .08 - (count - 2) * .025;
          if (Number.isFinite(cost) && cost < (results.get(text)?.cost ?? Infinity)) results.set(text, {text, cost, ...word});
        }
      }
    }
    const [best, next] = [...results.values()].sort((a, b) => a.cost - b.cost);
    return best && best.cost < .19 && (!next || next.cost - best.cost >= .012) ? best : null;
  };
  const ordered = find(false);
  return ordered?.cost <= .1 ? ordered : find(true);
}

// 整合：回傳 {shape（人格類別）, recognized（認出的字）, reply（特別評語）}
function classifyHandwriting(strokes) {
  strokes = strokes.filter(s => s.length);
  const shape = handwritingShape(strokes);
  if (shape && shape !== "drawing") return {shape};
  const candidates = hanziMatcher ? handwritingCandidates(strokes) : [];
  const known = candidates.find(x => handwritingChars.has(x.c) && x.gap <= .16 && x.rank <= 5 && x.confidence >= .64);
  const pointMatch = handwritingPointMatch(strokes);
  const decisiveOrder = candidate => candidate?.rank === 0 &&
    (candidate.confidence >= .76 && candidate.lead >= .016 || candidate.confidence >= .68 && candidate.lead >= .09);
  const exactHanzi = known?.difference === 0 && decisiveOrder(known);
  const word = exactHanzi ? null : handwritingWord(strokes);
  if (word) return {shape: word.kind, recognized: word.text, reply: word.reply};
  if (pointMatch && pointMatch.score < (exactHanzi ? .72 : pointMatch.hanzi ? .95 : 1.15)) {
    const entry = handwritingChars.get(pointMatch.name);
    if (entry) return {shape: entry.kind, recognized: pointMatch.name, reply: entry.reply};
    return {shape: /\d/.test(pointMatch.name) ? "number" : "letter", recognized: pointMatch.name, reply: handwritingLatinReply(pointMatch.name)};
  }
  const recovered = exactHanzi ? null : handwritingRecoverOrder(strokes);
  const contenders = candidates.filter(candidate => candidate.rank <= 3 && candidate.confidence >= .58).map(candidate => candidate.c);
  if (known) contenders.push(known.c);
  if (recovered) contenders.push(recovered.c);
  const ink = exactHanzi ? [] : handwritingInkMatches(strokes, contenders);
  const bestInk = ink[0];
  const agreed = [known, recovered].filter(Boolean).find(candidate => {
    const match = ink.find(result => result.c === candidate.c);
    if (!match) return false;
    const goodOrder = candidate.rank <= 2 && candidate.confidence >= .74 && candidate.gap < .06;
    return (match.score < .088 && match.score - bestInk.score <= .013) ||
      (goodOrder && match.score < .104 && match.score - bestInk.score <= .023);
  });
  const distinctiveInk = bestInk && handwritingChars.has(bestInk.c) && bestInk.score < .065 &&
    (!ink[1] || ink[1].score - bestInk.score >= (bestInk.score < .05 ? .005 : .009));
  const strongOrder = [recovered, known].find(decisiveOrder);
  const recognized = exactHanzi ? known.c : agreed ? agreed.c : distinctiveInk ? bestInk.c : strongOrder?.c;
  if (recognized) {
    const entry = handwritingChars.get(recognized);
    return {shape: entry.kind, recognized, reply: entry.reply};
  }
  return {shape};
}
