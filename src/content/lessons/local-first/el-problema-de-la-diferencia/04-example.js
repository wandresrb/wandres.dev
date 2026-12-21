// Tres respuestas ingenuas, con su coste dominante
async function estadoEntero(remoto) {
  await remoto.recibir(await leerTodo());        // n bytes, una ronda
}

async function catalogoDeNombres(remoto) {
  const mios = await listarIdentificadores();    // n hashes, una ronda
  const faltan = await remoto.cualesNoTienes(mios);
  await remoto.recibir(await leer(faltan));      // luego d elementos
}

async function porFecha(remoto, desde) {
  const cambiados = await leerModificadosDesde(desde);
  await remoto.recibir(cambiados);               // barato y silenciosamente incorrecto
}
