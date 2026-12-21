import { hydrateRoot, createRoot } from 'react-dom/client';
import { useLayoutEffect } from 'react';

function MarcaFin({ etiqueta }) {
  useLayoutEffect(() => {
    performance.mark(etiqueta + ':fin');
    performance.measure(etiqueta, etiqueta + ':inicio', etiqueta + ':fin');
    const m = performance.getEntriesByName(etiqueta).at(-1);
    console.log(etiqueta, m.duration.toFixed(1) + ' ms');
  }, []);
  return null;
}

// Version A: hidratar el HTML que mando el servidor.
performance.mark('hidratar:inicio');
hydrateRoot(
  document.getElementById('raiz'),
  <>
    <App datos={datos} />
    <MarcaFin etiqueta="hidratar" />
  </>
);

// Version B: renderizar el mismo arbol desde cero en un contenedor vacio.
// Ejecutar en una carga aparte, no en la misma.
const vacio = document.createElement('div');
document.body.appendChild(vacio);
performance.mark('render:inicio');
createRoot(vacio).render(
  <>
    <App datos={datos} />
    <MarcaFin etiqueta="render" />
  </>
);
