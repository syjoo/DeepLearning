const path = require("path");
const pptxgen = require("pptxgenjs");
const { Deck } = require("./lib");
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.title = "Lesson 17. Working Effectively with Google Colab";
pres.author = "TuringLab. Programming Academy";
const d = new Deck(pres, "Lesson 17");
require("./part1")(d, pres);
require("./part2")(d, pres);
require("./part3")(d, pres);
require("./part4")(d, pres);
const out = path.join(__dirname, "..", "Lesson17_lecture.pptx");
pres.writeFile({ fileName: out }).then(() => {
  console.log("written", out, "slides:", d.n);
  if (d.warns.length) { console.log("WARNINGS:"); d.warns.forEach(w => console.log(" -", w)); }
});
