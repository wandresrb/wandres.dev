// Detector aproximado de nodos separados retenidos por codigo propio
(() => {
  // Estrategia: recorrer objetos globales y estructuras conocidas buscando
  // nodos que no esten conectados al documento.
  const separados = [];
  const vistos = new WeakSet();

  const esNodo = v => v instanceof Node;
  const explorar = (valor, ruta, profundidad = 0) => {
    if (profundidad > 6 || valor === null || typeof valor !== 'object') return;
    if (vistos.has(valor)) return;
    vistos.add(valor);

    if (esNodo(valor)) {
      if (!valor.isConnected && valor.nodeType === 1) {
        separados.push({
          ruta,
          etiqueta: valor.tagName.toLowerCase(),
          descendientes: valor.querySelectorAll('*').length,
          texto: (valor.textContent || '').slice(0, 40)
        });
      }
      return;
    }

    if (Array.isArray(valor)) {
      valor.slice(0, 200).forEach((v, i) => explorar(v, ruta + '[' + i + ']', profundidad + 1));
      return;
    }
    if (valor instanceof Map) {
      let i = 0;
      for (const [k, v] of valor) { if (i++ > 200) break; explorar(v, ruta + '.get(...)', profundidad + 1); }
      return;
    }
    if (valor instanceof Set) {
      let i = 0;
      for (const v of valor) { if (i++ > 200) break; explorar(v, ruta + '.(set)', profundidad + 1); }
      return;
    }
    for (const clave of Object.keys(valor).slice(0, 60)) {
      let v; try { v = valor[clave]; } catch { continue; }
      explorar(v, ruta + '.' + clave, profundidad + 1);
    }
  };

  for (const clave of Object.keys(window)) {
    let v; try { v = window[clave]; } catch { continue; }
    if (v && typeof v === 'object') explorar(v, 'window.' + clave, 0);
  }

  if (!separados.length) console.log('No se han encontrado nodos separados en el ambito global explorado.');
  else {
    console.warn('Nodos separados alcanzables desde el ambito global:');
    console.table(separados.sort((a, b) => b.descendientes - a.descendientes).slice(0, 25));
  }
})();
