// Las nueve aristas del acertijo, y las dos cribas de la lección 37.3.
const casas = ['casa1', 'casa2', 'casa3']
const pozos = ['agua', 'gas', 'luz']
const k33 = casas.flatMap((c) => pozos.map((p) => [c, p] as const))

const n = casas.length + pozos.length // 6
const m = k33.length                  // 9

m <= 3 * n - 6 // true: la cota general no lo descarta
m <= 2 * n - 4 // false: la cota sin triángulos sí
