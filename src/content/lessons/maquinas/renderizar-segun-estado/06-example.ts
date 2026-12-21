// La maquina: dos regiones ortogonales activas a la vez
reproductor: {
  type: "parallel",
  states: {
    reproduccion: {
      initial: "pausado",
      states: { pausado: { on: { PLAY: "reproduciendo" } }, reproduciendo: { on: { PAUSA: "pausado" } } },
    },
    sonido: {
      initial: "conSonido",
      states: { conSonido: { on: { SILENCIAR: "silenciado" } }, silenciado: { on: { ACTIVAR: "conSonido" } } },
    },
  },
},
