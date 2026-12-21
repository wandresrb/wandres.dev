// Isla emisora
document.dispatchEvent(
  new CustomEvent('carrito:cambio', { detail: { unidades: 3 } })
);

// Isla receptora
document.addEventListener('carrito:cambio', (e) => {
  pintarContador(e.detail.unidades);
}, { signal });
