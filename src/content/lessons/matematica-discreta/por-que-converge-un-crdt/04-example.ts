type ORSet = { puestos: Map<string, Set<string>>; quitados: Set<string> }

const anade = (s: ORSet, x: string): ORSet => {
  const puestos = new Map(s.puestos)
  puestos.set(x, new Set([...(puestos.get(x) ?? []), crypto.randomUUID()]))
  return { puestos, quitados: s.quitados }
}

const quita = (s: ORSet, x: string): ORSet =>
  ({ puestos: s.puestos, quitados: new Set([...s.quitados, ...(s.puestos.get(x) ?? [])]) })
