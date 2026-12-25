# Yayından önce çalıştır: index.html'deki dosya adreslerine içeriğin özetini yazar (?v=...), _headers'daki betik özetini tazeler.
# Böylece tarayıcı değişen dosyanın eski kopyasını kullanmaz.
import base64, hashlib, pathlib, re
kok = pathlib.Path(__file__).resolve().parent.parent
sayfa = kok / "index.html"
h = sayfa.read_text(encoding="utf-8")
ozet = lambda ad: hashlib.md5((kok / ad).read_bytes()).hexdigest()[:8]
h = re.sub(r'(src|href)="([\w-]+\.(?:js|css))(?:\?v=\w+)?"', lambda m: f'{m[1]}="{m[2]}?v={ozet(m[2])}"', h)
h = re.sub(r'onizleme\.png(\?v=\w+)?"', f'onizleme.png?v={ozet("onizleme.png")}"', h)
sayfa.write_text(h, encoding="utf-8", newline="\n")
betik = re.search(r"<script>(.*?)</script>", h, re.S)[1]
sha = base64.b64encode(hashlib.sha256(betik.encode()).digest()).decode()
b = kok / "_headers"
b.write_text(re.sub(r"'sha256-[^']*'", f"'sha256-{sha}'", b.read_text(encoding="utf-8")), encoding="utf-8", newline="\n")
print("tamam")
