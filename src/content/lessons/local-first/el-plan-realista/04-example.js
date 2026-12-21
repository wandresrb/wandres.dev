// El coste de la ventana crece con el numero de versiones vivas
const vivas = 6;
const rutasDeLectura = vivas;              // una por forma que hay que saber leer
const paresDeInteroperabilidad = vivas ** 2; // la matriz de la leccion 2
const casosDeCorpus = vivas * 4;           // cuatro documentos reales por version

// Y ese coste se paga en cada cambio, no una sola vez
const coste = (cambiosPorTrimestre) => cambiosPorTrimestre * paresDeInteroperabilidad;
coste(5); // 180 comprobaciones por trimestre con seis versiones vivas
