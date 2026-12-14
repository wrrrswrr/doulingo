const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const files = ["vendor/hanzilookup.min.js", "unit-two.js", "handwriting.js"];
const source = files.map(file => fs.readFileSync(path.join(root, file), "utf8")).join("\n");
const classify = new Function("data", source + `
  data.substrokes = HanziLookup.decodeCompact(data.substrokes);
  HanziLookup.data.mmah = data;
  hanziMatcher = new HanziLookup.Matcher("mmah", .25);
  hanziStrokeCounts = new Map(data.chars.map(([char, count]) => [char, count]));
  return classifyHandwriting;
`)(JSON.parse(fs.readFileSync(path.join(root, "vendor/mmah.json"), "utf8")));

function pen(...points) {
  return points.flatMap((point, i) => {
    if (!i) return [point];
    const [x, y] = points[i - 1];
    return Array.from({length: 12}, (_, step) => [x + (point[0] - x) * (step + 1) / 12, y + (point[1] - y) * (step + 1) / 12]);
  });
}
const fastBox = (x, y, r, b) => pen([x + 4, y + 4], [r - 4, y + 1], [r + 4, y + 8], [r - 1, b - 4], [r - 7, b + 3], [x + 4, b], [x, y + 9], [x + 4, y + 4]);
const box = (x, y, right, bottom) => [pen([x, y], [x, bottom]), pen([x, y], [right, y], [right, bottom]), pen([x, bottom], [right, bottom])];
const wo = [
  pen([136, 39], [95, 66], [48, 76]), pen([31, 113], [272, 111]),
  pen([100, 69], [101, 224], [95, 256], [64, 235]), pen([31, 184], [153, 153]),
  pen([174, 33], [178, 109], [205, 192], [249, 257], [270, 217]),
  pen([240, 145], [203, 196], [138, 236]), pen([220, 44], [250, 75]),
];
const ha = [
  ...box(32, 100, 108, 195),
  pen([199, 37], [175, 84], [122, 128]), pen([198, 47], [247, 91], [275, 112]),
  pen([155, 130], [245, 127]), ...box(145, 164, 256, 249),
];
const cursiveHa = [fastBox(39, 82, 96, 198), ...ha.slice(3, 6), fastBox(132, 163, 235, 238)];
const wen = [
  pen([36, 71], [37, 174]), pen([36, 72], [102, 70], [100, 169]), pen([38, 170], [101, 169]),
  pen([171, 32], [154, 71], [130, 106]), pen([159, 80], [261, 79], [244, 222], [230, 246], [205, 232]),
  pen([196, 80], [175, 126], [139, 164]), pen([224, 86], [192, 166], [150, 213]),
];
const cao = [
  pen([25, 85], [94, 85]), pen([63, 31], [63, 229], [51, 247], [36, 236]), pen([22, 164], [96, 130]),
  fastBox(142, 28, 216, 72), fastBox(106, 92, 171, 134), fastBox(193, 92, 254, 134),
  pen([99, 169], [268, 169]), pen([181, 140], [181, 260]), pen([182, 173], [101, 245]), pen([186, 184], [271, 246]),
];
const yuan = [
  pen([45, 40], [258, 40]), pen([54, 40], [29, 242]), pen([161, 49], [140, 79]), pen([104, 83], [104, 162]),
  pen([104, 83], [229, 83], [229, 166]), pen([106, 120], [228, 120]), pen([106, 159], [228, 159]),
  pen([161, 160], [161, 259], [147, 269], [133, 255]), pen([125, 192], [83, 237]), pen([191, 193], [243, 234]),
];
const shen = [
  pen([66, 24], [84, 50]), pen([35, 75], [108, 75], [82, 123], [30, 163]), pen([70, 124], [70, 257]), pen([83, 125], [114, 150]),
  pen([133, 80], [133, 191]), pen([134, 80], [254, 80], [254, 192]), pen([136, 133], [253, 133]), pen([136, 188], [254, 188]), pen([193, 29], [193, 267]),
];
const nai = [
  pen([76, 40], [52, 133], [124, 192]), pen([116, 85], [49, 237]), pen([29, 110], [129, 109]),
  pen([147, 61], [226, 61], [209, 115], [255, 115], [244, 229], [222, 240], [208, 230]), pen([175, 65], [141, 242]),
];
const wa = [
  pen([37, 81], [37, 133]), pen([37, 81], [120, 81], [120, 133]), pen([37, 133], [120, 133]),
  pen([77, 30], [77, 185]), pen([26, 194], [120, 173]), pen([105, 151], [128, 199]),
  pen([139, 65], [255, 65]), pen([197, 29], [197, 127]), pen([128, 124], [267, 124]),
  pen([140, 170], [255, 170]), pen([197, 138], [197, 229]), pen([119, 229], [273, 229]),
];

const reverse = strokes => strokes.toReversed().map(stroke => stroke.toReversed());
const reorder = strokes => strokes.filter((_, i) => i % 2 === 0).concat(strokes.filter((_, i) => i % 2 === 1).reverse());
const merge = strokes => [strokes.slice(0, 2).flat(), ...strokes.slice(2)];
const tilt = strokes => strokes.map((stroke, i) => stroke.map(([x, y], j) => [x + (y - 150) * .16 + Math.sin(i * 2.1 + j * .81) * 2.7, y + Math.cos(i * .9 + j * .6) * 2.2]));
const place = (strokes, left, top, scale) => strokes.map(stroke => stroke.map(([x, y]) => [left + x * scale, top + y * scale]));

const fixtures = [
  ["我", "self", wo],
  ["我", "self", reverse(wo)],
  ["哈", "meme", ha],
  ["哈", "meme", reverse(ha)],
  ["哈", "meme", reverse(cursiveHa)],
  ["吻", "love", wen],
  ["操", "profanity", cao],
  ["操", "profanity", reverse(cao)],
  ["操", "profanity", cao.filter((_, i) => i !== 2)],
  ["神", "divine", tilt(reorder(shen))],
  ["神", "divine", tilt(reverse(merge(shen)))],
  ["神", "divine", tilt(reverse(shen.filter((_, i) => i !== 3)))],
  ["原", "meme", reverse(yuan)],
  ["奶", "family", tilt(reverse(merge(nai)))],
  ["蛙", "animal", tilt(reorder(wa))],
  ["原神", "meme", [...place(tilt(reorder(yuan)), 10, 68, .43), ...place(tilt(reverse(merge(shen))), 143, 71, .54)]],
  ["奶蛙", "meme", [...place(tilt(reorder(nai)), 84, 10, .44), ...place(tilt(reverse(wa)), 80, 145, .49)]],
];

for (const [text, shape, strokes] of fixtures) {
  const result = classify(strokes);
  assert.equal(result.recognized, text, `Expected ${text} with ${strokes.length} strokes`);
  assert.equal(result.shape, shape);
  assert.ok(result.reply);
}
for (const [text, strokes] of [["我", tilt(reorder(wo))], ["哈", tilt(cursiveHa)]]) {
  const {recognized} = classify(strokes);
  assert.ok(recognized === text || recognized === undefined, `A highly ambiguous ${text} may be skipped but should never become ${recognized}`);
}
assert.equal(classify([[[120, 190]]]).recognized, undefined);
console.log(`Verified ${fixtures.length} handwritten samples with combined, reversed, missing, tilted and reordered strokes`);
