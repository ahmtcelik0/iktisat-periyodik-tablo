"""Nobel sitesinin açık verisinden nobel.js'i yazar ve veri.js'teki ödül yıllarını denetler.
Her ekimde bir kez: python araclar/nobel.py"""
import json, re, subprocess, sys, unicodedata, urllib.request
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
KOK = Path(__file__).resolve().parent.parent
u = "https://api.nobelprize.org/2.1/nobelPrizes?nobelPrizeCategory=eco&limit=100"
veri = json.load(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "periodic-table-check/1.0"}), timeout=30))
odul = {int(p["awardYear"]): [x["knownName"]["en"] for x in p.get("laureates", [])] for p in veri["nobelPrizes"]}
odul = {y: a for y, a in sorted(odul.items()) if a}
kisiler = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(require('./veri.js').KISILER))"], cwd=KOK, encoding="utf-8"))

def soyad(ad):
    m = unicodedata.normalize("NFD", ad.replace("ğ", "g").replace("ı", "i")).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[ ,]+(jr|sr|iii)\.?$", "", m).split()[-1]

print("ödül yılı:", min(odul), "-", max(odul), "| kişi:", sum(map(len, odul.values())))
for k in kisiler:
    if k.get("nobel") and soyad(k["ad"]) not in map(soyad, odul.get(k["nobel"], [])): print("YANLIŞ YIL", k["ad"], k["nobel"])
satir = []
for y, adlar in odul.items():
    tabloda = {soyad(k["ad"]) for k in kisiler if k.get("nobel") == y}
    if not tabloda: print("TABLODA HİÇ YOK", y, adlar)
    satir.append(f"  {y}: {json.dumps(adlar, ensure_ascii=False)},")
(KOK / "nobel.js").write_text("// araclar/nobel.py üretir, elle değiştirme. Kaynak: api.nobelprize.org\nconst NOBEL = {\n" + "\n".join(satir) + "\n};\n", encoding="utf-8", newline="\n")
