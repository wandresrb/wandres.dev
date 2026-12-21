// Acumulador de selectores que han casado alguna vez, persistido entre rutas
(() => {
  const CLAVE = '__cobertura_css_acumulada';
  const cargar = () => new Set(JSON.parse(sessionStorage.getItem(CLAVE) || '[]'));
  const guardar = (conjunto) => sessionStorage.setItem(CLAVE, JSON.stringify([...conjunto]));

  const recorrerReglas = (lista, visita) => {
    for (const r of lista) {
      if (r.cssRules) { recorrerReglas(r.cssRules, visita); continue; }
      if (r.selectorText) visita(r);
    }
  };

  window.muestrear = () => {
    const usados = cargar();
    let nuevos = 0;
    for (const hoja of document.styleSheets) {
      let reglas; try { reglas = hoja.cssRules; } catch { continue; }
      recorrerReglas(reglas, (r) => {
        let casa = false;
        try { casa = document.querySelector(r.selectorText) !== null; }
        catch { casa = true; }
        if (casa && !usados.has(r.selectorText)) { usados.add(r.selectorText); nuevos++; }
      });
    }
    guardar(usados);
    console.log('Muestra tomada en', location.pathname, '| selectores nuevos:', nuevos,
      '| acumulados:', usados.size);
    return usados.size;
  };

  window.informeCobertura = () => {
    const usados = cargar();
    const nuncaUsados = [];
    let total = 0;
    for (const hoja of document.styleSheets) {
      let reglas; try { reglas = hoja.cssRules; } catch { continue; }
      recorrerReglas(reglas, (r) => {
        total++;
        if (!usados.has(r.selectorText)) {
          nuncaUsados.push({
            hoja: (hoja.href || 'en linea').split('/').pop(),
            selector: r.selectorText.slice(0, 70),
            declaraciones: r.style.length
          });
        }
      });
    }
    console.log('Reglas totales:', total, '| casaron alguna vez:', usados.size,
      '| nunca:', nuncaUsados.length);
    console.table(nuncaUsados.slice(0, 80));
    console.warn('Sigue sin ser una lista de borrado: faltan estados y otros tamanos.');
    return nuncaUsados;
  };

  window.reiniciarCobertura = () => { sessionStorage.removeItem(CLAVE); console.log('Acumulador vaciado.'); };
  console.log('Usa muestrear() en cada ruta y estado. Luego informeCobertura().');
})();
