// La receta, reducida a lo minimo, y siempre son las mismas tres piezas
const almacen = new Map();                  // nombre de contenido a bytes
const punteros = new Map();                 // nombre estable a nombre de contenido

const raiz = await guardar(almacen, componer(hijos));  // arbol inmutable
punteros.set('documento-42', raiz);                    // el unico punto mutable
