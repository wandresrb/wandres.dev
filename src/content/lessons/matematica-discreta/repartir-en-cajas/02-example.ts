const S = (n: number, k: number): number =>
  k === 0 ? (n === 0 ? 1 : 0) : n === 0 ? 0 : k * S(n - 1, k) + S(n - 1, k - 1)

S(4, 2)                                        // 7
[1, 2, 3, 4].reduce((s, j) => s + S(4, j), 0)  // 15, el cuarto numero de Bell
