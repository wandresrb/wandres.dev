// Correcto y catastrófico: T(n) = T(n-1) + T(n-2) + 1
const fib = (n: number): number => (n < 2 ? n : fib(n - 1) + fib(n - 2))

// Correcto y lineal: la misma recurrencia, evaluada una sola vez por término.
function fibIterativo(n: number): number {
  let [a, b] = [0, 1]
  for (let i = 0; i < n; i++) [a, b] = [b, a + b]
  return a
}
