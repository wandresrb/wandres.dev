// El contrato que imponen las tres prohibiciones, visto desde la API
function actualizarLocal(estado, operacion) {
  const siguiente = aplicar(estado, operacion); // 1. sin coordinacion: sincrono
  difundir(operacion);                          // 2. se propaga despues, sin esperar
  return siguiente;                             // 3. sin vuelta atras: es definitivo
}

// Lo que NO puede aparecer en ningun punto del sistema
// await consensoDelCluster(operacion);  // coordinacion previa
// if (soyElNodoPrimario) { ... }        // arbitraje por identidad
// estado = deshacer(estado, operacion); // revocacion de lo ya mostrado
