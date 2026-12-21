// Si el Option es Some, la conexión se abre EN VANO y se descarta.
let cfg = opcion.unwrap_or(abrir_conexion_por_defecto());

// La conexión solo se abre cuando de verdad falta el valor.
let cfg = opcion.unwrap_or_else(|| abrir_conexion_por_defecto());
