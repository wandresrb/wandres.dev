// En un CRDT el ancla es una identidad, no un numero
type Ancla = { atomo: string; sesgo: 'antes' | 'despues' }

// Se resuelve a indice solo en el momento de pintar
function anclaAIndice(doc: Atomo[], a: Ancla): number {
  const i = doc.findIndex((x) => x.id === a.atomo)
  return a.sesgo === 'antes' ? i : i + 1
}

// En OT, en cambio, el cursor se transforma como una operacion mas
function transformarCursor(pos: number, op: Op): number {
  if (op.tipo === 'insertar') return op.pos <= pos ? pos + 1 : pos
  return op.pos < pos ? pos - 1 : pos
}
