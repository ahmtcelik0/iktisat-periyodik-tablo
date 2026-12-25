"""veri.js'teki doğum, ölüm ve iktisat Nobel'i yıllarını Wikidata ile karşılaştırır.
Kullanım: python araclar/dogrula.py   (node gerekir; hiçbir şeyi değiştirmez, yalnızca farkları yazar)"""
import json, subprocess, sys, time, urllib.parse, urllib.request
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
KOK = Path(__file__).resolve().parent.parent
API = "https://www.wikidata.org/w/api.php?format=json&"

def getir(adres=API, **p):
    for deneme in range(4):
        try:
            r = urllib.request.Request(adres + urllib.parse.urlencode(p), headers={"User-Agent": "periodic-table-check/1.0"})
            return json.load(urllib.request.urlopen(r, timeout=20))
        except Exception:
            if deneme == 3: raise
            time.sleep(4 * (deneme + 1))

def sayfadan(dil, adlar):
    """Vikipedi başlığından Wikidata kimliği; 50'şerlik toplu sorgu (tek tek arama hız sınırına takılıyor)."""
    cikti = {}
    for i in range(0, len(adlar), 50):
        q = getir(f"https://{dil}.wikipedia.org/w/api.php?format=json&", action="query", redirects=1,
                  prop="pageprops", ppprop="wikibase_item", titles="|".join(adlar[i:i + 50]))["query"]
        yon = {x["from"]: x["to"] for x in q.get("normalized", []) + q.get("redirects", [])}
        kim = {s["title"]: s.get("pageprops", {}).get("wikibase_item") for s in q["pages"].values()}
        for ad in adlar[i:i + 50]:
            son = ad
            while son in yon: son = yon[son]
            if kim.get(son): cikti[ad] = kim[son]
    return cikti

def yillar(v, p):
    c = [x for x in v.get("claims", {}).get(p, []) if "datavalue" in x["mainsnak"]]
    tercih = [x for x in c if x["rank"] == "preferred"] or c
    return {int(x["mainsnak"]["datavalue"]["value"]["time"][1:5]) for x in tercih
            if x["mainsnak"]["datavalue"]["value"]["precision"] >= 9}

def nobel(v):
    for x in v.get("claims", {}).get("P166", []):
        if x["mainsnak"].get("datavalue", {}).get("value", {}).get("id") == "Q47170":
            for q in x.get("qualifiers", {}).get("P585", []): return int(q["datavalue"]["value"]["time"][1:5])
            return -1
    return None

kisiler = json.loads(subprocess.check_output(
    ["node", "-e", "console.log(JSON.stringify(require('./veri.js').KISILER))"], cwd=KOK, encoding="utf-8"))
BASLIK = {"Vernon Smith": "Vernon L. Smith", "Oliver Williamson": "Oliver E. Williamson", "Thomas Sargent": "Thomas J. Sargent",
          "Oliver Hart": "Oliver Hart (economist)", "Murat Sertel": "Murat R. Sertel", "Ahmed Midhat Efendi": "Ahmet Mithat Efendi", "Şebnem Kalemli-Özcan": "Şebnem Kalemli-Özcan",
          "Robert Lucas": "Robert Lucas Jr.", "John Nash": "John Forbes Nash Jr.", "A. W. Phillips": "Bill Phillips (economist)",
          "Lawrence Klein": "Lawrence Klein", "Frank Knight": "Frank Knight", "Michael Spence": "Michael Spence",
          "Robert Solow": "Robert Solow", "David Card": "David Card", "Edward Prescott": "Edward C. Prescott",
          "Robert Engle": "Robert F. Engle", "Mehmed Cavid Bey": "Mehmed Cavid Bey"}
adlar = [BASLIK.get(k["ad"], k["ad"]) for k in kisiler]
en, tr = sayfadan("en", adlar), sayfadan("tr", adlar)
aday = [[x for x in dict.fromkeys((en.get(a), tr.get(a))) if x] for a in adlar]
hepsi = sorted({i for a in aday for i in a})
varlik = {}
for i in range(0, len(hepsi), 50):
    varlik.update(getir(action="wbgetentities", ids="|".join(hepsi[i:i + 50]), props="claims")["entities"])

tamam = 0
for k, a in zip(kisiler, aday):
    insan = [varlik[i] for i in a if any(x["mainsnak"].get("datavalue", {}).get("value", {}).get("id") == "Q5"
             for x in varlik[i].get("claims", {}).get("P31", []))]
    if not insan: print("BULUNAMADI", k["ad"]); continue
    v = next((x for x in insan if k["d"] in yillar(x, "P569")), insan[0])
    d, o, n = yillar(v, "P569"), yillar(v, "P570"), nobel(v)
    fark = []
    if k["d"] not in d: fark.append(f"doğum bizde {k['d']}, orada {d or '-'}")
    if (k["o"] or None) not in (o or {None}): fark.append(f"ölüm bizde {k['o']}, orada {o or '-'}")
    if k.get("nobel") != n: fark.append(f"nobel bizde {k.get('nobel')}, orada {n}")
    if fark: print("FARK", k["ad"], v["id"], "|", "; ".join(fark))
    else: tamam += 1
print(f"{tamam}/{len(kisiler)} kişi birebir uyuyor")
