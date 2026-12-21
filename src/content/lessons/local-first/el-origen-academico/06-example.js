// Un documento es a la vez un valor que se lee...
console.log(doc.titulo, doc.tareas.length);

// ...y un grafo de cambios que se recorre.
// Cada cambio conoce a sus padres, igual que un commit.
//
//   raiz ---- cambio de ana ----\
//      \                         >--- fusion --- cabeza
//       \--- cambio de luis ----/
//
// Ese grafo es lo que permite fusionar sin arbitro:
// la relacion de dependencia entre cambios ya codifica
// que ocurrio antes que que, sin necesidad de reloj alguno.
