// A partir de la sexta iteracion, cada vuelta cuesta al menos 4 ms de espera
function procesarConTimeout(items, i = 0) {
  if (i >= items.length) return;
  procesar(items[i]);
  setTimeout(() => procesarConTimeout(items, i + 1), 0);
}
