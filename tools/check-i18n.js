/* Usage: node tools/check-i18n.js
   Verifies that kk, ru and en have identical keys and array lengths, and that photo data matches captions. */
global.window = {};
require("../js/i18n.js");
var I = window.I18N, S = window.SITE;
function keys(o, p) {
  return Object.keys(o).reduce(function (a, k) {
    var v = o[k];
    if (Array.isArray(v)) { return a.concat(p + k + "[" + v.length + "]"); }
    return a.concat(v && typeof v === "object" ? keys(v, p + k + ".") : p + k);
  }, []);
}
var base = keys(I.kk, "").sort().join(), bad = 0;
["ru", "en"].forEach(function (l) {
  if (keys(I[l], "").sort().join() !== base) { console.error("Key mismatch in " + l); bad++; }
});
Object.keys(I).forEach(function (l) {
  if (I[l].galCaps.length !== S.photos.length || I[l].galAlts.length !== S.photos.length) { console.error("Photo text count mismatch in " + l); bad++; }
});
console.log(bad ? "FAILED" : "OK: kk, ru, en are consistent");
process.exit(bad ? 1 : 0);
