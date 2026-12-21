// Fusion ingenua por ultima escritura gana, con el reloj de pared
function fusionar(local, remoto) {
  return remoto.ts > local.ts ? remoto : local;
}

const escritura = { valor: nuevo, ts: Date.now() };
