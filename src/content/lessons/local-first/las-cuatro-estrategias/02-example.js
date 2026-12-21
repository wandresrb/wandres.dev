const migraciones = {
  4: (d) => ({ ...d, prioridad: "normal", esquemaV: 5 }),
  5: (d) => ({ ...d, etiquetas: d.etiquetas ?? [], esquemaV: 6 }),
};

function alAbrir(doc, objetivo) {
  let actual = doc;
  while (actual.esquemaV < objetivo) {
    const paso = migraciones[actual.esquemaV];
    if (!paso) throw new Error("falta un eslabon de la cadena");
    actual = paso(actual);
  }
  return actual;
}
