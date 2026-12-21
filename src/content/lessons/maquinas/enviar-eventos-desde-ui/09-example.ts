cargando: {
  invoke: {
    src: "pedirResultados",
    onDone: "listo",    // evento interno: la promesa se resolvio
    onError: "fallo",   // evento interno: la promesa fallo
  },
  after: { 8000: "fallo" },   // evento de tiempo: expiro el plazo
},
