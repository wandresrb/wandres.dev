// Rollback atomico: un solo reemplazo, vuelve entero al pasado
onError(_error, _variables, ctx) {
  setEstado(ctx.snapshot);
}

// Anti-patron: deshacer a mano cada efecto, con riesgo de quedar a mitad
onError() {
  setContador((c) => c - 1);      // y si esto corre
  setLista((l) => l.slice(0, -1)); // pero esto lanza? estado corrupto
}
