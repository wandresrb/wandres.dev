// Contabilidad de un guardado incremental sobre un arbol de resumenes
const hojas = 800;                              // 200 MB en trozos de 256 KiB
const tocados = 3;                              // lo que cambia un guardado tipico
const profundidad = Math.ceil(Math.log2(hojas));// 10 niveles hasta la raiz
const bytesHoja = tocados * 262144;             // 768 KiB de datos rehasheados
const bytesRama = tocados * profundidad * 64;   // 1.9 KiB de nodos internos
// Los nodos internos son ruido: el coste vive entero en las hojas
