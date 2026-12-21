function reducir(historia, falla) {
  let actual = historia;
  let mejoro = true;
  while (mejoro) {
    mejoro = false;
    for (const candidato of candidatos(actual)) {
      if (falla(candidato)) { actual = candidato; mejoro = true; break; }
    }
  }
  return actual;
}
