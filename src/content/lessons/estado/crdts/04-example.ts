type LWW<T> = { valor: T; ts: number; id: string } // ts = marca de tiempo

// merge: gana el ts mayor; empate resuelto por id, para que sea determinista
function merge<T>(a: LWW<T>, b: LWW<T>): LWW<T> {
  if (a.ts !== b.ts) return a.ts > b.ts ? a : b
  return a.id > b.id ? a : b
}
