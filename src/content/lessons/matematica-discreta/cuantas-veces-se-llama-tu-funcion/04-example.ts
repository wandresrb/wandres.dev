const reverse = <T>(xs: T[]): T[] =>
  xs.length === 0 ? [] : reverse(xs.slice(1)).concat([xs[0]])
