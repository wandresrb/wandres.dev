// Serie 2.x: dos representaciones y una frontera cara.
//
//   disco  [columnar comprimido]  pequeno
//     |
//     v  materializar al abrir  <-- aqui estaba el problema
//   memoria [operaciones expandidas]  enorme
//
// Serie 3.x: una sola representacion.
//
//   disco  [columnar comprimido]  pequeno
//     |
//     v  leer
//   memoria [columnar comprimido]  pequeno
//
// El formato de archivo es el mismo en ambas series.
