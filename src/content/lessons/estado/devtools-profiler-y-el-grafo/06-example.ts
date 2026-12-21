// Envolver la fuente para registrar cada lectura y cada escritura con su origen.
function trazar<T extends object>(fuente: T, nombre: string): T {
  return new Proxy(fuente, {
    get(obj, clave) {
      console.debug('lectura', nombre, String(clave))
      return Reflect.get(obj, clave)
    },
    set(obj, clave, valor) {
      console.debug('escritura', nombre, String(clave), valor, new Error().stack)
      return Reflect.set(obj, clave, valor)
    },
  })
}
