"use strict";
const $ = (id) => document.getElementById(id);
const renk = (alan) => `var(--${alan})`;
const sira = Object.keys(ALANLAR);
const sade = (m) => m.toLocaleLowerCase("tr").replaceAll("ı", "i").replaceAll("ł", "l")
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const kimlik = (k) => sade(k.ad);
const yilYaz = (y) => y < 0 ? `MÖ ${-y}` : `${y}`;
const yilAraligi = (d) => d.bas < 1000 ? `${d.son} ve öncesi` : d.son === 2100 ? `${d.bas} ve sonrası` : `${d.bas}–${d.son}`;

// 20 sütun vardır. İlk üç satır periyodik tablodaki gibi iki yana dağılır (2 + 6), ortaya başlık girer. Öbür satırlar soldan dolar.
const SUTUN = { 8: [1, 2, 15, 16, 17, 18, 19, 20] };
const liste = []; // ekrandaki sırayla herkes: { k, donem, dugme }

function satirCiz(donem, kisiler, sat, ekSinif) {
  kisiler.sort((a, b) => sira.indexOf(a.alan) - sira.indexOf(b.alan) || a.yil - b.yil);
  const satir = document.createElement("div");
  satir.className = "satir";
  satir.setAttribute("role", "row");
  satir.style.setProperty("--sat", sat);
  const bas = document.createElement("div");
  bas.className = `donem ${ekSinif}`;
  bas.setAttribute("role", "rowheader");
  bas.textContent = donem.ad;
  const yillar = document.createElement("span");
  yillar.textContent = yilAraligi(donem);
  bas.append(yillar);
  satir.append(bas);
  kisiler.forEach((k, i) => {
    const hucre = document.createElement("div");
    hucre.className = `hucre ${ekSinif}`;
    hucre.setAttribute("role", "gridcell");
    hucre.style.setProperty("--sut", (SUTUN[kisiler.length]?.[i] ?? i + 1) + 1);
    const dugme = document.createElement("button");
    dugme.type = "button";
    dugme.className = k.nobel ? "kutu odul" : "kutu";
    dugme.tabIndex = liste.length ? -1 : 0;
    dugme.style.setProperty("--renk", renk(k.alan));
    dugme.setAttribute("aria-label", `${k.ad}, ${yilYaz(k.yil)}, ${k.kavram}, ${ALANLAR[k.alan]}${k.nobel ? ", Nobel" : ""}`);
    const yil = document.createElement("span"), simge = document.createElement("b"), ad = document.createElement("span");
    yil.textContent = yilYaz(k.yil);
    yil.className = "yil";
    simge.textContent = k.s;
    ad.textContent = k.kisa;
    ad.className = "ad";
    ad.style.setProperty("--harf", k.kisa.length);
    dugme.append(yil, simge, ad);
    const no = liste.length;
    dugme.addEventListener("click", () => ac(no));
    hucre.append(dugme);
    satir.append(hucre);
    liste.push({ k, donem, dugme });
  });
  $("tablo").append(satir);
}
const arasi = (d, tr) => KISILER.filter((k) => !!k.tr === tr && k.yil >= d.bas && k.yil <= d.son);
DONEMLER.forEach((d, i) => satirCiz(d, arasi(d, false), i + 1, ""));
DONEMLER_TR.forEach((d, i) => satirCiz(d, arasi(d, true), DONEMLER.length + i + 1, i ? "" : "tr-ilk"));

// Nobel'i aynı yıl paylaşanlar (kişinin kendisi hariç; soyadıyla ayıklanır, "Robert E. Lucas Jr." gibi yazımlar için)
const soyad = (ad) => sade(ad).replace(/-(jr|sr|iii)$/, "").split("-").pop();
const ortaklar = (k) => (NOBEL[k.nobel] ?? []).filter((ad) => soyad(ad) !== soyad(k.ad));

