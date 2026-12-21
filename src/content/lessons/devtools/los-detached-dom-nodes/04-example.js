// Un componente con una unica señal de cancelacion para todas sus limpiezas
function crearComponente(contenedor, datos) {
  const control = new AbortController();
  const { signal } = control;

  const raiz = document.createElement('section');
  raiz.innerHTML = '<button data-accion="cerrar">Cerrar</button><ul></ul>';
  contenedor.append(raiz);

  const lista = raiz.querySelector('ul');
  for (const d of datos) {
    const li = document.createElement('li');
    li.textContent = String(d);
    lista.append(li);
  }

  // 1. Escuchas: la señal los quita todos de golpe al abortar
  raiz.addEventListener('click', alPulsar, { signal });
  document.addEventListener('keydown', alTeclado, { signal });
  window.addEventListener('resize', alRedimensionar, { signal });

  // 2. Observadores: se desconectan al abortar
  const observador = new ResizeObserver(() => { /* ... */ });
  observador.observe(raiz);
  signal.addEventListener('abort', () => observador.disconnect(), { once: true });

  // 3. Temporizadores: se cancelan al abortar
  const intervalo = setInterval(() => { /* ... */ }, 1000);
  signal.addEventListener('abort', () => clearInterval(intervalo), { once: true });

  // 4. Peticiones en vuelo: se abortan con la misma señal
  fetch('/api/datos', { signal }).catch(e => {
    if (e.name !== 'AbortError') console.error(e);
  });

  function alPulsar(e) { if (e.target.dataset.accion === 'cerrar') destruir(); }
  function alTeclado(e) { if (e.key === 'Escape') destruir(); }
  function alRedimensionar() { /* ... */ }

  function destruir() {
    control.abort();     // una sola llamada deshace las cuatro categorias
    raiz.remove();       // y el nodo sale del documento
  }

  return { destruir, raiz };
}

// Ejemplo ejecutable
const comp = crearComponente(document.body, ['uno', 'dos', 'tres']);
setTimeout(() => comp.destruir(), 3000);
