// La frontera que abarata la mudanza: un vocabulario del negocio.
// datos/documentos.js  -- lo unico que sabe que existe una base.
export async function documentosRecientesDe(autorId, desde) { /* ... */ }
export async function guardarDocumento(doc) { /* ... */ }
export function observarDocumentosDe(autorId, alCambiar) { /* ... */ }

// El resto de la aplicacion no importa nunca la libreria de datos,
// no compone rangos, no escribe SQL y no conoce el nombre de ningun indice.
import { documentosRecientesDe } from "../datos/documentos.js";
