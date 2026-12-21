let llamadas = 0
const fib = (n: number): number => {
  llamadas++
  return n < 2 ? n : fib(n - 1) + fib(n - 2)
}
