function decidirSincronizacion(vvLocal, vvRemoto) {
  switch (comparar(vvLocal, vvRemoto)) {
    case "igual":
      return "nada que hacer: los dos estados coinciden";
    case "antes":
      return "el remoto me domina: solo recibo";
    case "despues":
      return "yo lo domino: solo envio";
    default:
      return "divergencia real: intercambio en ambas direcciones y fusion";
  }
}
