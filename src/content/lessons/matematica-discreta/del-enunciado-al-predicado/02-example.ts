// P(n): «n es primo». El predicado es la funcion; la proposicion, la llamada.
const esPrimo = (n: number) => {
  if (n < 2) return false
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false
  return true
}

esPrimo(7) // true:  una proposicion verdadera
esPrimo(8) // false: una proposicion falsa
