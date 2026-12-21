// Un sobre minimo. Solo el ultimo campo esta protegido
const sobre = {
  documento: rutaDeEncaminamiento,   // sin esto el servidor no sabe a quien reenviar
  autor: idDeDispositivo,            // sin esto no hay firma verificable ni cuota
  epoca: 41,                         // en claro si el servidor debe descartar lo viejo
  bytes: carga.byteLength,           // no se puede ocultar lo que se transmite
  llegada: Date.now(),               // lo pone el servidor, lo mande el cliente o no
  carga: cifrado                     // lo unico realmente confidencial
};
