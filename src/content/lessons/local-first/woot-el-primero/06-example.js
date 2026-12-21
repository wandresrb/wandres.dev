// Esbozo fiel a la estructura del algoritmo publicado, no a una implementacion concreta
function integrarInsercion(doc, c, idIzq, idDer) {
  const ventana = subsecuencia(doc, idIzq, idDer);
  if (ventana.length === 0) return colocarEntre(doc, c, idIzq, idDer);

  // Solo compiten los caracteres cuyos dos vecinos caen fuera del intervalo
  const L = [idIzq, ...ventana.filter((w) => vecinosFuera(w, idIzq, idDer)).map((w) => w.id), idDer];

  let i = 1;
  while (i < L.length - 1 && menorQue(L[i], c.id)) i += 1;
  return integrarInsercion(doc, c, L[i - 1], L[i]);   // se repite sobre un hueco mas estrecho
}
