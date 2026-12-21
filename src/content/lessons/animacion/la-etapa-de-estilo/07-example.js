// Coste de un recalculo de estilo forzado, aislado de layout.
function costeEstilo(accion, repeticiones = 200) {
  accion();
  getComputedStyle(document.body).color;   // vacia la cola pendiente

  const t0 = performance.now();
  for (let i = 0; i < repeticiones; i++) {
    accion();
    getComputedStyle(document.body).color; // fuerza estilo, no layout
  }
  return (performance.now() - t0) / repeticiones;
}

const enRaiz = costeEstilo(() => {
  document.documentElement.style.setProperty('--x', String(Math.random()));
});

const enHoja = costeEstilo(() => {
  document.querySelector('.tarjeta').style.setProperty('--x', String(Math.random()));
});

console.log({ enRaiz, enHoja });
