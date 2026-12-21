const conGuarda = {
  error: {
    on: {
      RETRY: (ctx: { intentos: number }) =>
        ctx.intentos < 3 ? "loading" : "error",   // guarda: solo si quedan intentos
    },
  },
}
