const fin = Math.max(...orden.map((u) => pronto.get(u)! + dur.get(u)!))
const holgura = (u: string) => tarde.get(u)! - pronto.get(u)!
