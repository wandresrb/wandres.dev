function completeUpdates() {
  runQueue(Updates);   // 1) todos los memos se asientan: el grafo puro converge
  const e = Effects;
  Effects = null;
  runQueue(e);         // 2) recien ahora corren efectos: DOM, red, logs
}
