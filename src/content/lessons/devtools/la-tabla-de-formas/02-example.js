// Comprobaciones rapidas que descartan o confirman las hipotesis mas comunes
(() => {
  const r = {};

  // Volumen de DOM: descarta o confirma coste estructural
  r.elementos = document.querySelectorAll('*').length;
  r.reglasCSS = [...document.styleSheets].reduce((s, h) => {
    try { return s + h.cssRules.length; } catch { return s; } }, 0);

  // Peso y numero de scripts, y cuanto es de terceros
  const recursos = performance.getEntriesByType('resource');
  const scripts = recursos.filter(e => e.initiatorType === 'script');
  const propios = scripts.filter(e => new URL(e.name).origin === location.origin);
  r.scripts = scripts.length;
  r.scriptsDeTerceros = scripts.length - propios.length;
  r.kbScripts = Math.round(scripts.reduce((s, e) => s + (e.encodedBodySize || 0), 0) / 1024);
  r.kbTerceros = Math.round(scripts.filter(e => new URL(e.name).origin !== location.origin)
    .reduce((s, e) => s + (e.encodedBodySize || 0), 0) / 1024);

  // Temporizadores activos: delata la periodicidad
  let contadorIntervalos = 0;
  const originalSetInterval = window.setInterval;
  window.setInterval = function (...args) { contadorIntervalos++; return originalSetInterval.apply(this, args); };
  setTimeout(() => {
    console.log('Intervalos creados desde que se cargo este snippet:', contadorIntervalos);
    window.setInterval = originalSetInterval;
  }, 10000);

  // Capas de composicion: aproximacion por propiedades que las provocan
  const promotores = [...document.querySelectorAll('*')].filter(el => {
    const s = getComputedStyle(el);
    return s.willChange !== 'auto' || s.transform !== 'none' ||
           s.filter !== 'none' || s.position === 'fixed';
  });
  r.candidatosACapa = promotores.length;

  console.table([r]);
  if (r.elementos > 5000) console.warn('Arbol grande: sospecha de coste de estilo y disposicion.');
  if (r.kbTerceros > r.kbScripts / 2) console.warn('Mas de la mitad del JavaScript es de terceros.');
  if (r.candidatosACapa > 60) console.warn('Muchos candidatos a capa: revisa el compositor.');
})();
