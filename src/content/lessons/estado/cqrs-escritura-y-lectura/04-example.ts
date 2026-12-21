// Un comando toca un unico agregado y se serializa contra su version
async function ejecutar(c: Comando) {
  const eventos = await almacen.leer(c.cuenta)
  const estado = eventos.reduce(aplicar, inicial)
  const nuevos = decidir(estado, c)
  // Version esperada: si otro escribio entretanto, se rechaza y se reintenta
  await almacen.anexar(c.cuenta, nuevos, { versionEsperada: eventos.length })
}
