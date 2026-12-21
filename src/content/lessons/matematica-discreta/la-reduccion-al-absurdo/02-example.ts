type Estado = 'inicial' | 'listo' | 'error'
const imposible = (x: never): never => { throw new Error(String(x)) }

function etiqueta(e: Estado): string {
  if (e === 'inicial') return 'arrancando'
  if (e === 'listo') return 'en marcha'
  if (e === 'error') return 'fallido'
  return imposible(e)
}
