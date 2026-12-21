// @__NO_SIDE_EFFECTS__
export function crearTema(nombre) {
  return { nombre, tokens: derivar(nombre) }
}
// cualquier `crearTema(...)` cuyo resultado no se use puede eliminarse
