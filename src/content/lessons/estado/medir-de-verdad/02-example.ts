// contar es mas informativo que cronometrar cuando el fenomeno es frecuente
let llamadas = 0, cambios = 0
const comparador = (a: Item, b: Item) => {
  llamadas++
  const igual = a.id === b.id && a.v === b.v
  if (!igual) cambios++
  return igual
}
// tras una sesion real: si cambios se acerca a llamadas, la guardia no memoiza nada
// si llamadas crece con el tamaño del estado, el problema es estructural
