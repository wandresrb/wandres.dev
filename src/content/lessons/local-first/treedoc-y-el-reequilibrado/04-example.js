// Identificador completo: camino de bits mas desambiguadores en los nodos compartidos
const id = [
  { bit: 1, dis: null },                        // nodo sin colision, no necesita etiqueta
  { bit: 0, dis: { replica: "r4", n: 12 } }     // nodo compartido por insercion concurrente
];
