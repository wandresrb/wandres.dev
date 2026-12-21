// La forma del algoritmo, sin la aritmetica interna de las rondas
function sha256(mensaje) {
  let estado = CONSTANTES_INICIALES;             // ocho palabras de 32 bits
  for (const bloque of rellenarEnBloquesDe64(mensaje)) {
    estado = comprimir(estado, bloque);          // 64 rondas por bloque
  }
  return estado;                                  // el estado final es la salida
}
// El bucle no es un detalle de estilo: cada vuelta necesita la anterior
