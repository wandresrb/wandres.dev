// MAL: fusionar conserva campos que el servidor no reconocio
const reconciliado = { ...prediccion, ...respuesta };
// Si la prediccion inflo un campo que la respuesta omite, ese campo
// fantasma sobrevive a la reconciliacion y contamina el estado.

// BIEN: sobrescribir con el registro canonico del servidor
const reconciliado = respuesta;
