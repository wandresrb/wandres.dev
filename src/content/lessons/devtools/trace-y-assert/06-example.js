function calcularTotal(lineas) {
  console.assert(Array.isArray(lineas), 'lineas deberia ser un array, es', typeof lineas);
  const total = lineas.reduce((s, l) => s + l.precio * l.cantidad, 0);
  console.assert(total >= 0, 'total negativo', { total, lineas });
  return total;
}
