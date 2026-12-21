const formulario = {
  initial: "activo",
  states: {
    activo: {
      type: "parallel",               // regiones ortogonales: composicion AND
      states: {
        fase:         { initial: "editando", states: { editando: {}, enviando: {} } },
        modificacion: { initial: "pristino", states: { pristino: {}, modificado: {} } },
        validez:      { initial: "invalido", states: { invalido: {}, valido: {} } },
      },
    },
  },
}
