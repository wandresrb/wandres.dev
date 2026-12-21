const casiIgual = (a: number, b: number) => Math.abs(a - b) < 1e-3
casiIgual(0, 0.0009)       // true
casiIgual(0.0009, 0.0018)  // true
casiIgual(0, 0.0018)       // false
