const xs = [1, 2, 3, 4, 5]
const f = (n: number) => n % 3
const imagen = new Set(xs.map(f))                  // f[X]
const Y = new Set([1])
const preimagen = xs.filter((x) => Y.has(f(x)))    // f^{-1}[Y]
