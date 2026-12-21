let ordenados = personas.sorted { $0.edad < $1.edad }   // O(n log n)

var datos = [5, 1, 9, 3, 7]
let p = datos.partition { $0 >= 5 }   // O(n), reordena en su sitio
// datos = [3, 1, ...] con los mayores o iguales a partir del indice p
