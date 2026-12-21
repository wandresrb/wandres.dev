export function listaVirtual({ contenedor, total, altoFila, margen = 4, render }) {
  // El contenedor tiene que ser el bloque contenedor de las filas.
  if (getComputedStyle(contenedor).position === 'static') {
    contenedor.style.position = 'relative';
  }
  contenedor.style.overflowY = 'auto';

  // 1. El espaciador da altura total y por tanto barra de scroll.
  const espaciador = document.createElement('div');
  espaciador.setAttribute('aria-hidden', 'true');
  espaciador.style.cssText = 'width:1px;pointer-events:none';
  espaciador.style.height = total * altoFila + 'px';
  contenedor.appendChild(espaciador);

  const montadas = new Map();  // indice -> elemento
  const reserva = [];          // nodos libres para reutilizar
  let rango = { inicio: 0, fin: -1 };
  let programado = false;

  function calcularRango() {
    // Estas dos lecturas fuerzan layout. Es una vez por fotograma y
    // es inevitable: la posicion de scroll solo la sabe el motor.
    const arriba = contenedor.scrollTop;
    const alto = contenedor.clientHeight;
    const primera = Math.floor(arriba / altoFila);
    const cuantas = Math.ceil(alto / altoFila);
    return {
      inicio: Math.max(0, primera - margen),
      fin: Math.min(total - 1, primera + cuantas + margen),
    };
  }

  function crearFila() {
    const fila = document.createElement('div');
    fila.className = 'fila-virtual';
    fila.style.cssText =
      'position:absolute;left:0;right:0;height:' + altoFila + 'px';
    return fila;
  }

  function pintar() {
    programado = false;
    const r = calcularRango();
    if (r.inicio === rango.inicio && r.fin === rango.fin) return;

    // Desmontar lo que salio del rango y guardarlo para reutilizar.
    for (const [i, nodo] of montadas) {
      if (i < r.inicio || i > r.fin) {
        montadas.delete(i);
        nodo.remove();
        reserva.push(nodo);
      }
    }

    // Montar lo que entro, reutilizando nodos cuando se pueda.
    const frag = document.createDocumentFragment();
    for (let i = r.inicio; i <= r.fin; i++) {
      if (montadas.has(i)) continue;
      const nodo = reserva.pop() || crearFila();
      nodo.style.top = i * altoFila + 'px';
      nodo.setAttribute('aria-posinset', String(i + 1));
      nodo.setAttribute('aria-setsize', String(total));
      render(nodo, i);
      montadas.set(i, nodo);
      frag.appendChild(nodo);
    }
    if (frag.childNodes.length) contenedor.appendChild(frag);
    rango = r;
  }

  function programar() {
    if (programado) return;
    programado = true;
    requestAnimationFrame(pintar);
  }

  // passive: le dice al navegador que no vamos a llamar a
  // preventDefault, asi no tiene que esperar a nuestro handler
  // para empezar a desplazar.
  contenedor.addEventListener('scroll', programar, { passive: true });
  const ro = new ResizeObserver(programar);
  ro.observe(contenedor);
  pintar();

  return {
    refrescar: programar,
    cambiarTotal(nuevoTotal) {
      total = nuevoTotal;
      espaciador.style.height = total * altoFila + 'px';
      rango = { inicio: 0, fin: -1 };
      for (const [, nodo] of montadas) nodo.remove();
      montadas.clear();
      programar();
    },
    irA(indice) {
      contenedor.scrollTop = indice * altoFila;
      programar();
    },
    destruir() {
      contenedor.removeEventListener('scroll', programar);
      ro.disconnect();
      for (const [, nodo] of montadas) nodo.remove();
      montadas.clear();
      reserva.length = 0;
      espaciador.remove();
    },
  };
}
