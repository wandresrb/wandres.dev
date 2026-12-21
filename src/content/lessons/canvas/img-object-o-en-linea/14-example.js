let contador = 0;

function insertarSvg(contenedor, marcado) {
  const sufijo = '-i' + (++contador);
  const doc = new DOMParser().parseFromString(marcado, 'image/svg+xml');
  const raiz = doc.documentElement;
  // Renombrar los id y las referencias url(#...) y href="#..."
  raiz.querySelectorAll('[id]').forEach(el => {
    const viejo = el.id;
    const nuevo = viejo + sufijo;
    el.id = nuevo;
    raiz.querySelectorAll('*').forEach(otro => {
      for (const atributo of otro.attributes) {
        if (atributo.value.includes('#' + viejo)) {
          atributo.value = atributo.value.replaceAll('#' + viejo, '#' + nuevo);
        }
      }
    });
  });
  contenedor.appendChild(document.importNode(raiz, true));
}
