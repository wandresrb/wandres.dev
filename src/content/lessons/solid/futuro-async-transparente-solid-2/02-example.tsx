// El modelo hacia el que se avanza: derivaciones que se encadenan
// leyendose como sincronas, y el sistema gestiona la espera.
const usuario = createAsync(() => getUsuario(id()));
const inicial = () => usuario().nombre[0];   // se lee como sincrono
const saludo  = () => `Hola, ${usuario().nombre}`;
// nada de esto comprueba "cargando": lo pendiente fluye por el grafo
