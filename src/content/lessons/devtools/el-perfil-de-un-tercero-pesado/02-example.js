// Coste por dominio: bytes, peticiones y tiempo de fotograma atribuido
(() => {
  const propio = location.origin;
  const porDominio = {};
  const anota = (dominio, campo, valor) => {
    porDominio[dominio] = porDominio[dominio] ||
      { dominio, peticiones: 0, kb: 0, msRed: 0, msHilo: 0, scripts: 0 };
    porDominio[dominio][campo] += valor;
  };

  for (const e of performance.getEntriesByType('resource')) {
    let o; try { o = new URL(e.name).origin; } catch { continue; }
    anota(o, 'peticiones', 1);
    anota(o, 'kb', (e.encodedBodySize || 0) / 1024);
    anota(o, 'msRed', e.duration);
    if (e.initiatorType === 'script') anota(o, 'scripts', 1);
  }

  // Atribucion de tiempo de hilo principal via fotogramas largos
  if (PerformanceObserver.supportedEntryTypes?.includes('long-animation-frame')) {
    const obs = new PerformanceObserver(l => {
      for (const f of l.getEntries()) for (const s of f.scripts) {
        let o; try { o = new URL(s.sourceURL || location.href).origin; } catch { continue; }
        anota(o, 'msHilo', s.duration);
      }
    });
    obs.observe({ type: 'long-animation-frame', buffered: true });
  }

  window.costeTerceros = () => {
    const filas = Object.values(porDominio)
      .map(d => ({
        dominio: d.dominio === propio ? '(propio) ' + d.dominio : d.dominio,
        peticiones: d.peticiones,
        kb: Math.round(d.kb),
        msRed: Math.round(d.msRed),
        msHilo: Math.round(d.msHilo),
        scripts: d.scripts
      }))
      .sort((a, b) => (b.msHilo - a.msHilo) || (b.kb - a.kb));
    console.table(filas);
    const terceros = filas.filter(f => !f.dominio.startsWith('(propio)'));
    console.log('Dominios de terceros:', terceros.length,
      '| KB de terceros:', terceros.reduce((s, f) => s + f.kb, 0),
      '| ms de hilo de terceros:', terceros.reduce((s, f) => s + f.msHilo, 0));
    return filas;
  };

  console.log('Usa la pagina unos segundos y ejecuta costeTerceros()');
})();
