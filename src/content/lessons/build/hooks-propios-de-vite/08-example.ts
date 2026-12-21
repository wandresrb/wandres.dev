configureServer(server) {
  return () => {
    server.middlewares.use((req, res, next) => {
      // corre despues de los middlewares internos de Vite
      next()
    })
  }
}
