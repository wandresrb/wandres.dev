const conocidos = new Set(["id", "esquemaV", "titulo", "etiquetas"]);

function leer(bruto) {
  const doc = { desconocidos: {} };
  for (const [clave, valor] of Object.entries(bruto)) {
    if (conocidos.has(clave)) doc[clave] = valor;
    else doc.desconocidos[clave] = valor; // se conserva sin interpretar
  }
  return doc;
}

function escribir(doc) {
  const { desconocidos, ...resto } = doc;
  return { ...desconocidos, ...resto }; // lo desconocido vuelve al documento
}
