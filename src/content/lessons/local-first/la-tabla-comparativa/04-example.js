// El registro que hace revisable una decision dentro de dos anos
export const decision = {
  fecha: "2026-08",
  formaDeDato: "documento estructurado con historia consultable",
  ejeDecisivo: "grafo completo de historia",
  medidoSobre: { elementos: 12000, ediciones: 480000, dispositivos: 4 },
  versiones: { yjs: "x.y.z", automerge: "3.x", loro: "x.y.z" },
  descartadas: {
    // Motivo por eje, no puntuacion global: una nota media oculta el juicio
    A: "no guarda el grafo y el pasado es funcionalidad del producto",
    B: "ecosistema insuficiente para los adaptadores que necesitamos",
  },
  revisarSi: [
    "el eje decisivo deja de ser funcionalidad del producto",
    "una version mayor mueve disco o memoria un orden de magnitud",
  ],
};