const oduller = (k) => ODULLER.filter((o) => o.kim[k.ad]);
$("oduller").append(...ODULLER.map((o) => {
  const d = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
  dt.textContent = o.ad;
  dd.textContent = `${o.nedir} Tabloda alanlar: ${liste.filter((x) => o.kim[x.k.ad]).sort((a, b) => o.kim[a.k.ad] - o.kim[b.k.ad]).map((x) => `${x.k.kisa} (${o.kim[x.k.ad]})`).join(", ")}.`;
  d.append(dt, dd);
  return d;
}));

// Vurgulama: alan, Nobel ve arama birlikte çalışır; uymayanlar solar ama yerinde kalır.
// Arama kart metnine de bakar ("Tversky" yazınca Kahneman bulunur) ve sözcük başından eşler ("Hall", Marshall'ı bulmaz).
let alan = null, nobel = false, diger = false, aranan = "";
for (const x of liste) x.metin = `-${sade([x.k.ad, x.k.eser, x.k.ceviri ?? "", x.k.kavram, x.k.uyruk, x.k.yer ?? "", x.k.fikir, ...ortaklar(x.k), ...oduller(x.k).map((o) => o.ad)].join(" "))}`;
function vurgula() {
  let n = 0;
  for (const { k, dugme, metin } of liste) {
    const uyar = (!alan || k.alan === alan) && (!nobel || k.nobel) && (!diger || oduller(k).length) && metin.includes(`-${sade(aranan)}`);
    dugme.classList.toggle("secili", !!uyar);
    if (uyar) n++;
  }
  const var_ = !!alan || nobel || diger || !!sade(aranan);
  $("tablo").classList.toggle("suzulu", var_);
  for (const d of $("suzgec").children) d.setAttribute("aria-pressed", d.dataset.alan ? d.dataset.alan === alan : d.className === "nobel" ? nobel : diger);
  $("durum").textContent = var_ ? `${[alan && ALANLAR[alan], nobel && "Nobel alanlar", diger && "Diğer büyük ödülleri alanlar", sade(aranan) && `“${aranan.trim()}”`].filter(Boolean).join(", ")}: ${!n ? "kimse bulunamadı" : n > 3 ? `${n} kişi` : liste.filter((x) => x.dugme.classList.contains("secili")).map((x) => x.k.kisa).join(", ")}` : "";
}
for (const a of [...sira, null]) {
  const d = document.createElement("button");
  d.type = "button";
  d.textContent = a ? ALANLAR[a] : "Nobel alanlar";
  if (a) { d.dataset.alan = a; d.style.setProperty("--renk", renk(a)); } else d.className = "nobel";
  d.addEventListener("click", () => { if (a) alan = alan === a ? null : a; else nobel = !nobel; vurgula(); });
  $("suzgec").append(d);
}
const digerDugme = Object.assign(document.createElement("button"), { type: "button", className: "diger", innerHTML: '<svg class="ikon" aria-hidden="true"><use href="#i-kupa"/></svg>Diğer büyük ödüller' });
digerDugme.addEventListener("click", () => { diger = !diger; vurgula(); });
$("suzgec").append(digerDugme);
vurgula();
$("ara").addEventListener("input", (e) => {
  aranan = e.target.value;
  vurgula();
  // Telefonda bulunan kişi ekranın dışında kalabilir: hiçbiri görünmüyorsa tablo ilkine kayar.
  const levha = document.querySelector(".levha"), bulunan = liste.filter((x) => x.dugme.classList.contains("secili")).map((x) => x.dugme.getBoundingClientRect());
  if (!sade(aranan) || !bulunan.length || levha.scrollWidth <= levha.clientWidth || bulunan.some((r) => r.left >= 60 && r.right <= innerWidth)) return;
  levha.scrollBy({ left: bulunan[0].left + bulunan[0].width / 2 - innerWidth / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
});
$("ara").addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || !sade(aranan)) return;
  const no = liste.findIndex((x) => x.dugme.classList.contains("secili"));
  if (no >= 0) ac(no);
});

