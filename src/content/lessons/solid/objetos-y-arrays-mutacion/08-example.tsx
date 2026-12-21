import { createStore, produce } from "solid-js/store";

const [estado, setEstado] = createStore({
  tema: "oscuro",
  editor: { fuente: "mono", tamano: 14 },
});

// Escritura por ruta: granular, sin reconstruir niveles
setEstado("editor", "tamano", 16);

// Estilo mutable pero rastreado, via produce:
setEstado(produce((s) => { s.editor.tamano = 16; }));
