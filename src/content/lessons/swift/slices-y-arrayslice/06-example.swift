// FRAGIL: solo funciona si la coleccion empieza en cero
func primero<C: Collection>(_ c: C) -> C.Element { c[c.startIndex] }   // correcto
// c[0] ni siquiera compilaria en generico: el indice no es un entero

// CUIDADO: enumerated da desplazamientos desde cero, NO indices
for (i, x) in trozo.enumerated() { print(i, x) }   // 0,30  1,40  2,50
for i in trozo.indices { print(i, trozo[i]) }      // 2,30  3,40  4,50
