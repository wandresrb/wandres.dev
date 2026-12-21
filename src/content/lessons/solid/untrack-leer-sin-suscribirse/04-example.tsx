// modelo mental de la implementación, simplificado
function untrack(fn) {
  const previo = Listener;   // guarda quién escuchaba
  Listener = null;           // nadie escucha durante fn
  try {
    return fn();             // los getters no hallan listener: no suscriben
  } finally {
    Listener = previo;       // restaura el estado anterior
  }
}
