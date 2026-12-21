// Dos costes muy distintos, los dos ciertos en O(n^2).
const a = (n: number) => 3 * n
const b = (n: number) => (n * (n - 1)) / 2

const tabla = [10, 100, 1000].map((n) => [n, a(n), b(n)])
// [[10, 30, 45], [100, 300, 4950], [1000, 3000, 499500]]
