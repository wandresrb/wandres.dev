const mcd = (a: number, b: number): number => (b === 0 ? a : mcd(b, a % b))
const mcm = (a: number, b: number) => (a / mcd(a, b)) * b
