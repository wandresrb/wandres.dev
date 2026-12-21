// El sufijo del registro que el emisor no habia visto
function pendientesPara(registro, vectorEmisor) {
  return registro.filter((entrada) => entrada.contador > (vectorEmisor[entrada.sitio] ?? 0));
}

function integrar(opRemota, registro, vectorEmisor) {
  let op = opRemota;
  for (const local of pendientesPara(registro, vectorEmisor)) {
    op = transformar(op, local.operacion); // una reparacion por cada desconocida
  }
  return op;
}