// Tema: ilk açılışta cihazınki, düğmeye basılırsa seçilen kalır.
function temaYaz(t) {
  document.documentElement.dataset.tema = t;
  $("tema").setAttribute("aria-pressed", t === "karanlik");
  $("tema-rengi").content = getComputedStyle(document.documentElement).getPropertyValue("--zemin").trim();
}
temaYaz(document.documentElement.dataset.tema);
$("tema").addEventListener("click", () => {
  const t = document.documentElement.dataset.tema === "karanlik" ? "acik" : "karanlik";
  temaYaz(t);
  try { localStorage.setItem("tema", t); } catch {}
});
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
  let secim = null;
  try { secim = localStorage.getItem("tema"); } catch {}
  if (!secim) temaYaz(e.matches ? "karanlik" : "acik");
});

// Kişi kartı. Adres çubuğuna #ad-soyad yazılır, böylece tek kişi paylaşılabilir.
const kart = $("kart");
let acik = 0;
const omur = (k) => k.d ? (k.o ? `${yilYaz(k.d)}–${yilYaz(k.o)}` : `${k.d} doğumlu`) : k.o ? `ölümü ${k.o}` : "";
function bag(adres, ad, ikon) {
  const a = Object.assign(document.createElement("a"), { href: adres, target: "_blank", rel: "noopener", textContent: ad });
  if (ikon) a.insertAdjacentHTML("beforeend", '<svg class="ikon" aria-hidden="true"><use href="#i-dis"/></svg><span class="gizli"> (yeni sekmede açılır)</span>');
  return a;
}
function ac(no) {
  acik = (no + liste.length) % liste.length;
  const { k, donem } = liste[acik];
  $("k-kutu").style.setProperty("--renk", renk(k.alan));
  $("k-simge").textContent = k.s;
  const { foto: f, link = [], nobel } = EK[k.ad] ?? {};
  $("k-foto").hidden = !f;
  $("k-foto").removeAttribute("src"); // yenisi inerken önceki kişinin yüzü görünmesin
  if (f) { $("k-foto").src = `foto/${kimlik(k)}.webp?v=${f.v}`; $("k-foto").alt = `${k.ad}, ${f.not ?? "portre"}`; }
  $("k-kutu").classList.toggle("fotosuz", !f);
  $("k-kaynak").replaceChildren(...(f ? [`Görsel: ${f.sahip}, `, f.yerel ? bag(f.sayfa, "kaynak") : bag(f.sayfa, f.lisans)] : []));
  $("k-link-satir").hidden = !link.length;
  $("k-link").replaceChildren(...link.map(([ad, adres]) => bag(adres, ad, true)));
  $("k-ad").textContent = k.ad;
  $("k-ust").textContent = ALANLAR[k.alan];
  $("k-kavram").textContent = k.kavram;
  $("k-fikir").textContent = k.fikir;
  $("k-omur").textContent = omur(k);
  $("k-nereli").replaceChildren(...[k.uyruk, k.yer && `Doğum yeri: ${k.yer}`].filter(Boolean).map((m) => Object.assign(document.createElement("span"), { textContent: m })));
  for (const [id, x] of [["k-once-ad", liste.at(acik - 1)], ["k-sonra-ad", liste[(acik + 1) % liste.length]]]) $(id).textContent = x.k.kisa;
  $("k-eser").replaceChildren(`${k.ceviri ?? k.eser} (${yilYaz(k.yil)})`, ...(k.ceviri ? [Object.assign(document.createElement("small"), { textContent: k.eser })] : []));
  $("k-donem").textContent = `${donem.ad} (${yilAraligi(donem)})`;
  $("k-nobel-satir").hidden = !k.nobel;
  if (k.nobel) {
    const ortak = ortaklar(k), neden = document.createElement("span");
    neden.textContent = `${k.neden}.`;
    $("k-nobel").replaceChildren(ortak.length ? `${k.nobel}, ${ortak.join(" ve ")} ile paylaştı. ` : `${k.nobel}. `, neden, bag(nobel, "Nobel'in sayfası", true));
  }
  const alinan = oduller(k);
  $("k-odul-satir").hidden = !alinan.length;
  $("k-odul").replaceChildren(...alinan.map((o) => Object.assign(document.createElement("span"), { textContent: `${o.ad}, ${o.kim[k.ad]}` })));
  history.replaceState(null, "", `#${kimlik(k)}`);
  if (!kart.open) { kart.showModal(); $("k-ad").focus(); }
  kart.scrollTop = 0;
}
$("k-once").addEventListener("click", () => ac(acik - 1));
$("k-sonra").addEventListener("click", () => ac(acik + 1));
$("k-kapat").addEventListener("click", () => kart.close());
$("bilgi-ac").addEventListener("click", () => $("bilgi").showModal());
$("bilgi-kapat").addEventListener("click", () => $("bilgi").close());

