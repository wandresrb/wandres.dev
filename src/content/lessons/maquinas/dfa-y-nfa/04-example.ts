// Varias candidatas para el mismo evento: se elige la primera cuya guarda pasa.
const enviando = {
  on: {
    RESPUESTA: [
      { guard: "esExito",     target: "hecho" },
      { guard: "esReintenta", target: "esperando" },
      {                        target: "fallido" },   // caso por defecto
    ],
  },
}
