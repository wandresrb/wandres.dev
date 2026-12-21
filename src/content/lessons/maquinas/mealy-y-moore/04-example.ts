const carga = {
  initial: "inactivo",
  states: {
    inactivo: { on: { PEDIR: { target: "cargando" } } },
    cargando: {
      entry: "lanzarPeticion",       // Moore: vengas de inactivo o de fallo, se pide
      exit:  "abortarPeticion",      // Moore: salgas por exito, error o cancelacion
      on: {
        EXITO:    { target: "listo" },
        ERROR:    { target: "fallo", actions: "registrarCausa" },   // Mealy
        CANCELAR: { target: "inactivo", actions: "registrarCausa" },// Mealy
      },
    },
    fallo: { on: { PEDIR: { target: "cargando" } } },
    listo: {},
  },
}
