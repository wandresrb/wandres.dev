// La memoizacion es correcta porque validar es idempotente salvo revocacion
function validarConCache(cid, cadena, invocacion, ahora, cache) {
  if (cache.invalidos.has(cid)) return false;      // revocado: falla sin recorrer nada
  if (cache.validos.has(cid)) return dentroDeVigencia(cache.validos.get(cid), ahora);
  const ok = validar(cadena, invocacion, ahora);
  if (ok) cache.validos.set(cid, intervaloDeValidez(cadena));
  return ok;
}

// La revocacion es irreversible: propaga a todos los derivados y no se retira
function marcarRevocado(cid, cache) {
  cache.invalidos.add(cid);
  for (const derivado of cache.derivadosDe(cid)) cache.invalidos.add(derivado);
  cache.validos.delete(cid);
}
