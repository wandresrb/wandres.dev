const paso = (x: number) => (x * 7 + 3) % 16
const vistos = new Set<number>()
let x = 1
while (!vistos.has(x)) { vistos.add(x); x = paso(x) }

vistos.size <= 16   // true: el ciclo aparece antes del paso 17
