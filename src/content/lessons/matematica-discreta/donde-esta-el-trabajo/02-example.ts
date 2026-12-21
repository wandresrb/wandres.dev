// Fraccion del trabajo que se ahorra cortando los j niveles de abajo,
// en un algoritmo del caso 2 donde todos los niveles pesan igual.
const ahorro = (n: number, j: number) => j / Math.log2(n)

ahorro(1_000_000, 5)  // 0.2509...  cortar en trozos de 32 quita la cuarta parte
