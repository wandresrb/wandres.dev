// Radiografia estructural del documento
(() => {
  const todos = document.querySelectorAll('*');
  let maxProf = 0, nodoMasProfundo = null, maxHijos = 0, padreMasAncho = null;
  const porEtiqueta = {};

  for (const el of todos) {
    porEtiqueta[el.tagName] = (porEtiqueta[el.tagName] || 0) + 1;
    let p = 0;
    for (let n = el; n.parentElement; n = n.parentElement) p++;
    if (p > maxProf) { maxProf = p; nodoMasProfundo = el; }
    if (el.children.length > maxHijos) { maxHijos = el.children.length; padreMasAncho = el; }
  }

  console.table([{
    elementos: todos.length,
    nodosTotales: document.getElementsByTagName('*').length,
    profundidadMaxima: maxProf,
    maxHijosDeUnPadre: maxHijos,
    hojasDeEstilo: document.styleSheets.length,
    reglasCSS: [...document.styleSheets].reduce((s, h) => { try { return s + h.cssRules.length; } catch { return s; } }, 0),
    scripts: document.scripts.length,
    imagenes: document.images.length,
    iframes: document.querySelectorAll('iframe').length
  }]);

  console.log('nodo mas profundo:', nodoMasProfundo);
  console.log('padre con mas hijos:', padreMasAncho);
  console.table(Object.entries(porEtiqueta).sort((a, b) => b[1] - a[1]).slice(0, 12)
    .map(([etiqueta, n]) => ({ etiqueta: etiqueta.toLowerCase(), cuantos: n })));
})();
