type Op =
  | { tipo: 'insertar'; pos: number; ch: string; sitio: number }
  | { tipo: 'borrar'; pos: number; sitio: number }

// transformar(a, b) devuelve a reescrita para aplicarse
// sobre un documento que ya incluye b
function transformar(a: Op, b: Op): Op {
  if (a.tipo === 'insertar' && b.tipo === 'insertar') {
    if (a.pos < b.pos) return a
    if (a.pos > b.pos) return { ...a, pos: a.pos + 1 }
    // misma posicion: desempate estable por identificador de sitio
    return a.sitio < b.sitio ? a : { ...a, pos: a.pos + 1 }
  }
  if (a.tipo === 'insertar' && b.tipo === 'borrar')
    return a.pos <= b.pos ? a : { ...a, pos: a.pos - 1 }
  if (a.tipo === 'borrar' && b.tipo === 'insertar')
    return a.pos < b.pos ? a : { ...a, pos: a.pos + 1 }
  // borrar contra borrar
  if (a.pos < b.pos) return a
  if (a.pos > b.pos) return { ...a, pos: a.pos - 1 }
  return { ...a, tipo: 'noop' } as Op  // ya lo borro el otro
}
