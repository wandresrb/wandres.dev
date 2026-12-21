// Todo lo que el servidor puede comprobar sin abrir el sobre
function aceptar(sobre) {
  if (!verificarFirma(sobre.autor, sobre.carga, sobre.firma)) return false;
  if (!puedeEscribir(sobre.autor, sobre.documento)) return false;
  if (sobre.carga.byteLength > LIMITE_POR_OPERACION) return false;
  if (cuotaUsada(sobre.autor) > CUOTA) return false;
  return true;                    // aceptado sin haber leido un solo byte util
}