// Poster indirme: dosyalar hazırdır (araclar/afis.py üretir), burada yalnızca seçilen dosyanın adresi kurulur.
const SECENEK = {
  palet: Object.entries(PALETLER).map(([k, p]) => [k, p.ad]),
  zemin: [["acik", "Açık"], ["koyu", "Koyu"]],
  boy: [["a4", "A4", "21 × 30 cm"], ["a3", "A3", "30 × 42 cm"], ["a2", "A2", "42 × 59 cm"], ["a1", "A1", "59 × 84 cm"], ["50x70", "50 × 70", "cm, çerçeve boyu"], ["4k", "Ekran", "4K duvar kâğıdı"]],
  tur: [["pdf", "PDF", "baskı için"], ["png", "PNG", "yüksek kalite"], ["jpg", "JPG", "küçük dosya"]],
};
const secilen = { palet: "klasik", zemin: "acik", boy: "a3", tur: "pdf" };
for (const [grup, liste_] of Object.entries(SECENEK)) $(`p-${grup}`).append(...liste_.map(([deger, ad, alt]) => {
  const l = document.createElement("label"), g = Object.assign(document.createElement("input"), { type: "radio", name: grup, value: deger });
  l.append(g, ad);
  if (alt) l.append(Object.assign(document.createElement("small"), { textContent: alt }));
  if (grup === "palet") l.append(Object.assign(document.createElement("span"), { className: "p-serit" }));
  return l;
}));
function posterYaz() {
  const { palet, zemin, boy } = secilen, ekran = boy === "4k";
  for (const g of $("p-form").elements) if (g.type === "radio") {
    if (g.name === "tur") g.disabled = ekran && g.value !== "png";
    g.checked = g.value === (ekran && g.name === "tur" ? "png" : secilen[g.name]);
    if (g.name === "palet") {
      const p = PALETLER[g.value], z = p[zemin], serit = g.parentElement.querySelector(".p-serit");
      serit.style.background = z.zemin;
      serit.replaceChildren(...(z.renk ?? p.renk).map((r) => { const i = document.createElement("i"); i.style.borderColor = r; if (!p.cizgi) i.style.background = r; return i; }));
    }
  }
  const tur = ekran ? "png" : secilen.tur, dosya = `iktisat-periyodik-tablo-${palet}-${zemin}-${boy}.${tur}`, bayt = INDIR.boy[dosya];
  $("p-resim").src = `indir/onizleme-${palet}-${zemin}.webp?v=${INDIR.v}`;
  $("p-indir").href = `indir/${dosya}?v=${INDIR.v}`;
  $("p-indir").download = dosya;
  $("p-indir").lastElementChild.textContent = `${tur.toUpperCase()} indir (${bayt < 1e6 ? `${Math.round(bayt / 1e3)} KB` : `${(bayt / 1e6).toLocaleString("tr", { maximumFractionDigits: 1 })} MB`})`;
  $("p-not").textContent = [
    ekran ? "3840 × 2160 piksel. Bilgisayar ekranı için, alttaki fikir listesi yoktur."
      : boy === "a4" ? "A4'te alttaki fikir listesi çok küçük kalır. Duvara asacaksan en az A3 seç." : "Altta herkesin ana fikri yazar.",
    ekran ? "" : tur === "pdf" ? "PDF her boyda keskin basılır, baskıcıya bunu götür." : tur === "png" ? "300 dpi, baskıya uygun." : "150 dpi, paylaşmak ve ekranda bakmak için.",
    !ekran && zemin === "koyu" ? "Koyu zemin çok mürekkep harcar." : !ekran && palet === "cizgi" ? "Kutuların içi boş olduğu için az mürekkep harcar." : "",
  ].filter(Boolean).join(" ");
}
$("p-form").addEventListener("change", (e) => { secilen[e.target.name] = e.target.value; posterYaz(); });
$("p-form").addEventListener("submit", (e) => e.preventDefault());
$("indir-ac").addEventListener("click", () => {
  secilen.zemin = document.documentElement.dataset.tema === "karanlik" ? "koyu" : "acik";
  posterYaz();
  $("indir").showModal();
});
$("indir-kapat").addEventListener("click", () => $("indir").close());
kart.addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (e.key === "ArrowLeft") ac(acik - 1);
  else if (e.key === "ArrowRight") ac(acik + 1);
});
kart.addEventListener("close", () => {
  history.replaceState(null, "", location.pathname + location.search);
  odakla(liste[acik].dugme);
});
// Safari `closedby` bilmiyor: kartın dışına basınca elle kapat.
if (!("closedBy" in HTMLDialogElement.prototype)) {
  for (const p of [kart, $("bilgi"), $("indir")]) p.addEventListener("click", (e) => {
    if (e.target !== p) return;
    const r = p.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) p.close();
  });
}

