configureServer(server) {
  server.middlewares.use((req, res, next) => {
    if (req.url === '/__estado') {
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify({ ok: true }))
      return
    }
    next()
  })
}
