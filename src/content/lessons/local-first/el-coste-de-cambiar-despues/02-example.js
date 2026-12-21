// Tu vocabulario, no el de la libreria: verbos del dominio y estado plano
export function crearDocumento(id) { /* ... */ }
export function aplicar(doc, accion) { /* accion es del dominio, no de la libreria */ }
export function leer(doc) { /* devuelve estado plano listo para la vista */ }
export function serializar(doc) { /* bytes para persistir */ }
export function fusionar(doc, bytesRemotos) { /* ... */ }
export function suscribir(doc, callback) { /* notifica cambios a la vista */ }

// Ninguna otra parte de la aplicacion importa la libreria concreta.
// Los tipos que cruzan esta frontera son tuyos y no de la dependencia.
