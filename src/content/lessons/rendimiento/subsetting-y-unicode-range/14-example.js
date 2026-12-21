function fueraDelSubconjunto(rangos) {
const fuera = new Map();
const paseante = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
for (let n = paseante.nextNode(); n; n = paseante.nextNode()) {
    for (const ch of n.nodeValue) {
      const cp = ch.codePointAt(0);
      if (cp < 0x20) continue;
      if (!rangos.some(([a, b]) => cp >= a && cp <= b)) {
        fuera.set(ch, (fuera.get(ch) ?? 0) + 1);
      }
    }
}
return [...fuera].sort((a, b) => b[1] - a[1]);
}

const LATIN = [[0x20, 0xFF], [0x131, 0x131], [0x152, 0x153], [0x2000, 0x206F], [0x20AC, 0x20AC], [0x2122, 0x2122]];
const faltan = fueraDelSubconjunto(LATIN);
if (faltan.length) navigator.sendBeacon('/rum-glifos', JSON.stringify(faltan.slice(0, 20)));
