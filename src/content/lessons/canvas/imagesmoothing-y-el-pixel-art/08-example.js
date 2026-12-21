// Escalado entero que llena lo maximo posible sin distorsion
function escalaEntera(anchoDisponible, altoDisponible, anchoArte, altoArte) {
  return Math.max(1, Math.floor(Math.min(anchoDisponible / anchoArte,
                                         altoDisponible / altoArte)));
}
