// Cuanto hay y cuanto queda, en los tres mecanismos con cuota dinamica
const { usage, quota } = await navigator.storage.estimate();
console.log(usage, quota); // bytes usados y presupuesto concedido al origen

// Salir de best-effort: el navegador decide, no tu
const persistido = await navigator.storage.persist();
if (!persistido) {
  // sigues siendo desalojable bajo presion de disco: diséñalo asi
}
