setEstado(produce((s) => {
  s.subtotal = calcular(s.lineas);
  s.impuesto = s.subtotal * 0.21; // ve el subtotal recien fijado
  s.total = s.subtotal + s.impuesto;
}));
