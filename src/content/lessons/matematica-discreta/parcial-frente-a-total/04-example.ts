const incomparables = (xs: number[]) =>
  xs.flatMap((a) => xs.filter((b) => a < b && a % b !== 0 && b % a !== 0).map((b) => [a, b]))

incomparables([1, 2, 3, 4, 6, 12]) // [[2,3],[3,4],[4,6]]
