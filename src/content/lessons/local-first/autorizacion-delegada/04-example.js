// La comparacion es por segmentos, nunca por prefijo textual
function pruebaComando(delegado, invocado) {
  const a = delegado.split("/").filter(Boolean);
  const b = invocado.split("/").filter(Boolean);
  if (a.length > b.length) return false;
  return a.every((seg, i) => seg === b[i]);
}

pruebaComando("/crypto", "/crypto/sign");   // true
pruebaComando("/crypto", "/cryptocurrency"); // false, y por prefijo habria dado true
