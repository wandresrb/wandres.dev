// Regimen estable frente a regimen divergente
// Si el tiempo de respuesta supera el intervalo entre eventos,
// la cola de eventos pendientes no se vacia nunca.
const intervaloEntreTeclas = 150;  // orden de magnitud, en milisegundos
const respuestaRemota = 120;       // suelo intercontinental mas trabajo

const seAcumula = respuestaRemota > intervaloEntreTeclas;
