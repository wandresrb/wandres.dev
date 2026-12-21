handleHotUpdate({ file, server }) {
  if (!/\.ya?ml$/.test(file)) return
  const mod = server.moduleGraph.getModuleById('\0virtual:yaml-index')
  if (mod) {
    server.moduleGraph.invalidateModule(mod)
    server.ws.send({ type: 'full-reload' })
  }
}
