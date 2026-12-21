// Inventario de elementos que probablemente tengan capa propia
(() => {
  const razones = [];
  for (const el of document.querySelectorAll('*')) {
    const s = getComputedStyle(el);
    const motivos = [];
    if (s.willChange !== 'auto') motivos.push('will-change: ' + s.willChange);
    if (s.transform !== 'none' && /matrix3d|translate3d|translateZ/.test(s.transform))
      motivos.push('transformacion 3D');
    if (s.position === 'fixed' || s.position === 'sticky') motivos.push(s.position);
    if (s.filter !== 'none') motivos.push('filtro');
    if (s.backdropFilter && s.backdropFilter !== 'none') motivos.push('filtro de fondo');
    if (s.mixBlendMode !== 'normal') motivos.push('mezcla');
    if (el.tagName === 'VIDEO' || el.tagName === 'CANVAS') motivos.push(el.tagName.toLowerCase());
    if (!motivos.length) continue;
    const r = el.getBoundingClientRect();
    const dpr = devicePixelRatio || 1;
    razones.push({
      elemento: el.tagName.toLowerCase() + (el.id ? '#' + el.id : ''),
      motivos: motivos.join(', '),
      anchoCSS: Math.round(r.width),
      altoCSS: Math.round(r.height),
      mbAproxGPU: +((r.width * dpr) * (r.height * dpr) * 4 / 1048576).toFixed(2)
    });
  }
  razones.sort((a, b) => b.mbAproxGPU - a.mbAproxGPU);
  console.table(razones.slice(0, 30));
  console.log('Candidatos a capa:', razones.length,
    '| MB aproximados totales:', razones.reduce((s, r) => s + r.mbAproxGPU, 0).toFixed(1));
})();
