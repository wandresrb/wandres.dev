// Aproximacion a la cobertura de CSS: reglas cuyo selector no casa con nada ahora
(() => {
  const resultados = [];
  let totales = 0, sinCoincidencia = 0;

  for (const hoja of document.styleSheets) {
    let reglas;
    try { reglas = hoja.cssRules; }
    catch { resultados.push({ hoja: hoja.href, nota: 'inaccesible por origen cruzado' }); continue; }

    const recorrer = (lista, contexto = '') => {
      for (const r of lista) {
        if (r.cssRules) { recorrer(r.cssRules, contexto + (r.conditionText || r.name || '') + ' '); continue; }
        if (!r.selectorText) continue;
        totales++;
        let casa = false;
        try { casa = document.querySelector(r.selectorText) !== null; }
        catch { casa = true; }   // selectores con pseudo-elementos no se pueden consultar
        if (!casa) {
          sinCoincidencia++;
          resultados.push({
            hoja: (hoja.href || 'en linea').split('/').pop(),
            contexto: contexto.trim().slice(0, 30),
            selector: r.selectorText.slice(0, 70),
            declaraciones: r.style.length
          });
        }
      }
    };
    recorrer(reglas);
  }

  console.log('Reglas examinadas:', totales, '| Sin coincidencia ahora mismo:', sinCoincidencia);
  console.table(resultados.slice(0, 60));
  console.warn('OJO: "sin coincidencia ahora" no es "no usada". Estados, otras rutas y');
  console.warn('otros tamanos de ventana pueden hacer que casen. Esto es una pista, no un veredicto.');
})();
