function vaciar(cola) {
  let vueltas = 0;
  for (const efecto of cola) {
    if (++vueltas > 10000) {
      cola.clear();
      throw new Error('bucle infinito de actualizaciones: un efecto escribe lo que lee');
    }
    cola.delete(efecto);
    if (efecto.estado !== LIMPIO) actualizar(efecto);
  }
}
