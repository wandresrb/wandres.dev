// Correcto: una cesion, no un bucle. Deja pintar el indicador antes de bloquear.
mostrarIndicador();
setTimeout(() => {
  const resultado = trabajoPesadoAtomico();
  mostrarResultado(resultado);
}, 0);
