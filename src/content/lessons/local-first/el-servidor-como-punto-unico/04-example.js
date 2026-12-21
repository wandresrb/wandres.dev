// La clave no evita el reenvio: hace que el reenvio sea inocuo
const operacion = {
  clave: identificadorUnicoDeIntento,  // estable entre reintentos
  tipo: 'transferir',
  datos,
};

// El receptor recuerda las claves ya aplicadas y descarta duplicados
