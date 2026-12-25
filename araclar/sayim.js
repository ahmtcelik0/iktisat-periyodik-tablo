// Veri kuralları: her satır tam dolu mu, simge ve adres tekrarı var mı. Kullanım: node araclar/sayim.js
const { KISILER: K, DONEMLER: D, DONEMLER_TR: T, ALANLAR: A } = require("../veri.js");
const say = (d, tr) => K.filter((k) => !!k.tr === tr && k.yil >= d.bas && k.yil <= d.son).length;
const tekrar = (f) => K.map(f).filter((x, i, a) => a.indexOf(x) !== i);
const ana = D.map((d) => say(d, false)), tr = T.map((d) => say(d, true));
console.log("ana", ana.join(" "), "| türkiye", tr.join(" "), "| toplam", K.length);
const hata = [...tekrar((k) => k.s), ...tekrar((k) => k.ad), ...K.filter((k) => !A[k.alan] || !k.fikir || !k.eser || !k.kavram || !k.uyruk || !!k.nobel !== !!k.neden).map((k) => k.ad)];
if (ana.join() !== "8,8,8" + ",20".repeat(D.length - 3) || Math.max(...tr) > 20 || [...ana, ...tr].reduce((a, b) => a + b) !== K.length) hata.push("satır sayısı bozuk");
console.log(hata.length ? "HATA: " + hata.join(", ") : "tamam");
process.exitCode = hata.length ? 1 : 0;
