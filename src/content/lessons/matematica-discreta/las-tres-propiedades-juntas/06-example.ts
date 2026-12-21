const mismaClave = <T,>(clave: (x: T) => string) =>
  (a: T, b: T) => clave(a) === clave(b)
