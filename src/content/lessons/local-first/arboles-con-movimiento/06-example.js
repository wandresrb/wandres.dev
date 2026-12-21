// Integrar una operacion remota que no es la mas reciente
function aplicar(nueva, registro) {
  if (registro.esPosteriorATodo(nueva)) {
    registro.aplicar(nueva);
    return;
  }
  const deshechas = registro.deshacerHastaPoderAplicar(nueva);
  registro.aplicar(nueva);
  registro.rehacer(deshechas);
}
