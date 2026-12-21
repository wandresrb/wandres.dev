type Reg<V> = { t: number; nodo: string; v: V }

const joinReg = <V>(a: Reg<V>, b: Reg<V>): Reg<V> => {
  if (a.t !== b.t) return a.t > b.t ? a : b
  if (a.nodo !== b.nodo) return a.nodo > b.nodo ? a : b
  return a
}
