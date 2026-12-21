handleHotUpdate({ file, server, modules }) {
  if (file.endsWith('.datos.json')) {
    server.ws.send({ type: 'custom', event: 'datos-actualizados' })
    return []
  }
  return modules
}
