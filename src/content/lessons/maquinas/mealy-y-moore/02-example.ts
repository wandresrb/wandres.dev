const desplegable = {
  initial: "cerrado",
  states: {
    cerrado: {
      on: {
        ABRIR_RATON:   { target: "abierto" },
        ABRIR_TECLADO: { target: "abierto", actions: "sonar" },  // Mealy
      },
    },
    abierto: {
      entry: "enfocarPrimero",     // Moore: al entrar, vengas de donde vengas
      exit:  "restaurarFoco",      // Moore: al salir, vayas a donde vayas
      on: {
        CERRAR:    { target: "cerrado" },
        NAVEGAR:   { actions: "moverSeleccion" },              // interna: no reejecuta entry
        REABRIR:   { target: "abierto" },                       // externa: SI reejecuta exit y entry
      },
    },
  },
}
