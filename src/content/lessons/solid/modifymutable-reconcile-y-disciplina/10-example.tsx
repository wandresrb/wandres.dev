// PROHIBIDO: mutar el proxy directo. Lanza en desarrollo, no notifica
estado.usuario.nombre = "Grace";

// PROHIBIDO en silencio: mutar el objeto crudo salta la reactividad entera
const crudo = unwrap(estado);
crudo.usuario.nombre = "Grace"; // cambia el dato, nadie se entera

// CORRECTO: siempre por el canal
setEstado("usuario", "nombre", "Grace");
