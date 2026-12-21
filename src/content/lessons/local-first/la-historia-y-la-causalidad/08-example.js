// Un historial de versiones completo cabe en muy poco codigo.
function historial(doc, desde) {
  return A.getChangesMetaSince(doc, desde).map((c) => ({
    id: c.hash,
    autor: c.actor,
    cuando: new Date(c.time),
    resumen: c.message ?? "sin descripcion",
  }));
}

// Y restaurar consiste en leer una vista antigua
// y volver a escribir su contenido como un cambio nuevo,
// nunca en borrar cambios del pasado.
function restaurar(doc, cabezasAntiguas) {
  const antiguo = A.view(doc, cabezasAntiguas);
  return A.change(doc, { message: "restaurar version anterior" }, (d) => {
    A.updateText(d, ["cuerpo"], antiguo.cuerpo);
  });
}
