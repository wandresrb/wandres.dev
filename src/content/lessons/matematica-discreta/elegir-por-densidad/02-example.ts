// La densidad, y el umbral de la matriz de bits, en dos lineas.
const densidad = (n: number, m: number) => (2 * m) / (n * (n - 1))
const matrizGana = (n: number, m: number) => densidad(n, m) > 1 / 32
matrizGana(1_000_000, 50_000_000)  // false: d = 1e-4
matrizGana(1_000, 8_000)           // false: d = 0,016
