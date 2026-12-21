async function alternarMeGusta() {
  const anterior = meGusta;      // snapshot: el pasado, guardado
  setMeGusta(!anterior);          // prediccion optimista aplicada

  try {
    await api.alternarMeGusta(postId);
  } catch {
    setMeGusta(anterior);         // rollback: restaura el snapshot
    mostrarError("No se pudo guardar");
  }
}
