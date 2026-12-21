// Las partes de un array: cada elemento duplica lo que ya había.
function partes<T>(xs: T[]): T[][] {
  return xs.reduce<T[][]>((acc, x) => [...acc, ...acc.map((s) => [...s, x])], [[]])
}

partes(['a', 'b', 'c']).length // 8
partes([]).length              // 1, y su único elemento es []
