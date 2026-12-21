// Lo que el otro extremo comprueba durante el cifrado
const huellaAnunciada = ofertaRecibida.fingerprint;      // llego por senalizacion
const huellaPresentada = await calcularHuella(certRemoto); // vino por el canal directo
if (huellaAnunciada !== huellaPresentada) abortar();       // unica verificacion posible

// Si quien transporto la senalizacion sustituyo la huella por la suya,
// las dos coinciden perfectamente y nadie detecta nada.
