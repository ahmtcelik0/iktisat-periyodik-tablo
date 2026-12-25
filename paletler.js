"use strict";
// Poster paletleri. renk sırası veri.js'deki ALANLAR ile aynıdır. Hem indirme penceresi hem araclar/afis.py buradan okur.
const PALETLER = {
  klasik: { ad: "Klasik", renk: ["#ee6a64", "#d9912f", "#b5de7c", "#4196d8", "#fce25c", "#c2a0fb", "#fcc0dc", "#3dbb9e"], yazi: "#10243e",
    acik: { zemin: "#d5e3ea", murekkep: "#10243e" }, koyu: { zemin: "#0e1a2b", murekkep: "#e6eef4" } },
  pastel: { ad: "Pastel", renk: ["#f4a59e", "#e3b377", "#cfe8ac", "#7db3e8", "#fbeca6", "#d9c8fb", "#fbd5e6", "#86d2bf"], yazi: "#2c2f45",
    acik: { zemin: "#fbf8f6", murekkep: "#2c2f45" }, koyu: { zemin: "#262a40", murekkep: "#f1eef5" } },
  toprak: { ad: "Toprak", renk: ["#d8704f", "#bd8a2c", "#b3bd66", "#5f97b3", "#efcf74", "#c3add4", "#ecbda6", "#5b9c86"], yazi: "#24190f",
    acik: { zemin: "#efe4cd", murekkep: "#33241a" }, koyu: { zemin: "#271d17", murekkep: "#f0e4d0" } },
  canli: { ad: "Canlı", renk: ["#ff5f57", "#ff9a1f", "#a6e34b", "#2b95f5", "#ffe433", "#cbaaff", "#ffa6d8", "#12cda2"], yazi: "#0c0c14",
    acik: { zemin: "#ffffff", murekkep: "#0c0c14" }, koyu: { zemin: "#08080c", murekkep: "#ffffff" } },
  // Kutuların içi boş, yalnızca çerçevesi ve simgesi renkli: evde basarken az mürekkep gider.
  cizgi: { ad: "Çizgi", cizgi: true,
    acik: { zemin: "#ffffff", murekkep: "#1c2430", renk: ["#c9302b", "#7a4200", "#4a8010", "#1668b3", "#8a7200", "#6f42c9", "#c2347f", "#08796a"] },
    koyu: { zemin: "#12161d", murekkep: "#eef1f5", renk: ["#ff7f78", "#e8a045", "#b9e283", "#4aa3ee", "#fbe469", "#d2b8ff", "#fcc3de", "#4fcfb1"] } },
};
