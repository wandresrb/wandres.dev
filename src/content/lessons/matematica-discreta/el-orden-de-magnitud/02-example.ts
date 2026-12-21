// c y n0 no se buscan a ojo: se comprueban.
const f = (n: number) => 3 * n ** 2 + 5 * n + 7
const g = (n: number) => n ** 2

const vale = (c: number, n0: number, hasta: number) =>
  Array.from({ length: hasta - n0 + 1 }, (_, i) => n0 + i).every((n) => f(n) <= c * g(n))

vale(15, 1, 100000)  // true
vale(3, 1, 100000)   // false: con 3 no basta
