type Conocidas = ReadonlySet<Direccion>

function conocidasTrasElTurno(
  previas: Conocidas,
  llegadas: ReadonlyArray<Direccion>,
  creadas: ReadonlyArray<Direccion>,
): Conocidas {
  return new Set([...previas, ...llegadas, ...creadas])
}
