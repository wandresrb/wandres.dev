const porTipo = { script: { t: 0, d: 0 }, img: { t: 0, d: 0 } };
for (const r of performance.getEntriesByType('resource')) {
  const k = r.initiatorType === 'script' ? 'script'
          : (r.initiatorType === 'img' || /\.(avif|webp|jpe?g|png)$/.test(r.name)) ? 'img'
          : null;
  if (!k) continue;
  porTipo[k].t += r.transferSize;
  porTipo[k].d += r.decodedBodySize;
}
console.table({
  script: { transferido_KB: (porTipo.script.t / 1024) | 0, procesado_KB: (porTipo.script.d / 1024) | 0 },
  imagen: { transferido_KB: (porTipo.img.t / 1024) | 0, procesado_KB: (porTipo.img.d / 1024) | 0 },
});
