const porId = new Map(escena.objetos.map(o => [o.id, o]));

function objetoEnPixel(datos) {
  if (datos[3] === 0) return null;             // sin alfa no hay nada, por si acaso
  const id = idDeColor(datos[0], datos[1], datos[2]);
  return porId.get(id) ?? null;                // un color mezclado no esta en el mapa
}
