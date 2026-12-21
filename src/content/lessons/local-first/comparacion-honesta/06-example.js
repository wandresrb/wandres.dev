// Cualquier participante es una replica mas: el contrato no distingue roles
const copiaDeSeguridad = crearReplica("respaldo-1");
const indice           = crearReplica("busqueda-1");
const movil            = crearReplica("telefono-de-ana");

sincronizar(movil, copiaDeSeguridad); // sin internet, en la misma red local
sincronizar(copiaDeSeguridad, indice); // horas despues, por otro camino
// El estado final es el mismo con independencia del orden y de la ruta
