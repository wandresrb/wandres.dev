// La construccion es tan literal que se puede reproducir a mano
const objeto = `blob ${bytes.length}\0` + bytes;   // cabecera y contenido
const nombre = sha1(objeto);                       // ese es su identificador

// Y un arbol se nombra por la lista de nombres de sus entradas
const arbol = entradas.map(e => `${e.modo} ${e.nombre}\0${e.resumen}`).join('');
const nombreArbol = sha1(`tree ${arbol.length}\0` + arbol);
