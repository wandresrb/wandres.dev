const sum = (xs: number[]): number => (xs.length === 0 ? 0 : xs[0] + sum(xs.slice(1)))
