// El control es finito; la memoria que permite CONTAR vive en el context.
const reintentos = {
  initial: "esperando",
  context: { intentos: 0, maximo: 3 },
  states: {
    esperando: {
      on: {
        FALLO: [
          { guard: "quedanIntentos", target: "esperando", actions: "incrementar" },
          {                          target: "agotado" },
        ],
      },
    },
    agotado: { type: "final" },
  },
}
