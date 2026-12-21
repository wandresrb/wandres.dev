// El dispositivo nuevo genera su identidad y solo transporta la parte publica
const par = await crypto.subtle.generateKey({ name: "Ed25519" }, false, ["sign", "verify"]);
const didNuevo = await construirDidKey(par.publicKey);

// El dispositivo antiguo emite la delegacion. Estrechar es casi siempre lo correcto
const enlace = await firmarDelegacion(clavePrivadaAntigua, {
  iss: didAntiguo,
  aud: didNuevo,
  sub: didCuenta,
  cmd: "/crud",              // en lugar de "/", que concede absolutamente todo
  exp: ahora + 60 * 60 * 24 * 90
});
