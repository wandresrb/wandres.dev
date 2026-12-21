const imposible = (x: never): never => {
  throw new Error('caso sin cubrir')
}

function texto(r: Respuesta): string {
  switch (r.tipo) {
    case 'ok': return r.cuerpo
    case 'fallo': return String(r.codigo)
    default: return imposible(r)
  }
}
