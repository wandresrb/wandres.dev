// Encuentra referencias inseguras en el documento y en las hojas de estilo
(() => {
  const inseguras = [];
  const atributos = ['src', 'href', 'action', 'data', 'poster', 'formaction'];

  for (const el of document.querySelectorAll('*')) {
    for (const attr of atributos) {
      const v = el.getAttribute?.(attr);
      if (v && v.toLowerCase().startsWith('http://')) {
        inseguras.push({ tipo: el.tagName.toLowerCase(), atributo: attr, url: v.slice(0, 70), nodo: el });
      }
    }
    const bg = el.style?.backgroundImage;
    if (bg && bg.includes('http://')) {
      inseguras.push({ tipo: el.tagName.toLowerCase(), atributo: 'style', url: bg.slice(0, 70), nodo: el });
    }
  }

  for (const hoja of document.styleSheets) {
    let reglas;
    try { reglas = hoja.cssRules; } catch { continue; }
    for (const r of reglas) {
      if (r.cssText && r.cssText.includes('http://')) {
        inseguras.push({ tipo: 'css', atributo: hoja.href || 'inline', url: r.cssText.slice(0, 70), nodo: null });
      }
    }
  }

  if (!inseguras.length) console.log('Sin referencias inseguras en el documento.');
  else console.table(inseguras);

  // Los recursos ya cargados dicen la verdad definitiva
  const cargados = performance.getEntriesByType('resource')
    .filter(e => e.name.startsWith('http://'))
    .map(e => ({ recurso: e.name.slice(0, 70), tipo: e.initiatorType }));
  if (cargados.length) { console.warn('Recursos cargados por conexion insegura:'); console.table(cargados); }
})();
