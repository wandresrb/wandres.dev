// Dos metricas que colocan tu aplicacion en el eje mejor que cualquier intuicion
function perfil(operaciones, longitudFinal) {
  const alFinal = operaciones.filter((op) => op.tipo === "ins" && op.alFinal).length;
  const inserciones = operaciones.filter((op) => op.tipo === "ins").length;

  return {
    proporcionAlFinal: alFinal / inserciones,      // alto favorece al polo denso
    operacionesPorCaracter: operaciones.length / longitudFinal, // alto castiga al relativo
  };
}
