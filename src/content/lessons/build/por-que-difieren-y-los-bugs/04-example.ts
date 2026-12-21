// El analisis estatico no ve este uso: cree que los temas estan muertos
import * as temas from "./temas";
const nombre = leerDeConfig();       // valor dinamico, ilegible en build
export const activo = temas[nombre]; // en produccion puede ser undefined
