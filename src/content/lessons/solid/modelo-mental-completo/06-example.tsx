// un memo es nodo intermedio: observa a n, y es observado por el JSX
const doble = createMemo(() => n() * 2); // observer de n, source para quien lo lea
// si n pasa de 3 a 3 (mismo valor), doble no recalcula ni propaga: corta el grafo
