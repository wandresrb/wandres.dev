// Para un grafo conexo dibujado sin cruces, las caras salen de la cuenta.
const caras = (n: number, m: number) => m - n + 2

caras(8, 12) // 6, el cubo
caras(4, 6)  // 4, el tetraedro
caras(7, 6)  // 1, cualquier árbol de siete vértices
caras(3, 3)  // 2, el triángulo
