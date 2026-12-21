// Autenticar deja de ser preguntar y pasa a ser comprobar
const par = await crypto.subtle.generateKey(
  { name: "Ed25519" },
  false,            // no extraible: la privada no sale del dispositivo
  ["sign", "verify"]
);

// Nadie custodia la identidad: se demuestra firmando
const firma = await crypto.subtle.sign("Ed25519", par.privateKey, cuerpo);
const valida = await crypto.subtle.verify("Ed25519", par.publicKey, firma, cuerpo);
