@DeteccionDeCasos
enum Estado { case cargando, listo, fallo }

// Genera esCargando, esListo y esFallo
if pantalla.estado.esCargando { mostrarSpinner() }
