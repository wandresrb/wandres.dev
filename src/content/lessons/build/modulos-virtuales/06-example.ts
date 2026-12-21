handleHotUpdate({ file, server }) {
  if (file.endsWith('.datos.yaml')) {
    const mod = server.moduleGraph.getModuleById('\0virtual:build-info')
    if (mod) server.moduleGraph.invalidateModule(mod)
    server.ws.send({ type: 'full-reload' })
    return []
  }
}
