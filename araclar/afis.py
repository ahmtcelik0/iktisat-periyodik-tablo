# Posterleri üretir: python araclar/afis.py [palet-zemin ...]   (sunucu.py açık olmalı; veri, palet ya da düzen değişince çalıştır)
# Her palet ve zemin için site sayfası Chrome'da poster düzeniyle PDF'e basılır, öbür boyutlar ve görseller o PDF'ten çıkar.
import concurrent.futures as cf, hashlib, json, pathlib, sys
import pymupdf
from playwright.sync_api import sync_playwright

kok = pathlib.Path(__file__).resolve().parent.parent
cikti = kok / "indir"
MM = 72 / 25.4
# boyut: (genişlik mm, yükseklik mm, hangi düzenden)
BOYUT = {"a4": (297, 210, "a"), "a3": (420, 297, "a"), "a2": (594, 420, "a"), "a1": (841, 594, "a"), "50x70": (700, 500, "c")}
DUZEN = {"a": (420, 297), "c": (420, 300), "e": (480, 270)}  # e: 16:9 ekran
SAYFA = """([p, z, w, h]) => {
  const P = PALETLER[p], Z = P[z], k = document.documentElement, R = Z.renk ?? P.renk, dizinli = w / h < 1.6;
  k.className = `afis${P.cizgi ? " cizgi" : ""}${dizinli ? " dizinli" : ""}`;
  const y = (a, d) => k.style.setProperty(a, d, "important");
  Object.keys(ALANLAR).forEach((a, i) => y(`--${a}`, R[i]));
  y("--zemin", Z.zemin); y("--murekkep", Z.murekkep); y("--kutu-yazi", P.yazi ?? Z.murekkep);
  y("--w", `${w}mm`); y("--h", `${h}mm`); y("--k", `${w * (dizinli ? .944 : .93) / 22.15}mm`);
  document.querySelector(".aciklama").textContent = "Satır dönemi, renk alanı, köşedeki yıl en önemli eseri gösterir.";
  document.querySelector("#suzgec .nobel").textContent = "Nobel İktisat Ödülü";
  const levha = document.querySelector(".levha"), ust = document.createElement("div");
  ust.className = "ust"; ust.append(document.querySelector(".tablo"), document.querySelector(".baslik")); levha.append(ust);
  levha.append(Object.assign(document.createElement("div"), { className: "imza", textContent: "iktisat-periyodik-tablo.celik.dev" }));
  if (!dizinli) return null;
  const d = document.createElement("div"); d.className = "dizin";
  let son = null;
  for (const x of liste) {
    if (x.donem !== son) d.append(Object.assign(document.createElement("h2"), { textContent: (son = x.donem).ad }));
    const s = document.createElement("p");
    s.append(Object.assign(document.createElement("b"), { textContent: x.k.kisa }), ` ${x.k.kavram}`); d.append(s);
  }
  ust.after(d);
  // Dizin kalan yere sığan en büyük puntoyla yazılır.
  const yer = () => document.querySelector(".imza").getBoundingClientRect().top - d.getBoundingClientRect().bottom;
  let a = 3, b = 30;
  while (b - a > .02) { const o = (a + b) / 2; d.style.fontSize = `${o}px`; if (yer() > 2 && d.scrollWidth <= d.clientWidth + 1) a = o; else b = o; }
  d.style.fontSize = `${a}px`;
  return a;
}"""

def bas(ad):
    p, z = ad.rsplit("-", 1)
    pdf = {}
    with sync_playwright() as pw:
        b = pw.chromium.launch(channel="chrome")
        for d, (w, h) in DUZEN.items():
            g = b.new_page(viewport={"width": round(w * 96 / 25.4), "height": round(h * 96 / 25.4)}); g.emulate_media(media="print")
            g.goto("http://127.0.0.1:8137/"); g.add_script_tag(path=str(kok / "paletler.js")); g.add_style_tag(path=str(kok / "araclar/afis.css"))
            zemin = tuple(int(g.evaluate("([p, z]) => PALETLER[p][z].zemin", [p, z])[i:i + 2], 16) / 255 for i in (1, 3, 5))
            punto = g.evaluate(SAYFA, [p, z, w, h]); g.evaluate("document.fonts.ready.then(() => 1)"); g.wait_for_timeout(150)
            if punto: print(ad, d, f"dizin A3'te {punto * .75:.1f} pt")
            pdf[d] = g.pdf(width=f"{w}mm", height=f"{h}mm", print_background=True, page_ranges="1"); g.close()
        b.close()
    def kagit(d, w, h):  # zemin önce boyanır, yoksa kesirli piksel yüzünden kenarda ince beyaz çizgi kalıyor
        kay = pymupdf.open(stream=pdf[d]); y = pymupdf.open(); s = y.new_page(width=w * MM, height=h * MM)
        s.draw_rect(s.rect + (-9, -9, 9, 9), color=None, fill=zemin); s.show_pdf_page(s.rect, kay, 0, keep_proportion=False)
        return y
    kok_ad = f"iktisat-periyodik-tablo-{ad}"
    def gorsel(belge, ad2, w, h, tur):
        dpi = 300 if tur == "png" else 150
        s = belge[0]; px = s.get_pixmap(matrix=pymupdf.Matrix(w / s.rect.width, h / s.rect.height), alpha=False); px.set_dpi(dpi, dpi)
        if tur == "png": px.save(cikti / f"{ad2}.png")
        else: px.pil_save(cikti / f"{ad2}.{tur}", quality=90 if tur == "jpg" else 82, dpi=(dpi, dpi))
    for boy, (w, h, d) in BOYUT.items():
        y = kagit(d, w, h)
        y.set_metadata({"title": "İktisadın Periyodik Tablosu"})
        y.save(cikti / f"{kok_ad}-{boy}.pdf", garbage=4, deflate=True, no_new_id=True)
        gorsel(y, f"{kok_ad}-{boy}", w / 25.4 * 300, h / 25.4 * 300, "png"); gorsel(y, f"{kok_ad}-{boy}", w / 25.4 * 150, h / 25.4 * 150, "jpg")
    gorsel(kagit("e", 480, 270), f"{kok_ad}-4k", 3840, 2160, "png")
    gorsel(kagit("a", 420, 297), f"onizleme-{ad}", 840, 594, "webp")
    return ad

if __name__ == "__main__":
    cikti.mkdir(exist_ok=True)
    hepsi = [f"{p}-{z}" for p in ("klasik", "pastel", "toprak", "canli", "cizgi") for z in ("acik", "koyu")]
    with cf.ProcessPoolExecutor(6) as h: list(h.map(bas, sys.argv[1:] or hepsi))
    boy = {f.name: f.stat().st_size for f in sorted(cikti.iterdir())}
    oz = hashlib.md5(json.dumps(boy).encode() + b"".join(f.read_bytes() for f in sorted(cikti.glob("onizleme-*")))).hexdigest()[:8]
    (kok / "indir-liste.js").write_text(f"// araclar/afis.py yazar: dosya boyutları\nconst INDIR = {json.dumps({'v': oz, 'boy': boy}, separators=(',', ':'))};\n", encoding="utf-8", newline="\n")
    print(len(boy), "dosya", round(sum(boy.values()) / 1e6), "MB, en büyüğü", round(max(boy.values()) / 1e6, 1), "MB")
