// INCORRECTO: el reloj local no ve el sello remoto
function aplicarRemotoMal(estado, remoto) {
  return fusionarLWW(estado, remoto);
}

// CORRECTO: fusionar es tambien observar
function aplicarRemoto(estado, remoto, reloj) {
  observar(reloj, remoto.sello);
  return fusionarLWW(estado, remoto);
}
