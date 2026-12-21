// Con grafo de historia: la funcionalidad es una consulta al propio documento
function cambiosEntre(doc, versionA, versionB) {
  return diferencia(estadoEn(doc, versionA), estadoEn(doc, versionB));
}

// Sin grafo de historia: hay que construir la infraestructura por fuera
// - guardar instantaneas periodicas y decidir su frecuencia
// - versionarlas y podarlas para que no crezcan sin limite
// - reconstruir la autoria, que no estaba en ninguna instantanea
// - aceptar que solo puedes comparar los puntos que decidiste guardar
