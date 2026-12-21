const cerrada = (n: number) => 3 + 4 * n
const recursiva = (n: number): number => (n === 0 ? 3 : recursiva(n - 1) + 4)

Array.from({ length: 50 }, (_, n) => cerrada(n) === recursiva(n)).every(Boolean) // true
