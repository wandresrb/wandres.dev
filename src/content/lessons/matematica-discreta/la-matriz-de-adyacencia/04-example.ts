const A = [
  [0,1,1,0,0,0], [1,0,1,1,0,0], [1,1,0,0,1,0],
  [0,1,0,0,1,0], [0,0,1,1,0,1], [0,0,0,0,1,0],
]
const grados = A.map(fila => fila.reduce((a, b) => a + b, 0))
// [2, 3, 3, 2, 3, 1]; suma 14, que es dos por las siete aristas
