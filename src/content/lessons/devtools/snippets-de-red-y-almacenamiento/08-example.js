// Observa las mutaciones de un subarbol, con resumen por tipo
((raiz = document.body) => {
  const CLAVE = '__mut';
  if (globalThis[CLAVE]) { globalThis[CLAVE](); delete globalThis[CLAVE]; return; }

  const cuenta = { hijos: 0, atributos: 0, texto: 0 };
  const porAtributo = {};
  const obs = new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === 'childList') cuenta.hijos += m.addedNodes.length + m.removedNodes.length;
      else if (m.type === 'attributes') { cuenta.atributos++; porAtributo[m.attributeName] = (porAtributo[m.attributeName] || 0) + 1; }
      else cuenta.texto++;
    }
  });
  obs.observe(raiz, { childList: true, subtree: true, attributes: true, characterData: true, attributeOldValue: true });

  const id = setInterval(() => {
    if (cuenta.hijos + cuenta.atributos + cuenta.texto === 0) return;
    console.log('mutaciones en el ultimo segundo:', { ...cuenta }, porAtributo);
    cuenta.hijos = cuenta.atributos = cuenta.texto = 0;
  }, 1000);

  globalThis[CLAVE] = () => { obs.disconnect(); clearInterval(id); };
  console.log('observando mutaciones de', raiz, '; vuelve a ejecutar para parar');
})($0 || document.body);
