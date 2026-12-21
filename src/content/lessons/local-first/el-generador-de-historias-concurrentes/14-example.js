function convergen(tipo, n, historia, alcanzable) {
  const fin = ejecutar(tipo, n, historia, alcanzable);
  const ref = JSON.stringify(tipo.observar(fin[0]));
  return fin.every((e) => JSON.stringify(tipo.observar(e)) === ref);
}