// Klavye: tabloya tek Tab ile girilir, içinde ok tuşlarıyla ekrandaki konuma göre gezilir.
function odakla(dugme) {
  for (const x of liste) x.dugme.tabIndex = x.dugme === dugme ? 0 : -1;
  dugme.focus({ preventScroll: true });
  dugme.scrollIntoView({ block: "nearest", inline: "nearest" });
}
function komsu(su, tus) {
  const a = su.getBoundingClientRect(), pay = 1;
  const yatay = tus === "ArrowLeft" || tus === "ArrowRight";
  let hiza = null, yedek = null;
  for (const { dugme } of liste) {
    if (dugme === su) continue;
    const b = dugme.getBoundingClientRect();
    const ara = { ArrowRight: b.left - a.right, ArrowLeft: a.left - b.right, ArrowDown: b.top - a.bottom, ArrowUp: a.top - b.bottom }[tus];
    if (ara < -pay) continue;
    const sapma = yatay ? Math.abs(b.top + b.height / 2 - a.top - a.height / 2) : Math.abs(b.left + b.width / 2 - a.left - a.width / 2);
    const ortusur = yatay ? b.top < a.bottom - pay && b.bottom > a.top + pay : b.left < a.right - pay && b.right > a.left + pay;
    if (ortusur) { if (!hiza || ara < hiza.ara || (ara === hiza.ara && sapma < hiza.sapma)) hiza = { dugme, ara, sapma }; }
    else if (!yatay) { const puan = ara + 3 * sapma; if (!yedek || puan < yedek.puan) yedek = { dugme, puan }; }
  }
  return (hiza ?? yedek)?.dugme;
}
$("tablo").addEventListener("keydown", (e) => {
  if (!e.key.startsWith("Arrow") || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !e.target.matches(".kutu")) return;
  const hedef = komsu(e.target, e.key);
  if (hedef) { e.preventDefault(); odakla(hedef); }
});

function adrestenAc() {
  let ad = "";
  try { ad = decodeURIComponent(location.hash.slice(1)); } catch { return; }
  const no = liste.findIndex((x) => kimlik(x.k) === ad);
  if (no >= 0) ac(no);
}
addEventListener("hashchange", adrestenAc);
adrestenAc();
