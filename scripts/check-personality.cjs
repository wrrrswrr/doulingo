const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const source = ["unit-one.js", "unit-two.js", "puzzify-data.js"].map(file => fs.readFileSync(path.join(__dirname, "..", file), "utf8")).join("\n");
const {puzzifyPeople, puzzifyCalibrated, puzzifyScore, puzzifyWinner, pictureAnswerScoreIndex, choseGrave, puzzifyGrandmaFinances, handwritingShapes} = new Function(
  source + "\nreturn {puzzifyPeople, puzzifyCalibrated, puzzifyScore, puzzifyWinner, pictureAnswerScoreIndex, choseGrave, puzzifyGrandmaFinances, handwritingShapes};"
)();

assert.deepEqual(["穿著西裝的專業人士", "一座墓碑", "手捧美金的野獸先生", "Puzz"].map(pictureAnswerScoreIndex), [0, 3, 2, 1]);
assert.deepEqual(["坐在搖椅上編織的祖母", "在夜店擔任 DJ 的祖父", "看著股票暴跌的祖母", "墳墓"].map(pictureAnswerScoreIndex), [0, 1, 2, 3]);
assert.ok(choseGrave("墳墓") && choseGrave("一座墓碑"));
const soldGrandma = {unitOne:{grandma:{answer:["貓", "把", "我的", "祖母", "賣掉了"]}}};
assert.deepEqual(puzzifyGrandmaFinances({...soldGrandma, finale:{ad:{entered:true}}}), {
  title:"年度最大受害者：您的祖母", detail:["祖母被邪惡黑貓賣掉，沒有拿到獎金把自己買回來"],
});
assert.deepEqual(puzzifyGrandmaFinances({...soldGrandma, finale:{settlement:{recipient:"您的祖母", nominalDollars:1000000, receivedDollars:0, asset:"grandma"}}}), {
  title:"年度最大受益人：您的祖母", detail:["祖母用獎金把自己從邪惡黑貓手中購回"],
});
assert.deepEqual(puzzifyGrandmaFinances({}), {title:"年度最大受害者：您的祖母", detail:["祖母沒有收到一百萬美元"]});

const profiles = [
  {name: "平均作答", writing: Array(19).fill(1), checkout: [1, 1, 1, 1], match: [20, 58, 22]},
  {name: "偏好寫字和梗", writing: [2, 5, 1, 1, 2, 1, 1, 1, 1, 2, 2, 9, 6, 8, 5, 16, 4, 10, 7], checkout: [7, 5, 2, 2], match: [20, 45, 35]},
  {name: "偏好畫圖", writing: [5, 8, 7, 6, 10, 7, 4, 5, 5, 13, 2, 3, 3, 3, 3, 4, 2, 3, 3], checkout: [3, 4, 5, 5], match: [20, 33, 47]},
];
const sampleCount = 210_000;
const ordinaryWriting = handwritingShapes.indexOf("writing");
const basicShapes = new Set(["blank", "writing", "smiley", "sad", "heart", "circle", "cross", "filled", "scribble", "drawing", "animal"]);
const runs = [false, true].flatMap(simple => profiles.map((profile, index) => ({simple, profile, index})));

for (const {simple, profile, index} of runs) {
  let seed = 193301821 + index * 73129;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
  const weighted = weights => {
    let remaining = random() * weights.reduce((sum, value) => sum + value, 0);
    return weights.findIndex(weight => (remaining -= weight) < 0);
  };
  const input = (key, choice = Math.floor(random() * puzzifyCalibrated[key].length)) => puzzifyCalibrated[key][choice];
  const writingChoice = choice => simple && !basicShapes.has(handwritingShapes[choice]) ? ordinaryWriting : choice;
  const counts = puzzifyPeople.map(() => 0);
  assert.equal(profile.writing.length, puzzifyCalibrated.handwriting.length);

  for (let sample = 0; sample < sampleCount; sample++) {
    // 直接配對、接受系統交換、撤回後選其他對象
    const outcome = weighted(profile.match);
    const partner = outcome === 2 ? 1 + Math.floor(random() * 4) : 0;
    const score = puzzifyScore([
      [input(random() < .5 ? "birthday" : "birthdaySocial"), input("retirement"), input("grandma"), input("fill"), input("checkout", weighted(profile.checkout))],
      [input("match", partner), input("handwriting", writingChoice(weighted(profile.writing))), input("reading"), input("gift"), outcome ? input("matchSwap", outcome - 1) : null],
      [input("storyOne"), input("storyTwo"), input("storyThree")],
      [input("chair"), input("double"), input("potato"), input("ad")],
    ]);
    counts[puzzifyWinner(score)]++;
  }

  const lowest = Math.min(...counts) / sampleCount;
  const person = puzzifyPeople[counts.indexOf(Math.min(...counts))].name;
  const label = `${profile.name}（${simple ? "簡單分類" : "舊分類"}）`;
  console.log(`${label}　最低 ${(lowest * 100).toFixed(2)}%（${person}）`);
  assert.ok(lowest > .06, `${label}的${person}觸發率須高於 6%`);
}
