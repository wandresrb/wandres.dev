// Traza solo los cambios de clase de este nodo, con la pila de quien los hizo
new MutationObserver(mutaciones => {
  for (const m of mutaciones) {
    if (m.attributeName === 'class') {
      console.groupCollapsed('class:', m.oldValue, '->', m.target.className);
      console.trace();
      console.groupEnd();
    }
  }
}).observe($0, { attributes: true, attributeOldValue: true });
