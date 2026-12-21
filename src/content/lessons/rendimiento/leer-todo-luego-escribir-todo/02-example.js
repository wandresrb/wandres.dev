// Antes: N layouts.
for (const caja of cajas) {
  caja.style.width = caja.parentElement.offsetWidth / 2 + 'px';
}

// Despues: 1 layout.
const anchos = cajas.map((c) => c.parentElement.offsetWidth);
cajas.forEach((c, i) => (c.style.width = anchos[i] / 2 + 'px'));
