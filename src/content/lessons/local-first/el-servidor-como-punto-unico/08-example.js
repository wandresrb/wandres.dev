// Requisito: sin red no hay lectura, y el usuario espera
async function tareasComoRequisito() {
  return await pedirAlServidor('/tareas');
}

// Mejora: la lectura es local y la red solo mantiene fresca la replica
function tareasComoMejora() {
  sincronizarEnSegundoPlano();   // si hay red; si no, mas tarde
  return leerDeLaReplicaLocal(); // devuelve ya, haya red o no
}
