const mcd = (a: number, b: number): number => (b === 0 ? a : mcd(b, a % b))
