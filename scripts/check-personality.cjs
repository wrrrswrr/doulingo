const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const source = fs.readFileSync(path.join(__dirname, "..", "puzzify-data.js"), "utf8");
const {puzzifyPeople, puzzifyCalibrated, puzzifyScore, puzzifyWinner} = new Function(
  source + "\nreturn {puzzifyPeople, puzzifyCalibrated, puzzifyScore, puzzifyWinner};"
)();

const profiles = [
  {name: "平均作答", writing: Array(19).fill(1), checkout: [1, 1, 1, 1], match: [20, 58, 22]},
  {name: "偏好寫字和梗", writing: [2, 5, 1, 1, 2, 1, 1, 1, 1, 2, 2, 9, 6, 8, 5, 16, 4, 10, 7], checkout: [7, 5, 2, 2], match: [20, 45, 35]},
  {name: "偏好畫圖", writing: [5, 8, 7, 6, 10, 7, 4, 5, 5, 13, 2, 3, 3, 3, 3, 4, 2, 3, 3], checkout: [3, 4, 5, 5], match: [20, 33, 47]},
];
const sampleCount = 210_000;

for (const [index, profile] of profiles.entries()) {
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
  const counts = puzzifyPeople.map(() => 0);
  assert.equal(profile.writing.length, puzzifyCalibrated.handwriting.length);

  for (let sample = 0; sample < sampleCount; sample++) {
    // 直接配對、接受系統交換、撤回後選其他對象
    const outcome = weighted(profile.match);
    const partner = outcome === 2 ? 1 + Math.floor(random() * 4) : 0;
    const score = puzzifyScore([
      [input(random() < .5 ? "birthday" : "birthdaySocial"), input("retirement"), input("grandma"), input("fill"), input("checkout", weighted(profile.checkout))],
      [input("match", partner), input("handwriting", weighted(profile.writing)), input("reading"), input("gift"), outcome ? input("matchSwap", outcome - 1) : null],
      [input("storyOne"), input("storyTwo"), input("storyThree")],
      [input("chair"), input("double"), input("potato"), input("ad")],
    ]);
    counts[puzzifyWinner(score)]++;
  }

  const lowest = Math.min(...counts) / sampleCount;
  const person = puzzifyPeople[counts.indexOf(Math.min(...counts))].name;
  console.log(`${profile.name}　最低 ${(lowest * 100).toFixed(2)}%（${person}）`);
  assert.ok(lowest > .06, `${profile.name}的${person}觸發率須高於 6%`);
}
