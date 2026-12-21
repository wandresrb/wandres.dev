// El ejercicio del segundo movimiento, con sus dos trampas marcadas.
function memoizarUno<A extends unknown[], R>(fn: (...a: A) => R, iguales = Object.is) {
  let ultimos: A | null = null
  let salida: R
  return (...args: A): R => {
    const mismo = ultimos !== null
      && ultimos.length === args.length
      && args.every((v, i) => iguales(v, ultimos![i])) // trampa 1: comparar por posicion
    if (mismo) return salida
    ultimos = args
    salida = fn(...args)   // trampa 2: cache de tamano uno, inutil si alternas argumentos
    return salida
  }
}
