// Punto intermedio: optimista pero con el control bloqueado hasta confirmar
async function guardar(nuevo: Valor) {
  setGuardando(true); // bloquea el boton: evita el doble envio
  setValor(nuevo);    // pinta ya, sin esperar a la red
  try {
    await api.guardar(nuevo);
  } finally {
    setGuardando(false); // libera al confirmar o al fallar
  }
}
