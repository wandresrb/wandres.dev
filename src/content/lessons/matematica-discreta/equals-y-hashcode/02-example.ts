type P = { x: number; color?: string }
const iguales = (a: P, b: P) =>
  a.x === b.x &&
  (a.color === undefined || b.color === undefined || a.color === b.color)

iguales({ x: 1, color: 'rojo' }, { x: 1 })                 // true
iguales({ x: 1 }, { x: 1, color: 'azul' })                 // true
iguales({ x: 1, color: 'rojo' }, { x: 1, color: 'azul' })  // false
