var m = MallaF()
let p = m.data()          // puntero al almacenamiento interno de m
m.redimensionar(1024)     // posible realojo: p acaba de quedar invalido
