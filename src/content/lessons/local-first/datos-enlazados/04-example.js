// El resolutor cruza fronteras de bloque sin que la ruta se entere
async function resolver(id, ruta) {
  let bloque = await leerYVerificar(id);
  let valor = bloque;
  for (const paso of ruta) {
    valor = valor[paso];
    if (esEnlace(valor)) {
      bloque = await leerYVerificar(valor.enlace);   // salto de bloque
      valor = bloque;
    }
  }
  return valor;
}
