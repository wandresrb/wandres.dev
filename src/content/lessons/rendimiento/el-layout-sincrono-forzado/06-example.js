function crearFilas(n) {
  const cont = document.createElement('div');
  cont.style.cssText = 'width:600px;font:14px/1.4 system-ui';
  for (let i = 0; i < n; i++) {
    const d = document.createElement('div');
    d.textContent = 'fila numero ' + i + ' con texto suficiente para envolver';
    d.style.cssText = 'padding:4px;border-bottom:1px solid #ccc';
    cont.appendChild(d);
  }
  document.body.appendChild(cont);
  return Array.from(cont.children);
}

function cronometrar(nombre, fn) {
  // Layout limpio antes de empezar, para no medir suciedad ajena.
  document.body.offsetHeight;
  const t0 = performance.now();
  fn();
  document.body.offsetHeight; // fuerza el layout final pendiente
  const t1 = performance.now();
  console.log(nombre, (t1 - t0).toFixed(1) + ' ms');
}

const filas = crearFilas(500);

cronometrar('intercalado', () => {
  for (const f of filas) f.style.height = f.offsetHeight * 2 + 'px';
});

// Devolver al estado inicial para que la segunda medida sea comparable.
filas.forEach((f) => (f.style.height = ''));

cronometrar('dos fases', () => {
  const altos = filas.map((f) => f.offsetHeight);
  filas.forEach((f, i) => (f.style.height = altos[i] * 2 + 'px'));
});
