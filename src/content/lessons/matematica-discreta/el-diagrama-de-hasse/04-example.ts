const divide = (a: number, b: number) => b % a === 0

const cubre = (xs: number[], a: number, b: number) =>
  a !== b &&
  divide(a, b) &&
  !xs.some((c) => c !== a && c !== b && divide(a, c) && divide(c, b))

const hasse = (xs: number[]) =>
  xs.flatMap((a) => xs.filter((b) => cubre(xs, a, b)).map((b) => [a, b]))

hasse([1, 2, 3, 4, 6, 12]).length // 7
