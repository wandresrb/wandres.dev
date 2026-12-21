// Trocea un trabajo largo cediendo el control cuando toca
async function procesarPorLotes(elementos, trabajo, presupuestoMs = 5) {
  const ceder = () => (
    globalThis.scheduler?.yield?.() ??
    new Promise(r => setTimeout(r, 0))
  );

  let inicioLote = performance.now();
  for (let i = 0; i < elementos.length; i++) {
    trabajo(elementos[i], i);
    if (performance.now() - inicioLote >= presupuestoMs) {
      await ceder();
      inicioLote = performance.now();
    }
  }
}

// Ejemplo ejecutable: mil nodos sin congelar nada
const contenedor = document.createElement('div');
document.body.append(contenedor);
await procesarPorLotes([...Array(1000).keys()], i => {
  const p = document.createElement('p');
  p.textContent = 'Fila numero ' + i;
  contenedor.append(p);
});
console.log('Mil filas insertadas sin bloquear el hilo.');
