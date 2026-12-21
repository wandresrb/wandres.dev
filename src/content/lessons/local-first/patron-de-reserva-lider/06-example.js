// Vallado por epocas: rechazar sin discutir lo que llega de un mando caducado
function atender(peticion) {
  if (peticion.epoca < epocaActual) {
    return { error: 'EPOCA_CADUCADA', epocaActual };
  }
  return ejecutar(peticion);
}
