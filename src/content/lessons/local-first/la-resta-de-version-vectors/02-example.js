// Lo que le falta al remoto es todo lo que hay por encima de su contador
function faltantesParaElRemoto(vvLocal, vvRemoto) {
  const rangos = [];
  for (const actor of Object.keys(vvLocal)) {
    const desde = vvRemoto[actor] ?? 0;
    const hasta = vvLocal[actor];
    if (hasta > desde) rangos.push({ actor, desde, hasta });
  }
  return rangos;
}

// El intercambio completo cabe en una ida y vuelta
async function sincronizar(remoto) {
  const suyo = await remoto.pedirVector();
  await remoto.recibir(leerRangos(faltantesParaElRemoto(vectorLocal(), suyo)));
  await recibir(await remoto.pedirRangos(faltantesParaElRemoto(suyo, vectorLocal())));
}
