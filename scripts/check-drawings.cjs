const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const files = ["unit-one.js", "unit-two.js", "handwriting.js", "puzzify-data.js"];
const source = files.map(file => fs.readFileSync(path.join(__dirname, "..", file), "utf8")).join("\n");
const game = new Function(source + "\nreturn {classifyHandwriting, handwritingReply, puzzifyGroups};")();

const arc = (x, y, rx, ry, start = 0, end = 2 * Math.PI) => Array.from({length: 37}, (_, i) => {
  const angle = start + (end - start) * i / 36;
  return [x + rx * Math.cos(angle), y + ry * Math.sin(angle)];
});
const head = arc(150, 150, 64, 61);
const eyes = [[[124, 136]], [[175, 134]]];
const nose = [[145, 161], [154, 166], [162, 158]];
const smile = arc(150, 168, 26, 20, 0, Math.PI);
const pointedEars = [[[96, 114], [100, 53], [133, 93]], [[165, 92], [202, 53], [205, 115]]];
const smallEars = [[[103, 109], [108, 95], [117, 105]], [[182, 105], [191, 95], [196, 109]]];
const floppyEars = [
  [[94, 105], [75, 101], [59, 125], [56, 156], [65, 175], [82, 163], [91, 122]],
  [[205, 105], [222, 104], [240, 129], [244, 151], [235, 174], [215, 162], [207, 124]],
];
const catOutline = [[89, 129], [93, 62], [131, 101], [164, 100], [205, 64], [207, 129], [219, 154], [211, 181], [185, 205], [151, 210], [119, 204], [91, 183], [80, 153], [89, 129]];
const stickHead = [arc(150, 58, 29, 30, -Math.PI / 2, Math.PI / 2), arc(150, 58, 29, 30, Math.PI / 2, 1.5 * Math.PI)];
const stickBody = [[[149, 88], [151, 180]], [[94, 124], [151, 128], [204, 123]], [[107, 254], [151, 180], [196, 250]]];
const sun = [head, ...Array.from({length: 8}, (_, i) => {
  const angle = i * Math.PI / 4;
  return [73, 96].map(radius => [150 + radius * Math.cos(angle), 150 + radius * Math.sin(angle)]);
})];
const bloom = Array.from({length: 101}, (_, i) => {
  const angle = i * Math.PI / 50, radius = 44 + 10 * Math.cos(angle * 5);
  return [150 + radius * Math.cos(angle), 95 + radius * Math.sin(angle)];
});
const petals = Array.from({length: 5}, (_, i) => {
  const angle = i * Math.PI * .4;
  return arc(150 + 42 * Math.cos(angle), 104 + 42 * Math.sin(angle), 22, 24);
});
const fishBody = arc(128, 150, 67, 40);
const fishTail = [[192, 150], [245, 113], [246, 187], [192, 150]];
const cottage = [[75, 130], [148, 65], [228, 132], [221, 231], [81, 230], [75, 130]];
const boxWalls = [[78, 128], [78, 229], [221, 229], [221, 129], [78, 128]];
const cloud = [[65, 154], [62, 138], [73, 123], [89, 116], [105, 120], [109, 102], [123, 91], [141, 93], [156, 112], [171, 101], [192, 103], [207, 119], [223, 119], [237, 133], [241, 152], [229, 165], [196, 171], [104, 170], [76, 166], [65, 154]];
const crescent = [...arc(145, 145, 66, 66, -Math.PI / 3, -5 * Math.PI / 3), ...Array.from({length: 28}, (_, i) => {
  const t = i / 27;
  return [178 - 160 * t * (1 - t), 202 - 114 * t];
})];

