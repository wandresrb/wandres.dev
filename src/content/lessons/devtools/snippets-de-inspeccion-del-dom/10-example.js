// Busca texto en todo el arbol plano, atravesando shadow DOM abiertos
((texto) => {
  const encontrados = [];
  const recorrer = raiz => {
    const it = document.createTreeWalker(raiz, NodeFilter.SHOW_ELEMENT);
    let n = it.currentNode;
    while (n) {
      if (n.shadowRoot) recorrer(n.shadowRoot);
      const propio = [...n.childNodes].filter(c => c.nodeType === 3).map(c => c.nodeValue).join('');
      if (propio.toLowerCase().includes(texto.toLowerCase())) encontrados.push(n);
      n = it.nextNode();
    }
  };
  recorrer(document);
  console.log(`"${texto}":`, encontrados.length, 'coincidencias');
  encontrados.forEach(e => console.log(e));
  return encontrados;
})('guardar');
