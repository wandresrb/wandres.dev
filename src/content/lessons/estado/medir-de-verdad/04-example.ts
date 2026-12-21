// atribucion explicita: dos marcas que delimitan cada fase
performance.mark("prop-ini")
aplicarEscrituras()          // propagacion: grafo, comparaciones, derivados
performance.mark("prop-fin")
performance.measure("propagacion", "prop-ini", "prop-fin")

requestAnimationFrame(() => {
  performance.measure("render", "prop-fin")   // hasta el siguiente frame
})
