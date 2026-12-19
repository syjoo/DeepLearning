const { C, FONT } = require("./lib");
function table(s, head, rows, o) {
  const H = (t) => ({ text: t, options: { bold: true, fill: { color: C.teal }, color: C.white, align: "center" } });
  const c = (t) => (typeof t === "string" ? { text: t, options: { align: "left" } } : t);
  s.addTable([head.map(H), ...rows.map(r => r.map(c))], { fontFace: FONT, color: C.ink, valign: "middle", border: { type: "solid", color: C.line, pt: 1 }, fill: { color: C.white }, ...o });
}
module.exports = { table };
