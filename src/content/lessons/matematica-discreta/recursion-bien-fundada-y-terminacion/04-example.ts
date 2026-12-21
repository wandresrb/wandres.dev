function mezclar(xs: number[], ys: number[]): number[] {
  if (xs.length === 0) return ys
  if (ys.length === 0) return xs
  return xs[0] <= ys[0]
    ? [xs[0], ...mezclar(xs.slice(1), ys)]
    : [ys[0], ...mezclar(xs, ys.slice(1))]
}