const fixtures = [
  ["cat", [head, ...eyes, nose, ...pointedEars], "animal"],
  ["cat", [catOutline, ...eyes], "animal"],
  ["cat", [head, ...smallEars, ...eyes], "animal"],
  ["cat", [head, ...eyes, nose, [[65, 155], [116, 163]], [[184, 158], [233, 147]]], "animal"],
  ["dog", [head, ...eyes, nose, ...floppyEars, smile], "animal"],
  ["dog", [head, ...eyes, nose, ...pointedEars, arc(150, 170, 28, 21)], "animal"],
  ["stickFigure", [...stickHead, ...stickBody], "drawing"],
  ["stickFigure", [arc(150, 76, 20, 20), ...stickBody.map(stroke => stroke.map(([x, y]) => [x, y === 88 ? 96 : y]))], "drawing"],
  ["face", [arc(150, 151, 65, 92), ...eyes, nose, [[128, 190], [173, 188]]], "drawing"],
  ["face", [head, ...eyes, [[148, 143], [141, 162], [148, 166]]], "drawing"],
  ["smiley", [head, ...eyes, smile], "smiley"],
  ["sad", [head, ...eyes, arc(150, 183, 25, 19, Math.PI, 2 * Math.PI)], "sad"],
  ["circle", [head], "circle"],
  ["sun", sun, "smiley"],
  ["flower", [arc(150, 104, 21, 21), ...petals, [[150, 161], [151, 240]]], "drawing"],
  ["flower", [bloom, [[150, 137], [151, 223]]], "drawing"],
  ["flower", [bloom, arc(150, 95, 11, 11)], "drawing"],
  ["tree", [arc(148, 108, 73, 59), [[137, 156], [136, 234]], [[160, 159], [161, 233]]], "drawing"],
  ["tree", [arc(150, 102, 54, 54), [[150, 156], [150, 222]]], "drawing"],
  ["tree", [[[150, 47], [226, 177], [72, 177], [150, 47]], [[150, 177], [150, 235]]], "drawing"],
  ["fish", [fishBody, fishTail], "animal"],
  ["fish", [arc(128, 150, 67, 40, 0, Math.PI), arc(128, 150, 67, 40, Math.PI, 2 * Math.PI), fishTail, [[93, 146]]].map(stroke => stroke.map(([x, y]) => [300 - x, y])), "animal"],
  ["house", [cottage], "drawing"],
  ["house", [cottage, [[131, 228], [131, 179], [165, 179], [165, 228]]], "drawing"],
  ["house", [boxWalls, [[68, 132], [150, 56]], [[149, 55], [232, 131]]], "drawing"],
  ["cloud", [cloud], "drawing"],
  ["moon", [crescent], "drawing"],
  ["moon", [crescent.map(([x, y]) => [300 - x, y])], "drawing"],
  ["umbrella", [arc(151, 145, 75, 48, Math.PI, 2 * Math.PI), [[151, 145], [151, 219], [148, 238], [134, 245], [119, 235], [118, 224]]], "drawing"],
  ["balloon", [arc(150, 99, 46, 61), [[150, 160], [157, 181], [141, 204], [157, 228], [151, 248]]], "drawing"],
  ["glasses", [arc(103, 148, 38, 31), arc(198, 148, 38, 31), [[139, 147], [150, 140], [162, 147]]], "drawing"],
];

for (const [shape, strokes, personality] of fixtures) {
  const compact = [...strokes].reverse().map(stroke => [...stroke].reverse().map(([x, y]) => [x * .54 + 34, y * .54 + 19]));
  for (const sample of [strokes, compact]) {
    const found = game.classifyHandwriting(sample);
    assert.equal(found.shape, shape);
    const feedback = game.handwritingReply({count: sample.length, ...found});
    assert.ok(feedback.startsWith("您畫了"));
    const scoresFor = shape => game.puzzifyGroups({unitTwo: {handwriting: {shape, strokes: sample.length}}})[1][1];
    assert.deepEqual(scoresFor(found.shape), scoresFor(personality));
  }
}
console.log(`Verified ${fixtures.length * 2} drawing samples and their feedback and personality scores`);
