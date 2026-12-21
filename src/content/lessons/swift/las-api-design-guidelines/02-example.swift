// Empate en claridad: decide la fluidez
x.insert(y, at: z)          // se lee como una frase
x.insert(y, position: z)    // correcto pero mas rigido

// No hay empate: la claridad gana sin discusion
empleados.remove(at: 3)     // elimina el elemento en el indice 3
empleados.remove(3)         // elimina el numero 3? el indice 3?
