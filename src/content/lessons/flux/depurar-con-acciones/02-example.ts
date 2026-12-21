const MAX = 100
const anillo: unknown[] = []

export const registro = (store) => (next) => (accion) => {
  anillo.push({ t: accion.type, p: accion.payload })
  if (anillo.length > MAX) anillo.shift()
  return next(accion)
}

export function sesionParaInforme() {
  return { acciones: anillo.slice(), version: APP_VERSION }
}
