const menorOIgual = <T>(join: (a: T, b: T) => T, eq: (a: T, b: T) => boolean) =>
  (a: T, b: T) => eq(join(a, b), b)
