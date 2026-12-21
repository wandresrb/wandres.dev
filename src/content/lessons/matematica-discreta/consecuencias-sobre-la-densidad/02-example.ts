// Criba de planaridad. Descarta; nunca confirma.
const cotaAristas = (n: number, sinTriangulos = false) =>
  sinTriangulos ? 2 * n - 4 : 3 * n - 6

const noEsPlano = (n: number, m: number, sinTriangulos = false) =>
  n >= 3 && m > cotaAristas(n, sinTriangulos)

noEsPlano(5, 10)        // true: K5 se cae por la cota general
noEsPlano(6, 9)         // false: K3,3 la pasa
noEsPlano(6, 9, true)   // true: y no pasa la de los grafos sin triángulos
