// Aplicar es reversible: nada se destruye, solo se decide que se muestra
function aplicarResolucion(campo, elegido, descartados, historial) {
  historial.registrar({
    campo, elegido, descartados,
    en: Date.now(),
    deshacer: () => aplicarResolucion(campo, descartados[0], [elegido], historial),
  });
  return elegido;
}
