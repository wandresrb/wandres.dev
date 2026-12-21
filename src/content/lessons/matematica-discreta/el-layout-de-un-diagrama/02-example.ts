// Cada arista es [posición en la capa de arriba, posición en la de abajo].
type Arista = [number, number]

const cruces = (es: Arista[]) =>
  es.reduce(
    (t, [a, b], i) =>
      t + es.slice(i + 1).filter(([c, d]) => (a - c) * (b - d) < 0).length,
    0,
  )

cruces([[0, 1], [1, 0]])                    // 1
cruces([[0, 0], [1, 1]])                    // 0
cruces([[0, 2], [1, 1], [2, 0]])            // 3
