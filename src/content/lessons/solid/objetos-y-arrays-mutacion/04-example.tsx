// Arrays: cada operacion produce una referencia fresca
setTareas((prev) => prev.filter((t) => t.id !== 2));            // borrar
setTareas((prev) => prev.map((t) => t.id === 1 ? { ...t, hecha: true } : t)); // editar
setTareas((prev) => [...prev, nueva]);                          // anadir

// Objetos: spread y sobrescribe
const [config, setConfig] = createSignal({ tema: "oscuro", zoom: 1 });
setConfig((c) => ({ ...c, tema: "claro" }));
