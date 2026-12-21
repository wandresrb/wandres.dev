try {
  await t.ready;
  animarPseudos();
} catch {
  /* Transicion interrumpida: seguimos sin animar. */
}
