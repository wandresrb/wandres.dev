// Lo que parece un incremento y es una asignacion que pierde escrituras
doc.metricas.vistas = doc.metricas.vistas + 1;

// El contador como mapa de contribuciones: cada replica solo toca la suya
function incrementar(contador, replica, delta) {
  const previo = contador[replica] ?? 0;
  return { ...contador, [replica]: previo + delta };
}

function valor(contador) {
  return Object.values(contador).reduce((a, b) => a + b, 0);
}

// La union es el maximo componente a componente y por eso converge
function unirContador(a, b) {
  const salida = { ...a };
  for (const [r, n] of Object.entries(b)) salida[r] = Math.max(salida[r] ?? 0, n);
  return salida;
}
