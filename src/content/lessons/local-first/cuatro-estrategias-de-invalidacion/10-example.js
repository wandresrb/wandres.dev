// Cascada hibrida: cada filtro descarta antes de que el siguiente trabaje
function afectadas(aviso) {
  return [...suscripciones.values()]
    .filter((s) => intersecaTablas(s, aviso))       // casi gratis, descarta la mayoria
    .filter((s) => intersecaParticion(s, aviso))    // barato, afina por el eje natural
    .filter((s) => !s.predicado || evaluar(s, aviso)); // caro, solo sobre lo que sobrevive
}

// Y las pocas consultas caras y permanentes ni pasan por aqui:
// se mantienen incrementalmente y consumen el aviso por su cuenta
