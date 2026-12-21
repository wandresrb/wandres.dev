function untrack<T>(fn: () => T): T {
  const anterior = Listener;
  Listener = null;         // apaga el oyente
  try {
    return fn();           // las lecturas de aqui dentro NO suscriben
  } finally {
    Listener = anterior;   // vuelve a encenderlo
  }
}
