async function agregarTarea(texto: string) {
  const prediccion = { id: "temporal", texto, hecha: false };
  setTareas((prev) => [...prev, prediccion]); // fase 1: aplicar

  const real = await api.crearTarea(texto);    // fase 2: disparar

  setTareas((prev) =>                           // fase 3: reconciliar
    prev.map((t) => (t.id === "temporal" ? real : t)),
  );
}
