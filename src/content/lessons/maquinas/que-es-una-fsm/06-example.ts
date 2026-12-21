const desplegable = {
  cerrado: {
    on: {
      ABRIR_RATON:   { destino: "abierto" },
      ABRIR_TECLADO: { destino: "abierto", accion: "sonar" },  // Mealy: en la transicion
    },
  },
  abierto: {
    entry: "enfocarPrimero",   // Moore: al entrar, venga de donde venga
    on: { CERRAR: { destino: "cerrado" } },
  },
}
