// Un detector explicito devuelve un caso, no un booleano que se evapora
function detectar(local, remoto) {
  const relacion = comparar(local.vv, remoto.vv);
  if (relacion !== "concurrentes") return null;      // no hay nada que registrar
  if (!solapan(local.alcance, remoto.alcance)) return null;

  return {
    tipo: "conflicto",
    alcance: interseccion(local.alcance, remoto.alcance),
    partes: [local, remoto],   // con identidad y procedencia, no solo valores
    detectadoEn: Date.now(),   // solo para el registro: jamas para decidir
  };
}
