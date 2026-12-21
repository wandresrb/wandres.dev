// Capa de presencia: la clave existe si conserva alguna etiqueta viva
function fijarClave(mapa, clave, replica) {
  const etiqueta = `${replica}:${crypto.randomUUID()}`;
  const vivas = new Set([...(mapa.presencia[clave] ?? []), etiqueta]);
  return { ...mapa, presencia: { ...mapa.presencia, [clave]: vivas } };
}

function borrarClave(mapa, clave) {
  const observadas = mapa.presencia[clave] ?? new Set();
  return {
    ...mapa,
    presencia: { ...mapa.presencia, [clave]: new Set() },
    lapidas: new Set([...mapa.lapidas, ...observadas]),
  };
}
