// La base cubre n = 0 y la llamada baja de dos en dos:
// los impares nunca la alcanzan y la recursion no termina.
const esPar = (n: number): boolean => (n === 0 ? true : esPar(n - 2))

esPar(4)  // true
esPar(5)  // se despena: 3, 1, -1, -3...
