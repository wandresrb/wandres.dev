const casiIgual = (x: number, y: number) => Math.abs(x - y) <= 0.5
casiIgual(0, 0.5) && casiIgual(0.5, 1)   // true
casiIgual(0, 1)                          // false
