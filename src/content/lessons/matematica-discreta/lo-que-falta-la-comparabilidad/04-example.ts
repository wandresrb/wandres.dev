type Reloj = Record<string, number>
type Rel = 'igual' | 'antes' | 'despues' | 'concurrente'

const compara = (a: Reloj, b: Reloj): Rel => {
  let menor = false
  let mayor = false
  for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if ((a[n] ?? 0) < (b[n] ?? 0)) menor = true
    if ((a[n] ?? 0) > (b[n] ?? 0)) mayor = true
  }
  if (menor && mayor) return 'concurrente'
  return menor ? 'antes' : mayor ? 'despues' : 'igual'
}
