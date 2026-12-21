// Un puntero mutable autoverificable: firma, secuencia y caducidad
function publicar(clavePrivada, raiz, secuencia) {
  const registro = { raiz, secuencia, expira: ahora() + 24 * 3600 };
  return { registro, firma: firmar(clavePrivada, serializar(registro)) };
}

function aceptar(clavePublica, entrada, mejorVisto) {
  if (!verificarFirma(clavePublica, entrada)) return mejorVisto;
  if (entrada.registro.expira < ahora()) return mejorVisto;
  return entrada.registro.secuencia > mejorVisto.secuencia
    ? entrada.registro : mejorVisto;   // gana la secuencia mas alta
}
