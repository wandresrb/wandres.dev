// Lo que publica el dispositivo nuevo, firmado por el aparato que lo avala
const paquete = {
  dispositivo: idPublico,
  cifrado: pkCifrado,              // para que le sellen la bienvenida
  firma: pkFirma,                  // para que verifiquen lo que escriba despues
  caduca: Date.now() + 30 * 86400 * 1000,
  aval: firmaDe(portatilAntiguo, idPublico)
};
publicar(paquete);                 // el servidor solo lo custodia
