# İktisadın Periyodik Tablosu

162 iktisatçı tek tabloda: her satır bir dönem, her renk bir alan. Kutuya basınca kişinin ne savunduğu, eseri ve ödülleri açılır.
Canlı: https://iktisat-periyodik-tablo.celik.dev

- `veri.js`: kişiler, dönemler, ödüller. `ek.js`: bağlantılar ve görsel künyeleri. `nobel.js`: Nobel'i paylaşanlar.
- Önizleme: `python araclar/sunucu.py`
- Denetim: `node araclar/sayim.js` (satırlar dolu mu), `python araclar/dogrula.py` (yıllar, Wikidata)
- Her ekimde: `python araclar/nobel.py`
- Yayın: `python araclar/surum.py`, sonra `npx wrangler deploy`

## Görseller

Her fotoğrafın sahibi, lisansı ve kaynağı `ek.js` içinde yazar ve sitedeki kartta görünür. `yerel: true` ile işaretli 23 fotoğrafın serbest lisansı yoktur; bu fotoğraflar ve Nobel madalyası görseli canlı sitede vardır ama depoda yoktur.
