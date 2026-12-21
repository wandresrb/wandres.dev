const combinaciones = (n: number, k: number): number =>
  k === 0 ? 1 : (combinaciones(n - 1, k - 1) * n) / k

combinaciones(40, 20)   // 137846528820, sin construir ni uno
